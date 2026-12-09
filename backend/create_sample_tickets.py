
import os
import django
from datetime import datetime

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "helpdesk_config.settings")
django.setup()

from django.contrib.auth import get_user_model
from django.db import transaction
from django.utils import timezone
from tickets.models import Ticket

User = get_user_model()

# Sample support staff
support_usernames = [
    "brian.otieno",
    "faith.akinyi",
    "david.kiptoo",
]

# 30 realistic sample IT support tickets
sample_tickets = [
    {
        "title": "Laptop refuses to power on",
        "description": "The laptop does not start when the power button is pressed. The user has checked the power cable.",
        "category": "HARDWARE", "priority": "HIGH", "status": "OPEN",
        "submitted_by": "alice.muthoni", "assigned_to": "brian.otieno", "day": 1
    },
    {
        "title": "VPN connection keeps disconnecting",
        "description": "The VPN connection disconnects frequently when accessing company resources remotely.",
        "category": "NETWORK", "priority": "HIGH", "status": "IN_PROGRESS",
        "submitted_by": "kevin.mutua", "assigned_to": "faith.akinyi", "day": 1
    },
    {
        "title": "Outlook emails not synchronising",
        "description": "New emails are not appearing in the Outlook desktop application.",
        "category": "EMAIL", "priority": "MEDIUM", "status": "OPEN",
        "submitted_by": "esther.wambui", "assigned_to": "david.kiptoo", "day": 2
    },
    {
        "title": "Office printer experiencing paper jams",
        "description": "The office printer repeatedly jams during printing, interrupting daily work.",
        "category": "PRINTER", "priority": "LOW", "status": "RESOLVED",
        "submitted_by": "daniel.ochieng", "assigned_to": "brian.otieno", "day": 2
    },
    {
        "title": "Unable to access company account",
        "description": "The user cannot log in to their company account after several unsuccessful attempts.",
        "category": "ACCOUNT", "priority": "MEDIUM", "status": "CLOSED",
        "submitted_by": "sharon.chebet", "assigned_to": "faith.akinyi", "day": 2
    },
    {
        "title": "Microsoft Excel keeps crashing",
        "description": "Excel closes unexpectedly when opening large spreadsheets.",
        "category": "SOFTWARE", "priority": "HIGH", "status": "IN_PROGRESS",
        "submitted_by": "michael.kariuki", "assigned_to": "david.kiptoo", "day": 3
    },
    {
        "title": "Computer monitor flickering",
        "description": "The desktop monitor flickers intermittently, making it difficult to work.",
        "category": "HARDWARE", "priority": "MEDIUM", "status": "OPEN",
        "submitted_by": "lucy.atieno", "assigned_to": "brian.otieno", "day": 3
    },
    {
        "title": "Office Wi-Fi connection is very slow",
        "description": "The wireless network is slow and frequently interrupts internet access.",
        "category": "NETWORK", "priority": "MEDIUM", "status": "RESOLVED",
        "submitted_by": "samuel.maina", "assigned_to": "faith.akinyi", "day": 3
    },
    {
        "title": "Cannot access shared network drive",
        "description": "The user receives an access denied message when opening the departmental shared drive.",
        "category": "ACCOUNT", "priority": "HIGH", "status": "OPEN",
        "submitted_by": "irene.wairimu", "assigned_to": "david.kiptoo", "day": 4
    },
    {
        "title": "Suspicious email received",
        "description": "The user has received a suspicious email requesting account verification and needs it checked.",
        "category": "EMAIL", "priority": "HIGH", "status": "RESOLVED",
        "submitted_by": "george.odhiambo", "assigned_to": "faith.akinyi", "day": 4
    },
    {
        "title": "Installation of approved accounting software",
        "description": "The user requires assistance installing approved accounting software on their workstation.",
        "category": "SOFTWARE", "priority": "LOW", "status": "CLOSED",
        "submitted_by": "caroline.jepkosgei", "assigned_to": "brian.otieno", "day": 4
    },
    {
        "title": "Network printer showing offline",
        "description": "The shared office printer appears offline on all connected computers.",
        "category": "PRINTER", "priority": "MEDIUM", "status": "IN_PROGRESS",
        "submitted_by": "victor.muli", "assigned_to": "david.kiptoo", "day": 5
    },
    {
        "title": "Keyboard keys not responding",
        "description": "Several keyboard keys have stopped responding during normal computer use.",
        "category": "HARDWARE", "priority": "LOW", "status": "RESOLVED",
        "submitted_by": "alice.muthoni", "assigned_to": "brian.otieno", "day": 5
    },
    {
        "title": "Account locked after failed login attempts",
        "description": "The user account has been locked and requires assistance restoring access.",
        "category": "ACCOUNT", "priority": "HIGH", "status": "OPEN",
        "submitted_by": "kevin.mutua", "assigned_to": "faith.akinyi", "day": 5
    },
    {
        "title": "Company website inaccessible",
        "description": "The company website times out when accessed through the office network.",
        "category": "NETWORK", "priority": "CRITICAL", "status": "IN_PROGRESS",
        "submitted_by": "esther.wambui", "assigned_to": "david.kiptoo", "day": 6
    },
    {
        "title": "Emails with attachments failing to send",
        "description": "Outgoing emails containing attachments are being rejected by the mail server.",
        "category": "EMAIL", "priority": "MEDIUM", "status": "RESOLVED",
        "submitted_by": "daniel.ochieng", "assigned_to": "faith.akinyi", "day": 6
    },
    {
        "title": "Computer displaying blue screen error",
        "description": "The workstation displays a blue screen error and restarts unexpectedly.",
        "category": "HARDWARE", "priority": "CRITICAL", "status": "OPEN",
        "submitted_by": "sharon.chebet", "assigned_to": "brian.otieno", "day": 6
    },
    {
        "title": "Business application failing to launch",
        "description": "The user receives an error message when attempting to launch the business application.",
        "category": "SOFTWARE", "priority": "HIGH", "status": "CLOSED",
        "submitted_by": "michael.kariuki", "assigned_to": "david.kiptoo", "day": 7
    },
    {
        "title": "New employee requires system access",
        "description": "A new employee needs access to the relevant departmental systems and resources.",
        "category": "ACCOUNT", "priority": "MEDIUM", "status": "IN_PROGRESS",
        "submitted_by": "lucy.atieno", "assigned_to": "faith.akinyi", "day": 7
    },
    {
        "title": "Network cable connection problem",
        "description": "The desktop computer cannot establish a wired network connection.",
        "category": "NETWORK", "priority": "LOW", "status": "RESOLVED",
        "submitted_by": "samuel.maina", "assigned_to": "brian.otieno", "day": 7
    },
    {
        "title": "Printer unable to scan documents to email",
        "description": "The multifunction printer scans documents but fails when sending them to email.",
        "category": "EMAIL", "priority": "MEDIUM", "status": "OPEN",
        "submitted_by": "irene.wairimu", "assigned_to": "david.kiptoo", "day": 7
    },
    {
        "title": "Accidentally deleted departmental files",
        "description": "The user cannot locate important departmental files and requests assistance checking recovery options.",
        "category": "SOFTWARE", "priority": "HIGH", "status": "IN_PROGRESS",
        "submitted_by": "george.odhiambo", "assigned_to": "brian.otieno", "day": 8
    },
    {
        "title": "Headset microphone not working",
        "description": "The headset microphone is not detected during online meetings.",
        "category": "HARDWARE", "priority": "LOW", "status": "CLOSED",
        "submitted_by": "caroline.jepkosgei", "assigned_to": "faith.akinyi", "day": 8
    },
    {
        "title": "Assistance required with multi-factor authentication",
        "description": "The user needs help configuring multi-factor authentication on a new mobile device.",
        "category": "ACCOUNT", "priority": "MEDIUM", "status": "RESOLVED",
        "submitted_by": "victor.muli", "assigned_to": "david.kiptoo", "day": 8
    },
    {
        "title": "Desktop computer running very slowly",
        "description": "The workstation takes several minutes to start and applications respond slowly.",
        "category": "SOFTWARE", "priority": "MEDIUM", "status": "OPEN",
        "submitted_by": "alice.muthoni", "assigned_to": "brian.otieno", "day": 8
    },
    {
        "title": "Intermittent wired network connection",
        "description": "The user's LAN connection drops intermittently throughout the working day.",
        "category": "NETWORK", "priority": "HIGH", "status": "IN_PROGRESS",
        "submitted_by": "kevin.mutua", "assigned_to": "faith.akinyi", "day": 9
    },
    {
        "title": "Printer running low on toner",
        "description": "Printed documents are faded and the printer displays a low toner warning.",
        "category": "PRINTER", "priority": "LOW", "status": "RESOLVED",
        "submitted_by": "esther.wambui", "assigned_to": "david.kiptoo", "day": 9
    },
    {
        "title": "Unable to send outgoing emails",
        "description": "The user can receive emails but outgoing messages remain stuck in the outbox.",
        "category": "EMAIL", "priority": "HIGH", "status": "OPEN",
        "submitted_by": "daniel.ochieng", "assigned_to": "faith.akinyi", "day": 9
    },
    {
        "title": "Application permissions error",
        "description": "The user receives an insufficient permissions error when opening a business application.",
        "category": "ACCOUNT", "priority": "MEDIUM", "status": "CLOSED",
        "submitted_by": "sharon.chebet", "assigned_to": "brian.otieno", "day": 9
    },
    {
        "title": "Laptop battery not holding charge",
        "description": "The laptop battery drains quickly and the device shuts down when disconnected from power.",
        "category": "HARDWARE", "priority": "HIGH", "status": "IN_PROGRESS",
        "submitted_by": "michael.kariuki", "assigned_to": "david.kiptoo", "day": 9
    },
]


def get_user(username):
    try:
        return User.objects.get(username=username)
    except User.DoesNotExist:
        raise ValueError(f"User '{username}' was not found.")


def main():
    print("\nChecking sample users...")

    # Validate all users before creating any tickets
    for username in support_usernames:
        user = get_user(username)
        if getattr(user, "role", None) != "SUPPORT":
            raise ValueError(f"{username} is not a SUPPORT account.")

    for ticket_data in sample_tickets:
        submitter = get_user(ticket_data["submitted_by"])
        if getattr(submitter, "role", None) != "USER":
            raise ValueError(
                f"{ticket_data['submitted_by']} is not a USER account."
            )

    created_count = 0
    skipped_count = 0

    print("All users verified. Creating tickets...\n")

    with transaction.atomic():
        for item in sample_tickets:
            submitter = get_user(item["submitted_by"])
            assignee = get_user(item["assigned_to"])

            # Avoid duplicate tickets if this script is run again
            if Ticket.objects.filter(
                title=item["title"],
                submitted_by=submitter
            ).exists():
                print(f"SKIPPED: {item['title']}")
                skipped_count += 1
                continue

            ticket = Ticket.objects.create(
                title=item["title"],
                description=item["description"],
                category=item["category"],
                priority=item["priority"],
                status=item["status"],
                submitted_by=submitter,
                assigned_to=assignee
            )

            # Set the sample ticket date
            created_at = timezone.make_aware(
                datetime(2026, 12, item["day"], 9, 0)
            )

            Ticket.objects.filter(pk=ticket.pk).update(
                created_at=created_at,
                updated_at=created_at
            )

            print(
                f"CREATED: {ticket.ticket_number} | "
                f"{ticket.title} | {item['status']}"
            )

            created_count += 1

    print("\n--------------------------------")
    print("TICKET CREATION SUMMARY")
    print("--------------------------------")
    print(f"Created: {created_count}")
    print(f"Skipped: {skipped_count}")
    print(f"Total in script: {len(sample_tickets)}")
    print("--------------------------------\n")


if __name__ == "__main__":
    main()
