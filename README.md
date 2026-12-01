# ClinicSpace

A clinical space booking and request management application developed for the Midlands Partnership University NHS Foundation Trust (MPFT) Applications Developer practical assessment.

ClinicSpace enables staff to request clinical spaces and administrators to review, accept or reject those requests through a secure, role-based web application.

The GitHub repository is named `space-request-manager`, while the application is named ClinicSpace.

## 1. Getting Started

### Prerequisites

- [.NET 10 SDK](https://dotnet.microsoft.com/download)
- [Node.js](https://nodejs.org/) 22.12 or later (including npm)
- [Git](https://git-scm.com/downloads)

No Python, Docker, separate database server or manual data import is required.

### Step 1 — Clone and install dependencies

```bash
git clone https://github.com/tunji93/space-request-manager.git
cd space-request-manager
dotnet restore ClinicSpace.sln
npm --prefix src/ClinicSpace.Web ci
```

**Windows PowerShell:** If the execution policy prevents `npm` from running, use `npm.cmd` instead of `npm` in all commands in this README. No execution policy changes are required.

### Step 2 — Start the backend

```bash
dotnet run --project src/ClinicSpace.Api
```

The backend runs at http://localhost:5000. The SQLite database is automatically created, migrated and populated with the supplied assessment data. The backend health endpoint is available at http://localhost:5000/api/health.

### Step 3 — Start the frontend

Open a second terminal in the repository root and run:

```bash
npm --prefix src/ClinicSpace.Web run dev
```

Open **http://localhost:5173** in your browser. Keep both terminals running.

### Step 4 — Sign in

The supplied assessment users and roles are automatically populated during database initialisation. Please use the login credentials provided in the original assessment data workbook to sign in as a requester or administrator.

### Troubleshooting

- If a seed file is reported missing, ensure the repository is up to date (`git pull origin main`) and that no local configuration override points to the old private seed path. Both seed files are bundled under `src/ClinicSpace.Api/Data/Seed/Files/`.
- If port 5000 or 5173 is occupied, stop the conflicting process before starting the application. On macOS, AirPlay Receiver may occupy port 5000.


## 2. Features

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

## 3. Technology Stack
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

## 4. Architecture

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

## 5. Repository Structure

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

## 6. Database Initialisation

SQLite was selected to simplify local installation and assessment evaluation.

When the backend starts in the Development environment, it automatically:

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

The bundled seed files contain 11 regions, 22 sites, 44 buildings and 14 demonstration accounts (4 administrators and 10 requesters). No booking records are seeded. The original workbook is not required at runtime. Automatic initialisation is restricted to Development; bundled demonstration accounts must not be used in production.

## 7. Authentication and Authorisation

Authentication is implemented using ASP.NET Core Identity and HTTP-only authentication cookies.

Use the email addresses and passwords supplied in the original assessment workbook.

Passwords are not reproduced in this README. The supplied disposable demonstration credentials are bundled in the seed data for local assessment only; ASP.NET Core Identity hashes passwords before storing them in the database.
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

## 8. Application Workflows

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

## 9. Validation and Business Rules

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

## 10. Simulated Email Notifications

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

## 11. Automated Testing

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

## 12. Manual Testing

Manual testing documentation is available for the main application workflows:

- [Authentication](docs/testing/authentication-manual-tests.md)
- [Requester dashboard](docs/testing/requester-dashboard-manual-tests.md)
- [Request creation](docs/testing/create-request-manual-tests.md)
- [Request details](docs/testing/request-details-manual-tests.md)
- [Administrator workflows](docs/testing/administrator-manual-tests.md)

Manual testing complements automated testing by exercising application behaviour through the browser.

### Fresh Installation Verification

On 1 December 2026, a clean clone on macOS (Apple Silicon) was used to verify dependency installation, automatic migration and seeding, database integrity, authentication, request creation, administrator acceptance, notification generation and requester visibility of the decision. All 10 end-to-end smoke tests passed.

After bundling the demonstration data, a further clean clone on macOS verified installation and startup without Python or the original workbook, including requester and administrator sign-in and access to their respective workflows. All nine smoke checks passed.

The application was also successfully started on Windows during a separate manual check. The full macOS smoke-test suite was not repeated on Windows, and the exact configuration changes used during Windows troubleshooting were not independently verified.

## 13. Continuous Integration

A GitHub Actions workflow is configured at:

```text
.github/workflows/ci.yml
```

The workflow is configured to run on pushes to the main branch, pull requests targeting the main branch and manual workflow dispatches.

The backend job restores dependencies, builds the solution and runs automated tests.

The frontend job installs dependencies, runs lint checks, executes automated tests and builds the application.

Both GitHub Actions jobs completed successfully on 1 December 2026, including the run following the bundled demonstration data change ([run 46723572278](https://github.com/tunji93/space-request-manager/actions/runs/46723572278)).

## 14. Security Considerations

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
- Exclusion of the original workbook, private generated files, local databases and notification output from version control.

The original assessment workbook, private generated credentials, local database and simulated email outbox are excluded from version control. The bundled disposable demonstration credentials are an intentional exception for reproducible local assessment and must not be used in production.

The application uses HTTP for local development. A production deployment would require HTTPS and appropriate infrastructure security controls.

Further information is available in the [Security Review](docs/security/security-review.md).

The security review is proportionate to the practical assessment and does not represent a formal penetration test or production security certification.

## 15. Design Decisions and Trade-offs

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

## 16. Assumptions and Known Limitations

The following assumptions and scope decisions were made for this assessment:

- The supplied workbook is the source of application users and locations.
- Each supplied user has an administrator or requester role.
- Bookings are associated with buildings rather than individual clinical rooms.
- Requests represent booking requests rather than guaranteed room reservations.
- Overlapping booking requests are permitted because a building may contain multiple clinical spaces.
- Cost codes represent financial or departmental budget allocations rather than unique booking identifiers. Multiple requests may share the same cost code.
- Each request is an independent submission with a unique system-generated ID. Identical request details are permitted because no duplicate-request restriction has been defined. The frontend guards against accidental repeated submission while a request is in progress, but backend duplicate detection and idempotency are not implemented.
- The colour palette was inspired by the NHS website to provide a familiar visual experience for NHS staff. The interface was designed specifically for ClinicSpace and is not a clone of an existing NHS website or application. This does not imply formal NHS Design System compliance or branding approval.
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
- Backend idempotency and duplicate-request detection, subject to agreed business rules.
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

## 17. Screenshots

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

## 18. AI Usage

ChatGPT was used as an AI-assisted development tool for code suggestions, exploring technical approaches, researching best practices, troubleshooting development issues and assisting with technical documentation.

I retained ownership of the application and responsibility for its architectural, implementation and design decisions, including the data model and the selection of SQLite for this assessment.

AI-generated suggestions were reviewed, adapted where necessary and validated through automated testing and manual testing of the main user journeys.

I take responsibility for the submitted solution and am prepared to explain its implementation, architectural decisions and technical trade-offs.

## 19. Assessment Scope

ClinicSpace is a practical assessment implementation intended to demonstrate full-stack application development, maintainable software design, secure coding practices, testing and technical documentation.

It is not intended to process real patient information or operate as a production clinical booking system without further review and development.
