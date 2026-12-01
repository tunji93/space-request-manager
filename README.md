# ClinicSpace

A clinical space booking and request management application developed for the Midlands Partnership University NHS Foundation Trust (MPFT) Applications Developer practical assessment.

ClinicSpace enables staff to request clinical spaces and administrators to review, accept or reject those requests through a secure, role-based web application.

The GitHub repository is named `space-request-manager`, while the application is named ClinicSpace.

## Quick Start

### Prerequisites

- .NET 10 SDK
- Node.js 22.12 or later
- Git

Python, Docker and a separate database server are not required.

### 1. Clone and install dependencies

```bash
git clone https://github.com/tunji93/space-request-manager.git
cd space-request-manager

dotnet restore ClinicSpace.sln
npm --prefix src/ClinicSpace.Web ci
```

### 2. Start the backend

```bash
dotnet run --project src/ClinicSpace.Api
```

The SQLite database is automatically created, migrated and populated with the supplied demonstration users, roles and location hierarchy.

### 3. Start the frontend

Open a separate terminal from the repository root:

```bash
npm --prefix src/ClinicSpace.Web run dev
```

Open http://localhost:5173 in your browser.

The backend API runs at http://localhost:5000.

### 4. Demonstration accounts

| Role | Email |
|---|---|
| Requester | riley.green@example.nhs.uk |
| Administrator | pat.jones@example.nhs.uk |

Use the corresponding demonstration passwords in `src/ClinicSpace.Api/Data/Seed/Files/users.json`.

### Assessment data

The supplied assessment dataset was reviewed and determined to contain dummy data for demonstration purposes. The extracted user and location data is bundled with the application to simplify assessment and ensure reproducible local setup.

The original Excel workbook remains excluded from version control. The bundled demonstration accounts are intended for local development and assessment only and must not be used in production.

## 1. Features

### Requester

- Sign in using an account from the supplied assessment dataset.
- View, search and filter personal space requests.
- Create a new clinical space request.
- Select a region, site and building using dependent dropdowns.
- Specify booking dates, budget information and clinical equipment requirements.
- Accept the terms and conditions before submitting a request.
- View request details and track the current status.

### Administrator

- Sign in using an administrator account.
- View, search and filter all submitted requests.
- Review booking details and requester information.
- Accept or reject submitted requests.
- Record the administrator responsible for a decision and its timestamp.
- Generate simulated email notifications following a decision.
- Prevent conflicting decisions through optimistic concurrency control.

### Cross-cutting features

- Role-based authentication and authorisation.
- Server-side and client-side validation.
- Request ownership enforcement.
- CSRF protection.
- Secure password hashing.
- Consistent API error responses.
- Automatic database migrations and repeatable data seeding.
- Responsive user interface.
- Automated testing and continuous integration configuration.

## 2. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, TypeScript, Vite |
| Styling | Tailwind CSS |
| Routing | React Router |
| Server state management | TanStack Query |
| Form management | React Hook Form |
| Frontend validation | Zod |
| Backend | ASP.NET Core Web API, C#, .NET 10 |
| Authentication | ASP.NET Core Identity |
| Data access | Entity Framework Core |
| Database | SQLite |
| Backend testing | xUnit, ASP.NET Core integration testing |
| Frontend testing | Vitest, React Testing Library |
| Assessment data preparation | Python, openpyxl |
| Continuous integration | GitHub Actions |
| Version control | Git |

## 3. Architecture

The application follows a layered architecture with a separate React frontend and ASP.NET Core backend.

The frontend communicates with the backend through RESTful HTTP endpoints. Controllers handle HTTP requests, services implement business rules, and Entity Framework Core manages database access.

```text
React / TypeScript Frontend
            |
            | REST API / JSON
            v
ASP.NET Core Controllers
            |
            v
Application Services
            |
            v
Entity Framework Core / Identity
            |
            v
      SQLite Database
```

Business logic is separated from HTTP handling to improve maintainability and testability.

The application uses dependency injection to manage service dependencies and support isolated testing.

### Technical Documentation

Further information about the application design and implementation is available in:

- [Software Architecture](docs/architecture.md)
- [Database Design](docs/database-design.md)
- [API Design](docs/api-design.md)
- [Security Review](docs/security/security-review.md)

## 4. Repository Structure

```text
.
├── .github/
│   └── workflows/
│       └── ci.yml
├── docs/
│   ├── security/
│   └── testing/
├── scripts/
│   ├── convert_seed_data.py
│   └── requirements.txt
├── screenshots/
├── src/
│   ├── ClinicSpace.Api/
│   └── ClinicSpace.Web/
├── tests/
├── ClinicSpace.sln
├── dotnet-tools.json
└── README.md
```

The bundled `locations.json` and `users.json` seed files are located in `src/ClinicSpace.Api/Data/Seed/Files/`. An optional local `private-data/` directory is excluded from version control and is used for original workbook conversion and private runtime files.

## 5. Prerequisites

Install the following tools before running the application:

| Tool | Required version |
|---|---|
| .NET SDK | 10.0 |
| Node.js | 22 LTS, version 22.12 or later |
| npm | Compatible with the installed Node.js version |
| Python (optional data conversion only) | 3.12 recommended |
| Git | Recent supported version |

Official installation resources:

- [.NET SDK](https://dotnet.microsoft.com/download)
- [Node.js](https://nodejs.org/)
- [Python](https://www.python.org/downloads/)
- [Git](https://git-scm.com/downloads)

Verify the installed tools:

```bash
dotnet --version
node --version
npm --version
git --version
```

If performing optional workbook conversion, use `python3 --version` on macOS or `py --version` on Windows.

The application does not require Docker, a separately installed database server or an SMTP server.

The development environment used for this assessment was macOS on Apple Silicon. Windows setup instructions are also provided, although they have not been independently verified on a Windows machine.

## 6. Local Setup

All commands should be executed from the repository root unless otherwise stated.

### 6.1 Clone the repository

Clone the repository and navigate into the cloned directory.

```bash
git clone https://github.com/tunji93/space-request-manager.git
cd space-request-manager
```

### 6.2 Prepare the supplied assessment data (optional)

The application includes seed files derived from the supplied assessment workbook. Normal installation does not require the original workbook or Python. Skip to Section 6.5 unless you need to regenerate the seed data.

The original workbook and privately generated user files are excluded from version control. The bundled demonstration user file is provided separately for local assessment.

#### macOS or Linux

```bash
mkdir -p private-data
```

#### Windows PowerShell

```powershell
New-Item -ItemType Directory -Force private-data
```

Copy the original assessment Excel workbook into the `private-data` directory and rename it to:

```text
private-data/assessment-data.xlsx
```

The workbook should retain its original `Buildings` and `Users` worksheets and column order.

### 6.3 Install the data conversion dependency (optional)

#### macOS or Linux

```bash
python3 -m venv private-data/.venv

private-data/.venv/bin/python -m pip install \
  -r scripts/requirements.txt
```

#### Windows PowerShell

```powershell
py -3.12 -m venv private-data/.venv

.\private-data\.venv\Scripts\python.exe -m pip install -r scripts/requirements.txt
```

If using another compatible Python version on Windows, adjust the version selector accordingly.

The conversion script uses `openpyxl`, pinned to version 3.1.5.

### 6.4 Generate the seed files (optional)

#### macOS or Linux

```bash
private-data/.venv/bin/python scripts/convert_seed_data.py
```

#### Windows PowerShell

```powershell
.\private-data\.venv\Scripts\python.exe scripts/convert_seed_data.py
```

Expected output:

```text
Regions: 11
Sites: 22
Buildings: 44
Users: 14
Administrators: 4
Requesters: 10
```

The script generates:

```text
src/ClinicSpace.Api/Data/Seed/Files/locations.json
private-data/users.json
```

The conversion script regenerates the tracked location file and writes the generated user file to the ignored `private-data/` directory.

Normal Development startup uses the bundled demonstration user file.

To use a privately generated user file instead, override the configuration when starting the backend.

macOS or Linux:

```bash
SeedData__UsersFilePath="../../private-data/users.json" dotnet run --project src/ClinicSpace.Api
```

Windows PowerShell:

```powershell
$env:SeedData__UsersFilePath = "../../private-data/users.json"
dotnet run --project src/ClinicSpace.Api
```

The override does not reset passwords for existing database accounts.

No additional demonstration accounts or booking records are introduced during application initialisation.

### 6.5 Restore backend dependencies

```bash
dotnet restore ClinicSpace.sln
```

Restore the local Entity Framework Core command-line tool:

```bash
dotnet tool restore
```

### 6.6 Install frontend dependencies

```bash
npm --prefix src/ClinicSpace.Web ci
```

This installs frontend dependencies using the committed package lock file.

## 7. Database Initialisation

SQLite was selected to simplify local installation and assessment evaluation.

When the backend starts in the Development environment, it uses the bundled seed files by default and automatically:

1. Checks that the required seed files exist.
2. Applies pending Entity Framework Core migrations.
3. Seeds regions, sites and buildings.
4. Creates the administrator and requester roles.
5. Creates users from the supplied assessment dataset.
6. Assigns the appropriate user roles.

The default database is created at:

```text
src/ClinicSpace.Api/clinicspace.db
```

The seeding process is repeatable. Restarting the application with the same dataset does not create duplicate users, locations or role assignments.

Existing user passwords are not reset by subsequent seeding. The seeding process is intended for the fixed assessment dataset rather than ongoing identity synchronisation.

### Manual migrations

Automatic migrations are sufficient for normal local setup. If required, migrations can also be applied manually:

```bash
dotnet ef database update --project src/ClinicSpace.Api --startup-project src/ClinicSpace.Api
```

## 8. Running the Application

Two terminal windows are required.

### Terminal 1 — Backend

```bash
dotnet run --project src/ClinicSpace.Api
```

The backend should listen at:

```text
http://localhost:5000
```

Verify that the backend is running by opening:

http://localhost:5000/api/health

Expected response:

```json
{
  "status": "healthy",
  "service": "ClinicSpace.Api"
}
```

### Terminal 2 — Frontend

```bash
npm --prefix src/ClinicSpace.Web run dev
```

Open the application in a browser:

http://localhost:5173

The Vite development server proxies `/api` requests to the backend on port 5000.

Both servers must remain running while using the application.

### Troubleshooting

| Issue | Resolution |
|---|---|
| User seed file not found | Verify that the bundled `Data/Seed/Files/users.json` exists and check any custom seed path configuration. |
| Python module not found during optional conversion | Install the dependencies using the virtual environment's Python executable. |
| Port 5000 already in use | Identify the process occupying port 5000. On macOS, AirPlay Receiver may reserve this port. Temporarily disable AirPlay Receiver in System Settings or configure an alternative backend port and update the Vite proxy accordingly. |
| Port 5173 already in use | Stop the existing frontend development server or other conflicting process. |
| Frontend cannot connect to the API | Verify that the backend is running on port 5000. |
| Unable to sign in | Check the bundled demonstration credentials and confirm that database seeding completed successfully. |

## 9. Authentication and Authorisation

Authentication is implemented using ASP.NET Core Identity and HTTP-only authentication cookies.

Use the demonstration email addresses and passwords in `src/ClinicSpace.Api/Data/Seed/Files/users.json`.

Demonstration passwords are provided in the bundled user seed file rather than reproduced in this README. Passwords are securely hashed by ASP.NET Core Identity when stored in the database.

| Role | Permissions |
|---|---|
| Requester | Create requests and view their own requests. |
| Admin | View all requests and accept or reject submitted requests. |

Authorisation is enforced on the backend independently of frontend route protection.

Requesters cannot access another requester's booking by changing the request identifier in a URL.

The application uses anti-forgery tokens to protect state-changing requests against cross-site request forgery.

For a production NHS deployment, integration with an approved organisational identity provider, such as Microsoft Entra ID, would be preferable to locally managed assessment accounts.

### Session Management

Authentication is managed using ASP.NET Core Identity cookies
with the following configuration:

- Authentication ticket lifetime: 8 hours.
- Sliding expiration: enabled.
- Persistent login: disabled.
- HttpOnly cookies: enabled.
- SameSite policy: Lax.
- Secure cookies: enforced outside the development environment.

Sliding expiration allows the authentication session to be renewed
during continued authenticated activity. Expired sessions require
the user to authenticate again.

## 10. Application Workflows

### Requester workflow

1. Sign in using a requester account.
2. Navigate to the My Requests dashboard.
3. Select the option to create a new request.
4. Complete the required booking information.
5. Select a region, site and building.
6. Specify the start and end dates and times.
7. Specify sink and clinical couch requirements.
8. Provide any additional requirements.
9. Accept the terms and conditions.
10. Submit the request.
11. View the newly created request and its status.

New requests are assigned the `Submitted` status.

### Administrator workflow

1. Sign in using an administrator account.
2. Navigate to the request management dashboard.
3. Select a submitted request.
4. Review the booking details.
5. Choose Accept or Reject.
6. Confirm the decision.
7. Verify the updated status and notification outcome.

### Request lifecycle

```text
              Submitted
              /       \
             v         v
         Accepted    Rejected
```

Accepted and rejected requests are treated as final decisions.

Optimistic concurrency control prevents two administrators from successfully processing the same submitted request concurrently.

## 11. Validation and Business Rules

The application implements validation on both the frontend and backend.

The backend remains the authoritative source of business rule enforcement.

Key rules include:

- Required booking and budget information must be provided.
- Email addresses must have a valid format.
- The selected region, site and building must form a valid hierarchy.
- The booking start time must be in the future.
- The end time must be later than the start time.
- Clinical equipment requirements must be explicitly selected.
- Terms and conditions must be accepted.
- Requester identity is derived from the authenticated account.
- Only submitted requests can be accepted or rejected.

Booking dates are interpreted using UK local time and stored in UTC. The frontend handles ambiguous or invalid local times associated with daylight saving transitions.

## 12. Simulated Email Notifications

Email notifications are simulated using a file-based email service.

When an administrator accepts or rejects a request, the application attempts to generate a notification for the requester.

Generated notifications are stored in:

```text
src/ClinicSpace.Api/email-outbox/
```

Each notification includes the recipient, subject, generation timestamp and message body.

To verify notification generation:

1. Create a request using a requester account.
2. Sign in as an administrator.
3. Accept or reject the request.
4. Open the generated notification file in the email outbox.
5. Verify the recipient, request information and decision.

No real emails are sent.

If notification generation fails after the decision has been saved, the decision remains recorded and the administrator receives feedback indicating that the notification was not generated.

A production implementation would require an approved email delivery service and a durable notification retry mechanism.

## 13. Automated Testing

The application includes backend unit tests, backend integration tests and frontend automated tests.

### Backend

```bash
dotnet test ClinicSpace.sln --configuration Release
```

Backend integration tests use isolated temporary SQLite databases rather than the development database.

They do not require the original assessment workbook or generated assessment credentials.

### Frontend

```bash
npm --prefix src/ClinicSpace.Web test
```

### Frontend linting

```bash
npm --prefix src/ClinicSpace.Web run lint
```

### Frontend coverage

```bash
npm --prefix src/ClinicSpace.Web run test:coverage
```

### Production builds

```bash
dotnet build ClinicSpace.sln --configuration Release
npm --prefix src/ClinicSpace.Web run build
```

### Verified test results

The local regression run completed on 1 December 2026 with the following results:

| Test category | Passed | Failed |
|---|---:|---:|
| Backend unit tests | 19 | 0 |
| Backend integration tests | 173 | 0 |
| Frontend automated tests | 339 | 0 |
| Total | 531 | 0 |

Automated coverage includes authentication, authorisation, request ownership, validation, location selection, booking creation, administrator decisions, concurrency, notification behaviour and frontend interactions.

Passing these tests provides evidence of the implemented behaviours but does not guarantee the absence of defects.

## 14. Manual Testing

Manual testing documentation is available for the main application workflows:

- [Authentication](docs/testing/authentication-manual-tests.md)
- [Requester dashboard](docs/testing/requester-dashboard-manual-tests.md)
- [Request creation](docs/testing/create-request-manual-tests.md)
- [Request details](docs/testing/request-details-manual-tests.md)
- [Administrator workflows](docs/testing/administrator-manual-tests.md)

Manual testing complements automated testing by exercising application behaviour through the browser.

### Fresh Installation Verification

On 1 December 2026, the application was installed and tested from a clean repository clone on macOS (Apple Silicon).

The verification covered:

- Backend and frontend dependency installation.
- Assessment workbook conversion.
- Automatic database migration and seeding.
- Database integrity and foreign key validation.
- Backend health and OpenAPI endpoint availability.
- Frontend startup and role-based authentication.
- Request creation, retrieval and administrator acceptance.
- Simulated email notification generation.
- Requester visibility of the administrator's decision.
- Repository cleanliness and exclusion of sensitive runtime files.

All 10 manually executed end-to-end smoke tests passed.

The installation was completed without relying on an existing database or previously installed project dependencies.

Windows installation has not been independently verified.

## 15. Continuous Integration

A GitHub Actions workflow is configured at:

```text
.github/workflows/ci.yml
```

The workflow is configured to run on pushes to the main branch, pull requests targeting the main branch and manual workflow dispatches.

The backend job restores dependencies, builds the solution and runs automated tests.

The frontend job installs dependencies, runs lint checks, executes automated tests and builds the application.

The equivalent commands have been successfully executed locally.

The GitHub Actions workflow was successfully verified on 1 December 2026 using a GitHub-hosted Linux runner.

- Backend unit tests: 19/19 passed.
- Backend integration tests: 173/173 passed.
- Frontend tests: 339/339 passed across 14 test files.
- Backend build, frontend linting and production build completed successfully.
- Total automated tests: 531 passed, 0 failed.

The initial workflow completed in 2 minutes and 13 seconds.

Non-blocking warnings were observed relating to the GitHub Actions Node.js runtime deprecation and ASP.NET Core Data Protection key encryption in the testing environment. These should be addressed as part of future CI maintenance and production security configuration.

## 16. Security Considerations

The application implements the following security controls:

- ASP.NET Core Identity password hashing.
- Password complexity requirements.
- Account lockout after repeated failed authentication attempts.
- HTTP-only authentication cookies.
- CSRF protection for state-changing requests.
- Role-based endpoint authorisation.
- Server-side request ownership enforcement.
- Server-side input validation.
- Parameterised database access through Entity Framework Core.
- Cache restrictions on sensitive API responses.
- Centralised exception handling.
- Exclusion of private data files and local databases from version control.
- A configuration safeguard restricting the bundled demonstration user file to the Development environment.

The original assessment workbook, privately generated user files, local database and simulated email outbox are excluded from version control. The bundled demonstration user file intentionally contains plaintext demonstration passwords to support reproducible assessment setup. Account passwords are hashed by ASP.NET Core Identity when stored in the database. These demonstration credentials must never be reused in production.

The application uses HTTP for local development. A production deployment would require HTTPS and appropriate infrastructure security controls.

Further information is available in the [Security Review](docs/security/security-review.md).

The security review is proportionate to the practical assessment and does not represent a formal penetration test or production security certification.

## 17. Design Decisions and Trade-offs

### SQLite instead of SQL Server

SQLite was selected to minimise installation complexity and allow the examiner to run the application without configuring a separate database server.

Entity Framework Core provides an abstraction over relational database access. Migration to SQL Server would require provider-specific configuration, migrations and compatibility testing.

SQLite is suitable for this local assessment but has limitations around concurrent writes and multi-instance production deployments.

### Layered architecture

A layered architecture was selected to separate HTTP handling, business logic and data access without introducing unnecessary architectural complexity.

This provides a maintainable structure appropriate to the scope of the assessment.

### Cookie-based authentication

ASP.NET Core Identity provides established authentication, password hashing, account management and role-based authorisation capabilities.

Cookie-based authentication avoids storing authentication tokens in browser local storage. Anti-forgery protection is included to address the CSRF risks associated with cookies.

### File-based email simulation

A file-based notification service makes notification behaviour easy to inspect without requiring external infrastructure or sending real emails.

### Optimistic concurrency

Optimistic concurrency control protects administrator decisions from conflicting updates without requiring long-running database locks.

### Frontend server state

TanStack Query manages API fetching, caching, invalidation and mutation state, reducing the amount of custom server-state management code required.

### Route-based lazy loading

Business pages are loaded on demand to reduce the initial JavaScript bundle size. The production build output showed a reduction in the main bundle size following this change.


## 18. Assumptions and Known Limitations

The following assumptions and scope decisions were made for this assessment:

- The supplied workbook is the original source of the bundled demonstration users and locations.
- Each supplied user has an administrator or requester role.
- Bookings are associated with buildings rather than individual clinical rooms.
- Requests represent booking requests rather than guaranteed room reservations.
- Overlapping booking requests are permitted.
- Accepted and rejected decisions are final.
- Request editing and cancellation are outside the implemented scope.
- Terms and conditions are represented by assessment placeholder content.
- The application uses UK local time for booking entry and display.
- Email notifications are simulated rather than delivered.
- The application is intended for local assessment evaluation, not immediate production deployment.

Potential production improvements include:

- Microsoft Entra ID integration.
- An approved production relational database.
- Room-level availability and conflict detection.
- Durable notification processing and retries.
- Centralised monitoring and structured operational alerting.
- Automated browser-based end-to-end tests.
- Formal accessibility testing.
- Production security and information governance review.
- Automated deployment, backup and recovery procedures.

### Pagination and Scalability

Request lists currently retrieve all relevant records and perform
filtering and sorting on the client side. This is proportionate
to the scope and expected data volume of the assessment.

For a production environment with larger datasets, server-side
pagination, filtering and sorting would be introduced to reduce
database, network and browser workload.

### Session Lifetime

The application uses an eight-hour authentication ticket lifetime
with sliding expiration. An absolute maximum session lifetime
has not been implemented.

For production use, shorter inactivity timeouts, absolute session
limits and centralised session management should be considered
in accordance with the Trust's security policies.



## 19. Screenshots

The following screenshots demonstrate the main requester and
administrator workflows using the supplied assessment data.

| Screenshot | Description |
|---|---|
| [Login](screenshots/01-login.png) | Staff authentication |
| [Create request](screenshots/02-create-request.png) | Completed clinical space booking form |
| [My Requests](screenshots/03-my-requests.png) | Requester dashboard and request statuses |
| [Request details](screenshots/04-request-details.png) | Submitted booking information |
| [Manage Requests](screenshots/05-admin-manage-requests.png) | Administrator dashboard |
| [Review request](screenshots/06-admin-review-request.png) | Administrator decision controls |
| [Accepted request](screenshots/07-admin-accepted-request.png) | Successful acceptance and audit information |
| [Rejected request](screenshots/08-admin-rejected-request.png) | Successful rejection and audit information |
| [Email notifications](screenshots/09-email-notification.png) | Generated acceptance and rejection notifications |

Email notifications are simulated using local text files.
No external email delivery service is required.

## 20. AI Usage

AI was used as a development assistant to explore technical approaches, generate implementation suggestions, troubleshoot issues encountered during development, and assist with structuring and formatting the project documentation. Its output was evaluated against the project requirements, reviewed and refined where necessary, with implementation changes validated through automated tests and manual testing.

## 21. Assessment Scope

ClinicSpace is a practical assessment implementation intended to demonstrate full-stack application development, maintainable software design, secure coding practices, testing and technical documentation.

It is not intended to process real patient information or operate as a production clinical booking system without further review and development.