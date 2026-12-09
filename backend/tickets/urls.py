
from django.urls import path

from .views import (
    TicketListCreateView,
    TicketDetailView,
    ReportsView,
)

urlpatterns = [
    path("", TicketListCreateView.as_view(), name="ticket-list-create"),
    path("reports/", ReportsView.as_view(), name="ticket-reports"),
    path("<int:pk>/", TicketDetailView.as_view(), name="ticket-detail"),
]
