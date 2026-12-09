
from django.contrib.auth.tokens import default_token_generator
from django.db import transaction
from django.utils.encoding import force_bytes
from django.utils.http import (
    urlsafe_base64_encode,
    urlsafe_base64_decode,
)

from rest_framework import generics, permissions, status
from rest_framework.authtoken.models import Token
from rest_framework.authtoken.views import ObtainAuthToken
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import User
from .serializers import (
    RegisterSerializer,
    UserSerializer,
    SupportStaffSerializer,
    AdminUserSerializer,
    ChangePasswordSerializer,
    PasswordResetConfirmSerializer,
)


class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]


class LoginView(ObtainAuthToken):

    def post(self, request, *args, **kwargs):
        serializer = self.serializer_class(
            data=request.data,
            context={"request": request}
        )

        serializer.is_valid(raise_exception=True)

        user = serializer.validated_data["user"]
        token, created = Token.objects.get_or_create(user=user)

        return Response({
            "token": token.key,
            "user": UserSerializer(user).data
        })


class LogoutView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        request.user.auth_token.delete()

        return Response({
            "message": "Successfully logged out."
        })


class CurrentUserView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        serializer = UserSerializer(request.user)
        return Response(serializer.data)


class ChangePasswordView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = ChangePasswordSerializer(
            data=request.data,
            context={"request": request}
        )

        serializer.is_valid(raise_exception=True)

        user = request.user
        user.set_password(
            serializer.validated_data["new_password"]
        )
        user.save(update_fields=["password"])

        # Invalidate existing authentication tokens.
        Token.objects.filter(user=user).delete()

        # Generate a fresh token for the current session.
        new_token = Token.objects.create(user=user)

        return Response({
            "message": "Your password has been changed successfully.",
            "token": new_token.key,
        }, status=status.HTTP_200_OK)


class AdminInitiatePasswordResetView(APIView):
    """
    Allows an administrator to initiate a password reset
    for another active user.

    Returns a secure, time-limited Django reset token to the
    authenticated administrator's frontend.

    The token is kept in frontend memory and is submitted to
    PasswordResetConfirmView when the new password is saved.
    """

    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):

        # Verify administrator permissions.
        if (
            request.user.role != User.Role.ADMIN
            and not request.user.is_superuser
        ):
            return Response(
                {
                    "detail": (
                        "Only administrators can reset user passwords."
                    )
                },
                status=status.HTTP_403_FORBIDDEN
            )

        # Retrieve the account.
        try:
            user = User.objects.get(pk=pk)

        except User.DoesNotExist:
            return Response(
                {"detail": "User not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        # Prevent administrators from using this endpoint
        # to reset their own passwords.
        if user.pk == request.user.pk:
            return Response(
                {
                    "detail": (
                        "Use Settings to change your own password."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        # Reject inactive accounts.
        if not user.is_active:
            return Response(
                {
                    "detail": (
                        "Cannot reset the password of an inactive account."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        # Generate the user's encoded ID.
        uid = urlsafe_base64_encode(
            force_bytes(user.pk)
        )

        # Generate Django's secure, time-limited reset token.
        token = default_token_generator.make_token(user)

        # Return the reset information to the authenticated
        # administrator's frontend.
        return Response(
            {
                "message": "Password reset initiated successfully.",
                "uid": uid,
                "token": token,
                "username": user.username,
                "display_name": (
                    user.get_full_name() or user.username
                ),
            },
            status=status.HTTP_200_OK
        )


class PasswordResetConfirmView(APIView):
    permission_classes = [permissions.AllowAny]
    authentication_classes = []

    def post(self, request):

        uid = request.data.get("uid")
        token = request.data.get("token")

        if not uid or not token:
            return Response(
                {"detail": "A valid reset link is required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Decode the user ID and retrieve the active account.
        try:
            user_id = urlsafe_base64_decode(uid).decode()

            user = User.objects.get(
                pk=user_id,
                is_active=True
            )

        except (
            ValueError,
            TypeError,
            UnicodeDecodeError,
            User.DoesNotExist
        ):
            return Response(
                {
                    "detail": (
                        "This password-reset link is invalid or expired."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        # Validate the reset token.
        if not default_token_generator.check_token(user, token):
            return Response(
                {
                    "detail": (
                        "This password-reset link is invalid or expired."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        # Validate the new password.
        serializer = PasswordResetConfirmSerializer(
            data=request.data,
            context={"user": user}
        )

        serializer.is_valid(raise_exception=True)

        # Save the new password and invalidate existing tokens.
        with transaction.atomic():

            user.set_password(
                serializer.validated_data["new_password"]
            )

            user.save(update_fields=["password"])

            Token.objects.filter(user=user).delete()

        return Response(
            {
                "message": (
                    "The password has been reset successfully."
                )
            },
            status=status.HTTP_200_OK
        )


class SupportStaffListView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):

        if (
            request.user.role != User.Role.ADMIN
            and not request.user.is_superuser
        ):
            return Response(
                {
                    "detail": (
                        "Only administrators can view support staff."
                    )
                },
                status=status.HTTP_403_FORBIDDEN
            )

        support_staff = User.objects.filter(
            role=User.Role.SUPPORT,
            is_active=True
        ).order_by("username")

        serializer = SupportStaffSerializer(
            support_staff,
            many=True
        )

        return Response(serializer.data)


class AdminUserListView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def check_admin_permission(self, request):
        return (
            request.user.role == User.Role.ADMIN
            or request.user.is_superuser
        )

    def get(self, request):

        if not self.check_admin_permission(request):
            return Response(
                {
                    "detail": (
                        "Only administrators can manage users."
                    )
                },
                status=status.HTTP_403_FORBIDDEN
            )

        users = User.objects.all().order_by("username")

        serializer = AdminUserSerializer(
            users,
            many=True
        )

        return Response(serializer.data)

    def patch(self, request, pk):

        if not self.check_admin_permission(request):
            return Response(
                {
                    "detail": (
                        "Only administrators can manage users."
                    )
                },
                status=status.HTTP_403_FORBIDDEN
            )

        with transaction.atomic():

            try:
                user = User.objects.select_for_update().get(pk=pk)

            except User.DoesNotExist:
                return Response(
                    {"detail": "User not found."},
                    status=status.HTTP_404_NOT_FOUND
                )

            # Protect the current administrator account.
            if user.pk == request.user.pk:

                if (
                    request.data.get("is_active") is False
                    or request.data.get("role") in [
                        User.Role.SUPPORT,
                        User.Role.USER
                    ]
                ):
                    return Response(
                        {
                            "detail": (
                                "You cannot deactivate or demote "
                                "your own administrator account."
                            )
                        },
                        status=status.HTTP_400_BAD_REQUEST
                    )

            # Prevent removal of the last active administrator.
            removing_admin_status = (
                user.role == User.Role.ADMIN
                and user.is_active
                and (
                    request.data.get("is_active") is False
                    or request.data.get("role") in [
                        User.Role.SUPPORT,
                        User.Role.USER
                    ]
                )
            )

            if removing_admin_status:

                active_admins = User.objects.filter(
                    role=User.Role.ADMIN,
                    is_active=True
                ).count()

                if active_admins <= 1:
                    return Response(
                        {
                            "detail": (
                                "You cannot deactivate or demote "
                                "the last active administrator."
                            )
                        },
                        status=status.HTTP_400_BAD_REQUEST
                    )

            serializer = AdminUserSerializer(
                user,
                data=request.data,
                partial=True
            )

            serializer.is_valid(raise_exception=True)
            serializer.save()

            return Response(serializer.data)
