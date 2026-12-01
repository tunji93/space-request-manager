# ClinicSpace — Software Architecture

## 1. Overview

ClinicSpace is a full-stack web application designed to support clinical space requests and administrative decision-making.

The architecture prioritises:

- Maintainability.
- Separation of concerns.
- Testability.
- Security.
- Reproducible local installation.
- Proportionate complexity.

The application follows a traditional layered architecture, with a separate frontend and backend. It is implemented as a single backend application rather than a distributed microservices system.

## 2. High-Level Architecture

```mermaid
flowchart TD
    A[Requester / Administrator]
    B[React and TypeScript Frontend]
    C[ASP.NET Core Middleware]
    D[API Controllers]
    E[Application Services]
    F[Entity Framework Core]
    G[(SQLite Database)]
    H[ASP.NET Core Identity]
    I[File Email Service]
    J[Email Outbox]

    A --> B
    B -->|HTTP / JSON| C
    C --> D
    C --> H
    D --> E
    E --> F
    E --> H
    E --> I
    F --> G
    H --> G
    I --> J
```

The frontend handles user interaction and presentation. The backend is responsible for authentication, authorisation, business rules and persistent data management.

## 3. Architectural Layers

### 3.1 Presentation Layer

The presentation layer is implemented using React and TypeScript.

Its responsibilities include:

- Rendering application pages.
- Managing user interactions.
- Displaying validation messages.
- Managing navigation and protected routes.
- Presenting loading, success and error states.
- Communicating with backend APIs.

Frontend validation improves usability but is not treated as a security boundary.

### 3.2 API Layer

ASP.NET Core controllers provide the HTTP interface between the frontend and application services.

Controller responsibilities include:

- Receiving HTTP requests.
- Binding and validating request models.
- Enforcing endpoint authorisation.
- Delegating business operations to services.
- Returning appropriate HTTP responses.

Business rules are primarily implemented within application services rather than embedded directly in controllers.

### 3.3 Application Service Layer

Application services coordinate business operations.

| Service | Responsibility |
|---|---|
| AuthService | Authentication and current user management |
| LocationService | Hierarchical location retrieval |
| SpaceRequestService | Request creation and requester-specific retrieval |
| AdminRequestService | Administrative retrieval and decision processing |
| FileEmailService | Simulated email notification generation |

Service interfaces support dependency injection and allow dependencies to be substituted during testing.

### 3.4 Data Access Layer

Entity Framework Core manages relational database access through ApplicationDbContext.

Responsibilities include:

- Entity mapping.
- Database queries.
- Relationship configuration.
- Persistence.
- Database migrations.
- Optimistic concurrency enforcement.

Application services use the DbContext directly rather than introducing an additional generic repository abstraction.

Entity Framework Core already provides change tracking, query abstraction and unit-of-work behaviour. An additional repository layer was not considered necessary for this assessment.

### 3.5 Persistence Layer

SQLite provides local relational data storage.

The database stores:

- Regions, sites and buildings.
- Application users and roles.
- Clinical space requests.
- Request processing information.
- Concurrency tokens.

Database migrations define the schema and support reproducible initialisation.

## 4. Backend Organisation

The backend is organised into logical areas within the ASP.NET Core project.

| Area | Responsibility |
|---|---|
| Controllers | HTTP endpoints |
| Services | Business operations |
| Services/Interfaces | Service contracts |
| Models | Entities, constants and application models |
| Data | Database context and persistence configuration |
| Data/Migrations | Database schema migrations |
| Data/Seed | Initial database population |
| Options | Typed application configuration |
| Program.cs | Dependency registration and application startup |

The architecture uses logical separation within a single backend project. It does not claim to implement strict Clean Architecture with independently compiled domain, application and infrastructure projects.

## 5. Frontend Architecture

The frontend uses feature-oriented organisation to group related functionality.

The principal feature areas are:

- Authentication.
- Requester workflows.
- Administrator workflows.
- Location selection.

Shared components and utilities support reuse across features.

### 5.1 State Management

Different categories of state are managed using appropriate tools.

| State category | Approach |
|---|---|
| Local interaction state | React state |
| Form state | React Hook Form |
| Server state | TanStack Query |
| Authentication state | Authentication provider and TanStack Query |
| Navigation state | React Router |

TanStack Query manages server-state caching, loading states, query invalidation and mutation lifecycle behaviour.

User-specific query keys and authentication-related cache cleanup help prevent data from being reused across different authenticated sessions.

### 5.2 Form Validation

React Hook Form manages form state and submission behaviour.

Zod defines frontend validation rules and supports typed validation of booking information.

The backend independently validates submitted data and enforces business rules.

### 5.3 API Communication

A shared API client centralises HTTP communication.

Its responsibilities include:

- Sending requests to the backend.
- Handling JSON responses.
- Including authentication cookies.
- Managing anti-forgery tokens.
- Normalising API errors.

During local development, Vite proxies API requests to ASP.NET Core.

This provides a same-origin browser-facing interface without requiring separate cross-origin configuration for the local application.

### 5.4 Route Protection

Protected routes restrict access to authenticated users with the appropriate application role.

Frontend route protection improves navigation and user experience. Backend authorisation remains the authoritative security mechanism.

### 5.5 Lazy Loading

Business pages use route-based lazy loading.

This reduces the initial JavaScript bundle by loading feature pages when required.

The production build showed the following changes:

| Metric | Before | After |
|---|---:|---:|
| Main JavaScript bundle | 648.97 kB | 438.87 kB |
| Gzipped main bundle | 193.58 kB | 136.46 kB |

The main bundle decreased by approximately 32%.

These measurements represent build output sizes rather than measured improvements in browser loading time.

## 6. Authentication Architecture

Authentication is implemented using ASP.NET Core Identity.

```mermaid
sequenceDiagram
    actor User
    participant UI as React Frontend
    participant API as Authentication API
    participant ID as ASP.NET Core Identity
    participant DB as SQLite

    User->>UI: Enter credentials
    UI->>API: Request anti-forgery token
    API-->>UI: Anti-forgery token and cookie
    UI->>API: Submit credentials and token
    API->>ID: Validate credentials
    ID->>DB: Retrieve user and password hash
    DB-->>ID: User information
    ID-->>API: Authentication result
    API-->>UI: Authentication cookie and user information
    UI->>API: Request refreshed anti-forgery token
    API-->>UI: Token for authenticated session
    UI-->>User: Display role-appropriate dashboard
```

Authentication cookies are HTTP-only, reducing exposure to client-side JavaScript.

Anti-forgery tokens protect state-changing requests against cross-site request forgery.

Passwords are hashed using ASP.NET Core Identity rather than a custom password hashing implementation.

The application supports two roles:

- Requester.
- Admin.

A production implementation would preferably integrate with an approved organisational identity provider such as Microsoft Entra ID.

## 7. Request Creation Workflow

```mermaid
sequenceDiagram
    actor Requester
    participant UI as React Frontend
    participant API as Request Controller
    participant Service as SpaceRequestService
    participant DB as SQLite

    Requester->>UI: Complete booking form
    UI->>UI: Validate form
    UI->>API: POST /api/requests
    API->>API: Validate authentication and authorisation
    API->>Service: Create request
    Service->>Service: Validate business rules
    Service->>DB: Validate location hierarchy
    Service->>DB: Save request as Submitted
    DB-->>Service: Saved request
    Service-->>API: Request details
    API-->>UI: HTTP 201 Created
    UI-->>Requester: Display request details
```

Requester identity is derived from the authenticated account rather than trusted from client-provided identity information.

The application validates the location hierarchy before persisting the request.

## 8. Administrator Decision Workflow

```mermaid
sequenceDiagram
    actor Admin
    participant UI as React Frontend
    participant API as Admin Controller
    participant Service as AdminRequestService
    participant DB as SQLite
    participant Email as FileEmailService

    Admin->>UI: Confirm decision
    UI->>API: PATCH request decision
    API->>Service: Process decision
    Service->>DB: Retrieve request
    Service->>Service: Validate current status
    Service->>DB: Save decision with concurrency check

    alt Decision saved
        Service->>Email: Generate notification
        Email-->>Service: Notification outcome
        Service-->>API: Decision result
        API-->>UI: HTTP 200
    else Conflicting update
        DB-->>Service: Concurrency conflict
        Service-->>API: Conflict result
        API-->>UI: HTTP 409
    end
```

A request must be in the Submitted state before an administrator can process it.

Optimistic concurrency control prevents conflicting administrative updates.

The decision is persisted before notification generation. A notification failure does not reverse an already recorded decision.

## 9. Database Initialisation

Database initialisation uses bundled seed files derived from the supplied assessment dataset.

```mermaid
flowchart TD
    A[Supplied Excel Workbook]
    B[Optional Python Conversion Script]
    C[Bundled Location JSON]
    D[Private User JSON]
    J[Bundled Demonstration User JSON]
    E[DatabaseSeeder]
    F[EF Core Migrations]
    G[LocationSeeder]
    H[IdentitySeeder]
    I[(SQLite Database)]

    A --> B
    B --> C
    B --> D
    E --> F
    E --> G
    E --> H
    C --> G
    D -. Optional configuration override .-> H
    J --> H
    F --> I
    G --> I
    H --> I
```

During Development startup, the application uses the bundled seed files by default, applies migrations and seeds the required locations, users and roles.

The process is repeatable for the unchanged assessment dataset.

The original workbook and privately generated user files are excluded from version control.

The bundled demonstration user file is included to support reproducible local assessment without requiring Python or the original workbook.

A configuration safeguard prevents the bundled demonstration user file from being selected outside the Development environment.

The initialisation process is intended for assessment setup rather than continuous production identity synchronisation.

## 10. Dependency Injection

ASP.NET Core dependency injection manages the creation and lifetime of application services.

Application services and the database context use scoped lifetimes, allowing dependencies to be resolved within an individual HTTP request.

Interfaces allow alternative implementations to be substituted without changing consuming components.

For example, the email service interface allows the file-based notification implementation to be replaced by a production email delivery implementation.

Dependency injection also supports integration tests that replace selected services to simulate failure conditions.

## 11. Error Handling

The application distinguishes between expected business failures and unexpected application exceptions.

| HTTP status | Meaning |
|---|---|
| 400 | Invalid input or business validation failure |
| 401 | Authentication required or invalid credentials |
| 403 | Insufficient permissions |
| 404 | Resource not found or not accessible |
| 409 | Conflicting request state or concurrent update |
| 500 | Unexpected application failure |

Centralised exception handling provides a consistent response for unexpected failures without exposing internal exception details.

The frontend presents appropriate feedback and recovery options where applicable.

Administrative decision conflicts require the current request state to be refreshed before another decision is attempted.

## 12. Testing Architecture

The application uses several complementary testing approaches.

### Backend unit tests

Verify isolated application behaviour, including request mapping and timestamp handling.

### Backend integration tests

Exercise the ASP.NET Core application through HTTP requests using isolated temporary SQLite databases.

These tests cover authentication, authorisation, persistence, business rules, concurrency and notification behaviour.

### Frontend automated tests

Verify validation, payload mapping, filtering, route protection, form interactions and administrative decision handling.

### Manual browser testing

Exercises complete user workflows and application behaviour through the browser.

The local regression run on 1 December 2026 recorded 531 passing automated tests.

## 13. Architectural Decisions

### ADR-001 — Layered architecture

**Decision:** Use a traditional layered backend architecture with a separate React frontend.

**Rationale:** Provides separation of concerns and maintainability without introducing unnecessary project boundaries.

**Trade-off:** Logical boundaries depend on development discipline rather than strict compile-time enforcement between separate architectural projects.

### ADR-002 — SQLite

**Decision:** Use SQLite instead of SQL Server for the assessment.

**Rationale:** Simplifies local installation and removes the requirement for a separately configured database server or Docker.

**Trade-off:** SQLite has more limited concurrent write capabilities and is less suitable for horizontally scaled deployments.

### ADR-003 — ASP.NET Core Identity

**Decision:** Use established Identity components for authentication and role management.

**Rationale:** Avoids implementing custom password hashing and authentication mechanisms.

**Trade-off:** Locally managed accounts require additional identity lifecycle management compared with an organisational identity provider.

### ADR-004 — File-based notifications

**Decision:** Simulate email delivery using local files.

**Rationale:** Makes notification behaviour observable without external infrastructure or real email delivery.

**Trade-off:** Does not provide actual delivery, durable retries or delivery confirmation.

### ADR-005 — Optimistic concurrency

**Decision:** Use an application-managed concurrency token for request decisions.

**Rationale:** Prevents conflicting updates without maintaining long-running database locks.

**Trade-off:** Conflicting operations must be handled explicitly and may require the administrator to refresh the request.

### ADR-006 — Single backend application

**Decision:** Retain a single deployable backend application.

**Rationale:** The assessment does not require independently scalable distributed services.

**Trade-off:** Backend capabilities cannot be independently deployed or scaled without further architectural changes.

### ADR-007 — Supplied assessment data

**Decision:** Generate seed files from the original assessment workbook and bundle the demonstration dataset for local assessment.

**Rationale:** Preserves the supplied users, roles and location hierarchy while reducing installation complexity and removing the dependency on the original workbook.

**Trade-off:** Bundled demonstration passwords are publicly visible and must be restricted to disposable local assessment accounts. The original workbook and privately generated user files remain excluded from version control.

## 14. Production Considerations

Before production deployment, the architecture would require further consideration of:

- Organisational identity integration.
- HTTPS and infrastructure security.
- Database availability, backup and recovery.
- Durable notification processing.
- Centralised logging and monitoring.
- Room-level availability and scheduling rules.
- Accessibility verification.
- Information governance requirements.
- Deployment automation.
- Operational support and incident management.

These are future considerations rather than implemented production capabilities.

## 15. Summary

The ClinicSpace architecture is designed to demonstrate maintainable full-stack development within the practical assessment scope.

The implementation separates presentation, HTTP handling, business operations and persistence while avoiding unnecessary distributed-system complexity.

Its design decisions balance security, testability, reproducibility and ease of evaluation.