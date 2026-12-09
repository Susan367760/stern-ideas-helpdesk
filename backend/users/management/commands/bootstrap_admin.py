import os

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand, CommandError


class Command(BaseCommand):
    help = "Create the initial production administrator."

    def handle(self, *args, **options):
        username = os.environ.get("BOOTSTRAP_ADMIN_USERNAME")
        email = os.environ.get("BOOTSTRAP_ADMIN_EMAIL")
        password = os.environ.get("BOOTSTRAP_ADMIN_PASSWORD")

        if not all([username, email, password]):
            raise CommandError(
                "Administrator environment variables are incomplete."
            )

        User = get_user_model()

        if User.objects.filter(username=username).exists():
            self.stdout.write(
                self.style.WARNING(
                    "Administrator username already exists. No changes made."
                )
            )
            return

        User.objects.create_superuser(
            username=username,
            email=email,
            password=password,
            role="ADMIN",
        )

        self.stdout.write(
            self.style.SUCCESS(
                "Production administrator created successfully."
            )
        )
