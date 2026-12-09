
import requests
from getpass import getpass

BASE_URL = "http://127.0.0.1:8000/api/"

users = [
    {
        "first_name": "Brian",
        "last_name": "Otieno",
        "username": "brian.otieno",
        "email": "brian.otieno@example.com",
        "password": "BrianSupport@2026",
        "role": "SUPPORT",
    },
    {
        "first_name": "Faith",
        "last_name": "Akinyi",
        "username": "faith.akinyi",
        "email": "faith.akinyi@example.com",
        "password": "FaithSupport@2026",
        "role": "SUPPORT",
    },
    {
        "first_name": "David",
        "last_name": "Kiptoo",
        "username": "david.kiptoo",
        "email": "david.kiptoo@example.com",
        "password": "DavidSupport@2026",
        "role": "SUPPORT",
    },
    {
        "first_name": "Alice",
        "last_name": "Muthoni",
        "username": "alice.muthoni",
        "email": "alice.muthoni@example.com",
        "password": "AliceUser@2026",
        "role": "USER",
    },
    {
        "first_name": "Kevin",
        "last_name": "Mutua",
        "username": "kevin.mutua",
        "email": "kevin.mutua@example.com",
        "password": "KevinUser@2026",
        "role": "USER",
    },
    {
        "first_name": "Esther",
        "last_name": "Wambui",
        "username": "esther.wambui",
        "email": "esther.wambui@example.com",
        "password": "EstherUser@2026",
        "role": "USER",
    },
    {
        "first_name": "Daniel",
        "last_name": "Ochieng",
        "username": "daniel.ochieng",
        "email": "daniel.ochieng@example.com",
        "password": "DanielUser@2026",
        "role": "USER",
    },
    {
        "first_name": "Sharon",
        "last_name": "Chebet",
        "username": "sharon.chebet",
        "email": "sharon.chebet@example.com",
        "password": "SharonUser@2026",
        "role": "USER",
    },
    {
        "first_name": "Michael",
        "last_name": "Kariuki",
        "username": "michael.kariuki",
        "email": "michael.kariuki@example.com",
        "password": "MichaelUser@2026",
        "role": "USER",
    },
    {
        "first_name": "Lucy",
        "last_name": "Atieno",
        "username": "lucy.atieno",
        "email": "lucy.atieno@example.com",
        "password": "LucyUser@2026",
        "role": "USER",
    },
    {
        "first_name": "Samuel",
        "last_name": "Maina",
        "username": "samuel.maina",
        "email": "samuel.maina@example.com",
        "password": "SamuelUser@2026",
        "role": "USER",
    },
    {
        "first_name": "Irene",
        "last_name": "Wairimu",
        "username": "irene.wairimu",
        "email": "irene.wairimu@example.com",
        "password": "IreneUser@2026",
        "role": "USER",
    },
    {
        "first_name": "George",
        "last_name": "Odhiambo",
        "username": "george.odhiambo",
        "email": "george.odhiambo@example.com",
        "password": "GeorgeUser@2026",
        "role": "USER",
    },
    {
        "first_name": "Caroline",
        "last_name": "Jepkosgei",
        "username": "caroline.jepkosgei",
        "email": "caroline.jepkosgei@example.com",
        "password": "CarolineUser@2026",
        "role": "USER",
    },
    {
        "first_name": "Victor",
        "last_name": "Muli",
        "username": "victor.muli",
        "email": "victor.muli@example.com",
        "password": "VictorUser@2026",
        "role": "USER",
    },
]


def main():
    print("\nHELPDESK - AUTOMATIC TEST USER CREATION")
    print("---------------------------------------")

    token = getpass("Enter your administrator API token: ")

    if not token.strip():
        print("No token supplied. Exiting.")
        return

    headers = {
        "Authorization": f"Token {token.strip()}",
        "Content-Type": "application/json",
    }

    session = requests.Session()
    session.headers.update(headers)

    # Verify administrator access and retrieve existing users.
    try:
        response = session.get(
            BASE_URL + "auth/users/",
            timeout=15
        )
        response.raise_for_status()
        data = response.json()

        existing_users = (
            data if isinstance(data, list)
            else data.get("results", [])
        )

    except requests.RequestException as error:
        print(f"\nUnable to access the user API: {error}")
        return

    created = 0
    skipped = 0
    failed = 0

    for number, user in enumerate(users, start=6):
        username = user["username"]

        existing = next(
            (item for item in existing_users
             if item.get("username") == username),
            None
        )

        if existing:
            print(f"[SKIPPED] {number}. {username} already exists.")
            skipped += 1
            continue

        registration_data = {
            "username": username,
            "first_name": user["first_name"],
            "last_name": user["last_name"],
            "email": user["email"],
            "password": user["password"],
        }

        try:
            # Create account through the existing registration endpoint.
            response = session.post(
                BASE_URL + "auth/register/",
                json=registration_data,
                timeout=15
            )

            if response.status_code not in (200, 201):
                print(
                    f"[FAILED] {number}. {username}: "
                    f"{response.text[:300]}"
                )
                failed += 1
                continue

            # Retrieve the new account ID.
            response = session.get(
                BASE_URL + "auth/users/",
                timeout=15
            )
            response.raise_for_status()

            data = response.json()
            current_users = (
                data if isinstance(data, list)
                else data.get("results", [])
            )

            new_account = next(
                (item for item in current_users
                 if item.get("username") == username),
                None
            )

            if not new_account:
                print(
                    f"[WARNING] {username} was registered, "
                    "but its ID could not be located for role assignment."
                )
                failed += 1
                continue

            # Assign the requested role using the admin endpoint.
            role_response = session.patch(
                BASE_URL + f"auth/users/{new_account['id']}/",
                json={"role": user["role"]},
                timeout=15
            )
            role_response.raise_for_status()

            print(
                f"[CREATED] {number}. {username} "
                f"- {user['role']}"
            )
            created += 1

        except requests.RequestException as error:
            print(f"[FAILED] {number}. {username}: {error}")
            failed += 1

    print("\n---------------------------------------")
    print("USER CREATION SUMMARY")
    print(f"Successfully created: {created}")
    print(f"Already existed:      {skipped}")
    print(f"Failed:               {failed}")
    print("---------------------------------------")
    print("Refresh your HelpDesk Users dashboard to see the accounts.")


if __name__ == "__main__":
    main()
