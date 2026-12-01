# ClinicSpace — Database Design

## 1. Overview

ClinicSpace uses a relational database to manage clinical space requests, application users, location information and administrative decisions.

The database design prioritises:

- Data integrity.
- Reduced data duplication.
- Referential integrity.
- Secure identity management.
- Efficient data retrieval.
- Consistent request lifecycle management.
- Protection against conflicting administrative updates.

SQLite is used as the database provider, with Entity Framework Core managing entity mapping, database queries, persistence and schema migrations.

## 2. Database Technology

| Component | Technology |
|---|---|
| Database engine | SQLite |
| Object-relational mapper | Entity Framework Core |
| Identity management | ASP.NET Core Identity |
| Schema management | EF Core migrations |
| Concurrency strategy | Application-managed GUID concurrency token |

SQLite was selected to simplify assessment installation and eliminate the requirement for a separately configured database server.

## 3. Entity Relationship Diagram

The following diagram represents the principal application entities and their relationships. ASP.NET Core Identity's supporting tables are simplified for readability.

```mermaid
erDiagram
    Region ||--o{ Site : contains
    Site ||--o{ Building : contains
    Building ||--o{ SpaceRequest : receives
    ApplicationUser ||--o{ SpaceRequest : submits
    ApplicationUser o|--o{ SpaceRequest : processes
    ApplicationUser ||--o{ UserRole : assigned
    Role ||--o{ UserRole : defines

    Region {
        int Id PK
        string Name
    }

    Site {
        int Id PK
        string Name
        int RegionId FK
    }

    Building {
        int Id PK
        string Name
        int SiteId FK
    }

    ApplicationUser {
        string Id PK
        string FullName
        string Email
        string PasswordHash
    }

    SpaceRequest {
        int Id PK
        string RequesterId FK
        int BuildingId FK
        string CostCode
        string BudgetHolderName
        string BudgetHolderEmail
        datetime StartDateTime
        datetime EndDateTime
        bool RequiresSink
        bool RequiresClinicalCouch
        string AdditionalRequirements
        datetime TermsAcceptedAt
        int Status
        datetime CreatedAt
        datetime UpdatedAt
        string ProcessedById FK
        datetime ProcessedAt
        guid Version
    }

    Role {
        string Id PK
        string Name
    }

    UserRole {
        string UserId PK, FK
        string RoleId PK, FK
    }
```

ApplicationUser, Role and UserRole correspond to the ASP.NET Core Identity tables AspNetUsers, AspNetRoles and AspNetUserRoles.

## 4. Entity Definitions

### 4.1 Region

Represents a geographical region within the supplied assessment dataset.

| Property | Type | Description |
|---|---|---|
| Id | Integer | Primary key |
| Name | String | Region name |

A region can contain multiple sites.

Region names are unique.

### 4.2 Site

Represents a site belonging to a region.

| Property | Type | Description |
|---|---|---|
| Id | Integer | Primary key |
| Name | String | Site name |
| RegionId | Integer | Foreign key referencing Region |

Each site belongs to exactly one region.

The combination of RegionId and Name is unique.

This allows similarly named sites to exist in different regions while preventing duplicate sites within the same region.

### 4.3 Building

Represents a building belonging to a site.

| Property | Type | Description |
|---|---|---|
| Id | Integer | Primary key |
| Name | String | Building name |
| SiteId | Integer | Foreign key referencing Site |

Each building belongs to exactly one site.

The combination of SiteId and Name is unique.

A building can be associated with multiple clinical space requests.

### 4.4 ApplicationUser

Extends the ASP.NET Core Identity user model with the application's FullName property.

Selected properties include:

| Property | Type | Description |
|---|---|---|
| Id | String | Primary key |
| FullName | String | User's full name |
| UserName | String | Authentication username |
| Email | String | User's email address |
| PasswordHash | String | Identity-managed password hash |
| EmailConfirmed | Boolean | Email confirmation state |
| LockoutEnd | Nullable timestamp | Account lockout expiry |
| AccessFailedCount | Integer | Failed authentication attempt count |

Additional Identity properties support account management, normalised identifiers and authentication security.

Passwords are hashed using ASP.NET Core Identity. Plaintext passwords are not stored in the application database.

The supplied assessment accounts use their email addresses as usernames.

### 4.5 SpaceRequest

Represents a clinical space booking request submitted by an authenticated requester.

| Property | Type | Description |
|---|---|---|
| Id | Integer | Primary key |
| RequesterId | String | Foreign key referencing the requester |
| BuildingId | Integer | Foreign key referencing the requested building |
| CostCode | String | Booking cost code |
| BudgetHolderName | String | Name of the budget holder |
| BudgetHolderEmail | String | Email address of the budget holder |
| StartDateTime | DateTime | Requested start time in UTC |
| EndDateTime | DateTime | Requested end time in UTC |
| RequiresSink | Boolean | Whether a sink is required |
| RequiresClinicalCouch | Boolean | Whether a clinical couch is required |
| AdditionalRequirements | Nullable string | Optional additional information |
| TermsAcceptedAt | DateTime | Terms acceptance timestamp |
| Status | Enum | Current request status |
| CreatedAt | DateTime | Request creation timestamp |
| UpdatedAt | DateTime | Most recent update timestamp |
| ProcessedById | Nullable string | Foreign key referencing the processing administrator |
| ProcessedAt | Nullable DateTime | Administrative decision timestamp |
| Version | GUID | Optimistic concurrency token |

ProcessedById and ProcessedAt remain unset until an administrative decision is recorded.

Requester identity is obtained from the authenticated account rather than accepted as an arbitrary client-provided identifier.

## 5. Location Hierarchy

The location model represents a three-level hierarchy.

```mermaid
flowchart TD
    A[Region]
    B[Site]
    C[Building]
    D[Space Request]

    A -->|One to many| B
    B -->|One to many| C
    C -->|One to many| D
```

A space request stores only BuildingId.

The associated site and region can be retrieved through the building's relationships.

For example:

```text
SpaceRequest
    -> Building
        -> Site
            -> Region
```

The frontend submits the selected region, site and building identifiers.

The backend validates that these identifiers form a valid hierarchy before saving the request.

This prevents a requester from submitting an inconsistent combination of locations.

## 6. Database Normalisation

The location hierarchy is separated into Region, Site and Building entities to reduce redundant data storage.

A denormalised implementation could store region, site and building names directly against every request.

However, that approach would introduce repeated information and potential inconsistencies.

The implemented relational design provides several benefits:

- Location names are maintained centrally.
- Requests reference existing buildings.
- Site and region information can be derived through relationships.
- Duplicate location records are restricted.
- Location hierarchy changes do not require updating every associated request.

The design follows relational normalisation principles by separating distinct entities and storing references rather than repeatedly storing their descriptive attributes.

One trade-off is that retrieving complete location information requires joins.

Another is that changes to a location name would be reflected in historical requests. The application does not maintain historical snapshots of location names.

## 7. Request Status

Request status is represented by an enumeration.

| Status | Stored value | Description |
|---|---:|---|
| Submitted | 0 | Awaiting administrative review |
| Accepted | 1 | Request accepted |
| Rejected | 2 | Request rejected |

```mermaid
stateDiagram-v2
    [*] --> Submitted
    Submitted --> Accepted
    Submitted --> Rejected
    Accepted --> [*]
    Rejected --> [*]
```

New requests are assigned Submitted status by the backend.

Only submitted requests can transition to Accepted or Rejected.

Accepted and rejected requests are final within the implemented assessment scope.

The database restricts stored status values to the supported enumeration values.

The application service enforces valid status transitions.

## 8. Constraints and Data Integrity

### 8.1 Primary keys

Each principal application entity has a primary key.

Primary keys uniquely identify records and support relationships between entities.

### 8.2 Foreign keys

Foreign keys enforce relationships between:

- Sites and regions.
- Buildings and sites.
- Requests and buildings.
- Requests and requesters.
- Processed requests and administrators.
- Identity users and roles.

SQLite foreign key enforcement is enabled in the configured database connection string.

### 8.3 Unique constraints

Unique indexes prevent duplicate location records.

| Entity | Unique fields |
|---|---|
| Region | Name |
| Site | RegionId, Name |
| Building | SiteId, Name |

ASP.NET Core Identity also provides indexes and application-level validation for user identifiers.

Unique email addresses are required by the application's Identity configuration.

### 8.4 Check constraints

Database check constraints protect important request invariants.

| Constraint | Purpose |
|---|---|
| EndDateTime greater than StartDateTime | Prevent invalid booking intervals |
| Status within supported values | Prevent unsupported request statuses |

These constraints provide an additional layer of protection beyond application validation.

### 8.5 String length validation

The application defines maximum lengths for relevant entity properties and request fields.

Examples include:

| Field | Maximum length |
|---|---:|
| Full name | 150 |
| Cost code | 50 |
| Budget holder name | 150 |
| Budget holder email | 256 |
| Additional requirements | 2,000 |

SQLite does not enforce declared string lengths in the same manner as some other relational database engines.

Consequently, server-side validation remains essential.

### 8.6 Delete behaviour

Domain relationships use restrictive deletion behaviour to protect referenced records.

For example, deleting a building referenced by existing requests should not silently delete those requests.

The application does not expose location deletion or request deletion workflows within the assessment scope.

## 9. Indexing Strategy

Indexes support frequently used retrieval operations and relationship lookups.

The application includes indexes covering:

| Indexed fields | Purpose |
|---|---|
| RequesterId, CreatedAt | Retrieve a requester's booking history |
| Status, CreatedAt | Support status-oriented administrative retrieval |
| BuildingId | Support building relationships and lookups |
| Region name | Enforce unique region names |
| RegionId, site name | Enforce site uniqueness within a region |
| SiteId, building name | Enforce building uniqueness within a site |

ASP.NET Core Identity maintains additional indexes for authentication-related queries.

Indexes improve suitable read operations but introduce additional storage and write maintenance costs.

The selected indexes reflect the expected application access patterns.

The effectiveness of these indexes has not been independently benchmarked using production-scale datasets.

## 10. Optimistic Concurrency Control

Multiple administrators may review the same submitted request at approximately the same time.

Without concurrency protection, one administrator's decision could overwrite another administrator's decision.

ClinicSpace uses an application-managed GUID Version property configured as an Entity Framework Core concurrency token.

### Example scenario

```mermaid
sequenceDiagram
    participant A as Administrator A
    participant B as Administrator B
    participant DB as Database

    A->>DB: Read submitted request
    DB-->>A: Status Submitted, Version V1

    B->>DB: Read submitted request
    DB-->>B: Status Submitted, Version V1

    A->>DB: Accept using original Version V1
    DB-->>A: Update succeeds, Version V2

    B->>DB: Reject using original Version V1
    DB-->>B: No matching row updated

    Note over B,DB: Concurrency conflict detected
```

When an administrator processes a request, Entity Framework Core includes the original concurrency token in the update condition.

Conceptually, the operation is equivalent to:

```sql
UPDATE SpaceRequests
SET
    Status = @NewStatus,
    Version = @NewVersion
WHERE
    Id = @RequestId
    AND Version = @OriginalVersion;
```

This SQL illustrates the concurrency mechanism rather than reproducing the complete SQL generated by Entity Framework Core.

If another operation has already changed the version, the update affects no matching records.

Entity Framework Core detects the conflict and raises a DbUpdateConcurrencyException.

The application handles the conflict and returns HTTP 409 Conflict.

The administrator must refresh the request to obtain its current state.

### Why optimistic concurrency?

Optimistic concurrency is appropriate because conflicting administrative decisions are expected to be relatively infrequent.

It avoids holding database locks while administrators review requests.

SQLite still serialises database writes. Optimistic concurrency protects against conflicting logical updates but does not remove SQLite's underlying write-concurrency limitations.

## 11. Date and Time Handling

Booking dates are entered and displayed using UK local time.

The application converts booking timestamps to UTC before persistence.

UTC storage provides a consistent representation independent of local daylight saving changes.

The frontend handles invalid and ambiguous UK local times associated with daylight saving transitions.

Entity Framework Core stores the UTC timestamp values in SQLite.

The application restores UTC timestamp semantics when mapping database entities to API response models.

## 12. Administrative Audit Information

The SpaceRequest entity stores basic audit information.

| Property | Purpose |
|---|---|
| CreatedAt | Identifies when the request was submitted |
| UpdatedAt | Identifies when the request was last updated |
| TermsAcceptedAt | Records when terms were accepted |
| ProcessedById | Identifies the administrator responsible for the decision |
| ProcessedAt | Records when the decision was made |

This provides traceability for the principal request lifecycle events.

It is not a comprehensive or immutable audit trail.

A production system may require a separate append-only audit event model, retention policies and approved audit monitoring.

## 13. Database Migrations

Database schema changes are managed using Entity Framework Core migrations.

The initial migration is:

```text
20261126131824_InitialCreate
```

Migration files are stored in:

```text
src/ClinicSpace.Api/Data/Migrations/
```

The application automatically applies pending migrations during Development startup.

Migrations are committed to version control to ensure that the database schema can be reproduced.

For manual migration application:

```bash
dotnet tool restore

dotnet ef database update --project src/ClinicSpace.Api --startup-project src/ClinicSpace.Api
```

Automatic startup migrations are convenient for the assessment.

A production environment would require a controlled migration process, appropriate database permissions and backup and recovery procedures.

## 14. Database Seeding

Initial users and locations are derived from the supplied assessment workbook.

Normal Development startup uses the bundled seed files:

```text
src/ClinicSpace.Api/Data/Seed/Files/locations.json
src/ClinicSpace.Api/Data/Seed/Files/users.json
```

The original workbook and Python are not required for normal installation.

The optional data conversion utility is located at:

```text
scripts/convert_seed_data.py
```

It generates:

- Location JSON used by LocationSeeder.
- Private user JSON that can be selected through a configuration override.

DatabaseSeeder coordinates migration application and data seeding.

The bundled demonstration user file is intended for Development use only. Demonstration passwords are stored in plaintext in the seed file but are hashed by ASP.NET Core Identity when accounts are created in the database.

The verified assessment dataset contains:

| Entity | Count |
|---|---:|
| Regions | 11 |
| Sites | 22 |
| Buildings | 44 |
| Users | 14 |
| Administrators | 4 |
| Requesters | 10 |
| Roles | 2 |
| User role assignments | 14 |

A fresh database contains no booking requests.

No additional demonstration accounts or booking records are introduced during application initialisation.

Repeated startup with the unchanged assessment dataset does not create duplicate records.

Existing user passwords are not reset during subsequent seeding.

The seeding implementation adds missing role assignments but does not remove previous assignments if the source dataset changes. It is therefore intended for the fixed assessment dataset rather than ongoing identity synchronisation.

## 15. Database Security

Database-related security controls include:

- Identity-managed password hashing.
- Parameterised queries through Entity Framework Core.
- Server-side request ownership filtering.
- Role-based access enforcement.
- Input validation.
- Foreign key and check constraints.
- Exclusion of local databases and private credential files from version control.
- A configuration safeguard restricting the bundled demonstration user file to Development.

The application database does not provide an independent per-user database authorisation boundary.

Access control is enforced by the application.

SQLite database files are not encrypted by the application. Production deployment would require appropriate storage encryption, access restrictions and information governance controls.

## 16. Database Verification

A separate SQLite database was created on 1 December 2026 to verify reproducible initialisation without modifying the existing development database.

The following checks passed:

| Verification | Result |
|---|---|
| Automatic migration application | Passed |
| Location seeding | Passed |
| User and role seeding | Passed |
| Repeat startup without duplicate records | Passed |
| Expected entity counts | Passed |
| Administrator and requester distribution | Passed |
| Password hash presence for all users | Passed |
| SQLite integrity check | Passed |
| Foreign key violation check | Passed |
| API health endpoint | HTTP 200 |

The SQLite integrity check returned:

```text
ok
```

The foreign key check returned no violations.

Backend integration tests additionally exercise persistence, validation, request ownership, administrative decisions and concurrency using isolated temporary databases.

## 17. SQLite Trade-offs

### Advantages

- No separate database server required.
- Simple local installation.
- Portable database files.
- Relational constraints and transaction support.
- Suitable for isolated integration tests.
- Reduced infrastructure requirements for assessment evaluation.

### Limitations

- Concurrent writes are more restricted than in client-server database systems.
- Less suitable for horizontally scaled application deployments.
- No application-configured database file encryption.
- Different database type and constraint behaviour compared with SQL Server.
- Production backup, recovery and availability requirements require further planning.

SQLite was selected for assessment portability rather than as a recommendation for every production clinical application.

## 18. Potential Migration to SQL Server

Entity Framework Core reduces coupling between application business logic and the database provider.

However, migration to SQL Server would require more than changing the connection string.

Required work would include:

1. Installing and configuring the SQL Server EF Core provider.
2. Configuring secure database connectivity.
3. Reviewing entity mappings and provider-specific constraints.
4. Creating SQL Server-compatible migrations.
5. Reviewing concurrency token behaviour.
6. Migrating existing data where required.
7. Running integration and concurrency tests against SQL Server.
8. Evaluating indexing and query performance.
9. Establishing backup, recovery and deployment procedures.

The existing application-managed GUID concurrency token could be retained or replaced with an appropriate SQL Server concurrency mechanism following further evaluation.

## 19. Future Database Improvements

Potential extensions include:

- Individual clinical room entities.
- Room availability and scheduling rules.
- Booking overlap detection.
- Request cancellation and amendment history.
- Append-only audit events.
- Durable notification outbox records.
- Database-backed notification retry processing.
- Historical snapshots of booking-related reference data.
- Production database monitoring and performance analysis.

These features are outside the current implemented assessment scope.

## 20. Summary

The ClinicSpace database uses a relational design with a normalised location hierarchy, established identity management, referential integrity and optimistic concurrency protection.

The design supports the required requester and administrator workflows while keeping local setup straightforward.

Database migrations, repeatable seeding and isolated integration testing contribute to reproducibility and maintainability.