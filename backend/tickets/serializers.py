
from rest_framework import serializers
from .models import Ticket


class TicketSerializer(serializers.ModelSerializer):

    submitted_by_username = serializers.CharField(
        source="submitted_by.username",
        read_only=True
    )

    assigned_to_username = serializers.CharField(
        source="assigned_to.username",
        read_only=True
    )

    class Meta:
        model = Ticket
        fields = [
            "id",
            "ticket_number",
            "title",
            "description",
            "category",
            "priority",
            "status",
            "submitted_by",
            "submitted_by_username",
            "assigned_to",
            "assigned_to_username",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "ticket_number",
            "submitted_by",
            "submitted_by_username",
            "assigned_to_username",
            "created_at",
            "updated_at",
        ]

    def validate(self, attrs):
        request = self.context.get("request")

        if request and request.user.is_authenticated:
            user = request.user

            # Support staff can only update ticket status.
            if user.role == "SUPPORT":
                if self.instance is not None:
                    invalid_fields = set(attrs.keys()) - {"status"}

                    if invalid_fields:
                        raise serializers.ValidationError(
                            "Support staff can only update ticket status."
                        )

                if "assigned_to" in attrs:
                    raise serializers.ValidationError({
                        "assigned_to": "Support staff cannot assign tickets."
                    })

            # Ordinary users cannot change assignment or status.
            elif user.role != "ADMIN" and not user.is_superuser:
                protected_fields = ["assigned_to", "status"]

                for field in protected_fields:
                    if field in attrs:
                        raise serializers.ValidationError({
                            field: "Only administrators can change this field."
                        })

        return attrs
