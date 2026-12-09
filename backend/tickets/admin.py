
from django.contrib import admin
from .models import Ticket


@admin.register(Ticket)
class TicketAdmin(admin.ModelAdmin):

    list_display = (
        "ticket_number",
        "title",
        "category",
        "priority",
        "status",
        "submitted_by",
        "assigned_to",
        "created_at",
    )

    list_filter = (
        "category",
        "priority",
        "status",
        "created_at",
    )

    search_fields = (
        "ticket_number",
        "title",
        "description",
        "submitted_by__username",
    )

    readonly_fields = (
        "ticket_number",
        "created_at",
        "updated_at",
    )

    ordering = ("-created_at",)
