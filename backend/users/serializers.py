
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError

from rest_framework import serializers

from .models import User


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(
        write_only=True,
        min_length=8
    )

    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "email",
            "password",
            "first_name",
            "last_name",
        ]

    def create(self, validated_data):
        return User.objects.create_user(
            username=validated_data["username"],
            email=validated_data.get("email", ""),
            password=validated_data["password"],
            first_name=validated_data.get("first_name", ""),
            last_name=validated_data.get("last_name", ""),
            role=User.Role.USER
        )


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "email",
            "first_name",
            "last_name",
            "role",
        ]

        read_only_fields = [
            "id",
            "role",
        ]


class SupportStaffSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "first_name",
            "last_name",
            "email",
        ]


class AdminUserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "email",
            "first_name",
            "last_name",
            "role",
            "is_active",
        ]

        read_only_fields = [
            "id",
            "username",
        ]

    def validate_role(self, value):
        if value not in User.Role.values:
            raise serializers.ValidationError(
                "Please select a valid user role."
            )

        return value

    def update(self, instance, validated_data):
        for attribute, value in validated_data.items():
            setattr(instance, attribute, value)

        # Synchronize Django staff access with the application role.
        instance.is_staff = (
            instance.role == User.Role.ADMIN
        )

        # Remove superuser privileges when an account is demoted.
        if instance.role != User.Role.ADMIN:
            instance.is_superuser = False

        instance.save()

        return instance


class ChangePasswordSerializer(serializers.Serializer):
    current_password = serializers.CharField(
        write_only=True,
        required=True
    )

    new_password = serializers.CharField(
        write_only=True,
        required=True,
        min_length=8
    )

    confirm_new_password = serializers.CharField(
        write_only=True,
        required=True
    )

    def validate_current_password(self, value):
        user = self.context["request"].user

        if not user.check_password(value):
            raise serializers.ValidationError(
                "Your current password is incorrect."
            )

        return value

    def validate(self, attrs):
        new_password = attrs["new_password"]
        confirmation = attrs["confirm_new_password"]

        if new_password != confirmation:
            raise serializers.ValidationError({
                "confirm_new_password": (
                    "The new passwords do not match."
                )
            })

        if new_password == attrs["current_password"]:
            raise serializers.ValidationError({
                "new_password": (
                    "Your new password must be different."
                )
            })

        user = self.context["request"].user

        try:
            validate_password(new_password, user=user)

        except DjangoValidationError as error:
            raise serializers.ValidationError({
                "new_password": error.messages
            })

        return attrs



class PasswordResetConfirmSerializer(serializers.Serializer):
    new_password = serializers.CharField(
        write_only=True,
        required=True,
        min_length=8
    )

    confirm_new_password = serializers.CharField(
        write_only=True,
        required=True
    )

    def validate(self, attrs):
        new_password = attrs["new_password"]
        confirmation = attrs["confirm_new_password"]

        if new_password != confirmation:
            raise serializers.ValidationError({
                "confirm_new_password": (
                    "The new passwords do not match."
                )
            })

        user = self.context.get("user")

        try:
            validate_password(new_password, user=user)

        except DjangoValidationError as error:
            raise serializers.ValidationError({
                "new_password": error.messages
            })

        return attrs
