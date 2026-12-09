
from django.urls import path

from .views import (
    RegisterView,
    LoginView,
    LogoutView,
    CurrentUserView,
    ChangePasswordView,
    AdminInitiatePasswordResetView,
    PasswordResetConfirmView,
    SupportStaffListView,
    AdminUserListView,
)


urlpatterns = [
    # User registration and authentication
    path("register/", RegisterView.as_view(), name="register"),
    path("login/", LoginView.as_view(), name="login"),
    path("logout/", LogoutView.as_view(), name="logout"),

    # Current logged-in user
    path("me/", CurrentUserView.as_view(), name="current-user"),

    # Password management
    path(
        "change-password/",
        ChangePasswordView.as_view(),
        name="change-password"
    ),

    # Administrator-initiated password reset
    path(
        "users/<int:pk>/request-password-reset/",
        AdminInitiatePasswordResetView.as_view(),
        name="request-password-reset"
    ),

    # Public password-reset confirmation
    path(
        "password-reset/confirm/",
        PasswordResetConfirmView.as_view(),
        name="password-reset-confirm"
    ),

    # Support staff directory
    path(
        "support-staff/",
        SupportStaffListView.as_view(),
        name="support-staff-list"
    ),

    # Administrator user management
    path("users/", AdminUserListView.as_view(), name="admin-user-list"),
    path(
        "users/<int:pk>/",
        AdminUserListView.as_view(),
        name="admin-user-detail"
    ),
]
