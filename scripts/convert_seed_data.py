import json
import os
import sys
from pathlib import Path

from openpyxl import load_workbook


ROOT = Path(__file__).resolve().parent.parent

PRIVATE_DATA = ROOT / "private-data"
SEED_FILES = ROOT / "src/ClinicSpace.Api/Data/Seed/Files"

WORKBOOK_PATH = PRIVATE_DATA / "assessment-data.xlsx"
LOCATIONS_PATH = SEED_FILES / "locations.json"
USERS_PATH = PRIVATE_DATA / "users.json"

VALID_ROLES = {"Admin", "Requester"}


def is_empty_row(row):
    return all(
        value is None
        or (isinstance(value, str) and not value.strip())
        for value in row
    )


def required_text(value, field, row_number, worksheet):
    if not isinstance(value, str) or not value.strip():
        raise ValueError(
            f"{worksheet}, row {row_number}: "
            f"missing or invalid {field}."
        )

    return value.strip()


def read_locations(worksheet):
    locations = []
    seen = set()

    for row_number, row in enumerate(
        worksheet.iter_rows(
            min_row=2,
            max_col=3,
            values_only=True,
        ),
        start=2,
    ):
        if is_empty_row(row):
            continue

        region, site, building = row

        region = required_text(
            region, "region", row_number, "Buildings"
        )

        site = required_text(
            site, "site", row_number, "Buildings"
        )

        building = required_text(
            building, "building", row_number, "Buildings"
        )

        key = (
            region.casefold(),
            site.casefold(),
            building.casefold(),
        )

        if key in seen:
            raise ValueError(
                f"Buildings, row {row_number}: "
                "duplicate location."
            )

        seen.add(key)

        locations.append({
            "region": region,
            "site": site,
            "building": building,
        })

    if not locations:
        raise ValueError("No location records were found.")

    return locations


def read_users(worksheet):
    users = []
    seen_emails = set()

    for row_number, row in enumerate(
        worksheet.iter_rows(
            min_row=2,
            max_col=4,
            values_only=True,
        ),
        start=2,
    ):
        if is_empty_row(row):
            continue

        name, email, role, password = row

        name = required_text(
            name, "full name", row_number, "Users"
        )

        email = required_text(
            email, "email", row_number, "Users"
        )

        role = required_text(
            role, "role", row_number, "Users"
        )

        if not isinstance(password, str) or not password.strip():
            raise ValueError(
                f"Users, row {row_number}: "
                "missing or invalid password."
            )

        if role not in VALID_ROLES:
            raise ValueError(
                f"Users, row {row_number}: invalid role."
            )

        if len(name) > 150 or len(email) > 256:
            raise ValueError(
                f"Users, row {row_number}: "
                "field exceeds permitted length."
            )

        email_key = email.casefold()

        if email_key in seen_emails:
            raise ValueError(
                f"Users, row {row_number}: duplicate email."
            )

        seen_emails.add(email_key)

        users.append({
            "fullName": name,
            "email": email,
            "role": role,
            "password": password,
        })

    if not users:
        raise ValueError("No user records were found.")

    return users


def write_locations(locations):
    SEED_FILES.mkdir(parents=True, exist_ok=True)

    with LOCATIONS_PATH.open(
        "w", encoding="utf-8"
    ) as file:
        json.dump(locations, file, indent=2)


def write_users(users):
    PRIVATE_DATA.mkdir(parents=True, exist_ok=True)

    descriptor = os.open(
        USERS_PATH,
        os.O_WRONLY | os.O_CREAT | os.O_TRUNC,
        0o600,
    )

    with os.fdopen(
        descriptor, "w", encoding="utf-8"
    ) as file:
        if os.name == "posix":
            os.fchmod(file.fileno(), 0o600)

        json.dump(users, file, indent=2)


def print_summary(locations, users):
    regions = {
        location["region"]
        for location in locations
    }

    sites = {
        (location["region"], location["site"])
        for location in locations
    }

    administrators = sum(
        user["role"] == "Admin"
        for user in users
    )

    requesters = sum(
        user["role"] == "Requester"
        for user in users
    )

    print(f"Regions: {len(regions)}")
    print(f"Sites: {len(sites)}")
    print(f"Buildings: {len(locations)}")
    print(f"Users: {len(users)}")
    print(f"Administrators: {administrators}")
    print(f"Requesters: {requesters}")

    print()
    print("Seed files generated successfully.")
    print(f"Location data: {LOCATIONS_PATH.relative_to(ROOT)}")
    print(f"User data: {USERS_PATH.relative_to(ROOT)}")
    print("Keep the user seed file outside version control.")


def main():
    if not WORKBOOK_PATH.is_file():
        print(
            "Error: assessment workbook was not found.",
            file=sys.stderr,
        )

        print(
            "Place the supplied workbook at "
            "private-data/assessment-data.xlsx.",
            file=sys.stderr,
        )

        return 1

    try:
        workbook = load_workbook(
            WORKBOOK_PATH,
            read_only=True,
            data_only=True,
        )

        try:
            required_sheets = {"Buildings", "Users"}

            missing_sheets = (
                required_sheets - set(workbook.sheetnames)
            )

            if missing_sheets:
                raise ValueError(
                    "Missing required worksheets: "
                    + ", ".join(sorted(missing_sheets))
                )

            locations = read_locations(workbook["Buildings"])
            users = read_users(workbook["Users"])

        finally:
            workbook.close()

        write_locations(locations)
        write_users(users)

        print_summary(locations, users)

        return 0

    except (ValueError, OSError) as error:
        print(f"Error: {error}", file=sys.stderr)
        return 1

    except Exception:
        print(
            "Error: unable to process the assessment workbook. "
            "Check that it is a valid Excel file.",
            file=sys.stderr,
        )
        return 1


if __name__ == "__main__":
    sys.exit(main())