
from django.contrib.auth import get_user_model
from django.db.models import Count, Q
from django.utils.dateparse import parse_date

from rest_framework import generics, permissions, status
from rest_framework.exceptions import PermissionDenied
from rest_framework.views import APIView
from rest_framework.response import Response

from .models import Ticket
from .serializers import TicketSerializer


# ==========================================================
# TICKET LIST AND CREATE
# ==========================================================

class TicketListCreateView(generics.ListCreateAPIView):
    serializer_class = TicketSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user

        # Administrators can see all tickets.
        if user.role == "ADMIN" or user.is_superuser:
            return Ticket.objects.all().order_by("-created_at")

        # Support staff can see tickets assigned to them.
        if user.role == "SUPPORT":
            return Ticket.objects.filter(
                assigned_to=user
            ).order_by("-created_at")

        # Ordinary users can see only tickets they submitted.
        return Ticket.objects.filter(
            submitted_by=user
        ).order_by("-created_at")

    def perform_create(self, serializer):
        user = self.request.user

        # Only administrators and ordinary users can create tickets.
        if user.role == "SUPPORT" and not user.is_superuser:
            raise PermissionDenied(
                "Support staff cannot create tickets."
            )

        serializer.save(submitted_by=user)


# ==========================================================
# TICKET DETAILS, UPDATE AND DELETE
# ==========================================================

class TicketDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = TicketSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user

        # Administrators can access all tickets.
        if user.role == "ADMIN" or user.is_superuser:
            return Ticket.objects.all()

        # Support staff can access only tickets assigned to them.
        if user.role == "SUPPORT":
            return Ticket.objects.filter(assigned_to=user)

        # Ordinary users can access only tickets they submitted.
        return Ticket.objects.filter(submitted_by=user)

    def perform_update(self, serializer):
        user = self.request.user
        ticket = self.get_object()

        # Administrators can update all ticket fields.
        if user.role == "ADMIN" or user.is_superuser:
            serializer.save()
            return

        # Support staff can update permitted fields, including status,
        # but cannot change the submitter or assigned support staff.
        if user.role == "SUPPORT":
            serializer.save(
                submitted_by=ticket.submitted_by,
                assigned_to=ticket.assigned_to
            )
            return

        # Ordinary users cannot change ticket status or assignment.
        serializer.save(
            submitted_by=ticket.submitted_by,
            assigned_to=ticket.assigned_to,
            status=ticket.status
        )

    def perform_destroy(self, instance):
        user = self.request.user

        # Only administrators can delete tickets.
        if user.role != "ADMIN" and not user.is_superuser:
            raise PermissionDenied(
                "Only administrators can delete tickets."
            )

        instance.delete()


# ==========================================================
# ADMIN REPORTS API
# ==========================================================

class ReportsView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user

        # Only administrators can access reports.
        if user.role != "ADMIN" and not user.is_superuser:
            return Response(
                {
                    "detail": "Only administrators can access reports."
                },
                status=status.HTTP_403_FORBIDDEN
            )

        # --------------------------------------------------
        # DATE FILTER VALIDATION
        # --------------------------------------------------

        start_date_value = request.query_params.get("start_date")
        end_date_value = request.query_params.get("end_date")

        start_date = None
        end_date = None

        if start_date_value:
            start_date = parse_date(start_date_value)

            if start_date is None:
                return Response(
                    {
                        "detail": "Invalid start_date. Use YYYY-MM-DD."
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

        if end_date_value:
            end_date = parse_date(end_date_value)

            if end_date is None:
                return Response(
                    {
                        "detail": "Invalid end_date. Use YYYY-MM-DD."
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

        if start_date and end_date and start_date > end_date:
            return Response(
                {
                    "detail": "start_date cannot be later than end_date."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        # --------------------------------------------------
        # FILTER TICKETS
        # --------------------------------------------------

        tickets = Ticket.objects.all()

        if start_date:
            tickets = tickets.filter(
                created_at__date__gte=start_date
            )

        if end_date:
            tickets = tickets.filter(
                created_at__date__lte=end_date
            )

        total_tickets = tickets.count()

        # --------------------------------------------------
        # TICKET COUNTS BY STATUS
        # --------------------------------------------------

        status_counts = {
            value: tickets.filter(status=value).count()
            for value, label in Ticket.Status.choices
        }

        # --------------------------------------------------
        # TICKET COUNTS BY PRIORITY
        # --------------------------------------------------

        priority_counts = [
            {
                "key": value,
                "label": label,
                "count": tickets.filter(priority=value).count()
            }
            for value, label in Ticket.Priority.choices
        ]

        # --------------------------------------------------
        # TICKET COUNTS BY CATEGORY
        # --------------------------------------------------

        category_counts = [
            {
                "key": value,
                "label": label,
                "count": tickets.filter(category=value).count()
            }
            for value, label in Ticket.Category.choices
        ]

        # --------------------------------------------------
        # SUPPORT STAFF WORKLOAD
        # --------------------------------------------------

        workload_rows = (
            tickets
            .filter(assigned_to__isnull=False)
            .values(
                "assigned_to_id",
                "assigned_to__username"
            )
            .annotate(
                total_tickets=Count("id"),
                open_tickets=Count(
                    "id",
                    filter=Q(status="OPEN")
                ),
                in_progress_tickets=Count(
                    "id",
                    filter=Q(status="IN_PROGRESS")
                ),
                resolved_tickets=Count(
                    "id",
                    filter=Q(status="RESOLVED")
                ),
                closed_tickets=Count(
                    "id",
                    filter=Q(status="CLOSED")
                ),
            )
            .order_by("-total_tickets")
        )

        workload_by_id = {
            item["assigned_to_id"]: item
            for item in workload_rows
        }

        User = get_user_model()

        support_staff = User.objects.filter(
            role="SUPPORT"
        ).order_by("username")

        staff_workload = []

        for member in support_staff:
            workload = workload_by_id.get(member.id, {})

            staff_workload.append({
                "id": member.id,
                "username": member.username,
                "total_tickets": workload.get(
                    "total_tickets", 0
                ),
                "open_tickets": workload.get(
                    "open_tickets", 0
                ),
                "in_progress_tickets": workload.get(
                    "in_progress_tickets", 0
                ),
                "resolved_tickets": workload.get(
                    "resolved_tickets", 0
                ),
                "closed_tickets": workload.get(
                    "closed_tickets", 0
                ),
            })

        # --------------------------------------------------
        # RETURN REPORT DATA
        # --------------------------------------------------

        return Response({
            "summary": {
                "total_tickets": total_tickets,
                "open_tickets": status_counts["OPEN"],
                "in_progress_tickets": status_counts["IN_PROGRESS"],
                "resolved_tickets": status_counts["RESOLVED"],
                "closed_tickets": status_counts["CLOSED"],
            },

            "by_status": [
                {
                    "key": value,
                    "label": label,
                    "count": status_counts[value]
                }
                for value, label in Ticket.Status.choices
            ],

            "by_priority": priority_counts,

            "by_category": category_counts,

            "staff_workload": staff_workload,

            "filters": {
                "start_date": start_date_value,
                "end_date": end_date_value,
            }
        })
