# ClinicSpace — API Design

## 1. Overview

ClinicSpace exposes a RESTful HTTP API implemented using ASP.NET Core Web API.

The API supports authentication, hierarchical location retrieval, clinical space request creation, requester-specific retrieval and administrative decision processing.

The API design prioritises:

- Clear resource-oriented endpoints.
- Explicit request and response contracts.
- Server-side validation.
- Authentication and role-based authorisation.
- Request ownership enforcement.
- Appropriate HTTP status codes.
- Consistent error handling.
- Separation of persistence entities from API contracts.

## 2. Base URL and Conventions

The backend runs locally at:

```text
http://localhost:5000
```

All application endpoints use the `/api` prefix.

During local development, the React frontend accesses the API through the Vite development server's proxy.

The browser-facing application is available at:

```text
http://localhost:5173
```

### API conventions

| Convention | Implementation |
|---|---|
| Data format | JSON |
| JSON property naming | camelCase |
| Authentication | ASP.NET Core Identity cookies |
| CSRF protection | X-CSRF-TOKEN request header |
| Resource identifiers | Integer identifiers for requests and locations |
| User identifiers | String identifiers |
| Timestamp format | ISO 8601 |
| Timestamp storage | UTC |
| Request status | String representation in API responses |
| Error format | Problem Details where applicable |

The examples in this document illustrate API contracts. Placeholder identities, booking values and timestamps are not additional application seed data.

## 3. Endpoint Summary

| Method | Endpoint | Required access | Success |
|---|---|---|---|
| GET | `/api/health` | Public | 200 |
| GET | `/api/auth/csrf` | Public | 200 |
| POST | `/api/auth/login` | Public, CSRF protected | 200 |
| POST | `/api/auth/logout` | Authenticated | 204 |
| GET | `/api/auth/me` | Authenticated | 200 |
| GET | `/api/locations/regions` | Requester or Admin | 200 |
| GET | `/api/locations/regions/{regionId}/sites` | Requester or Admin | 200 |
| GET | `/api/locations/sites/{siteId}/buildings` | Requester or Admin | 200 |
| POST | `/api/requests` | Requester | 201 |
| GET | `/api/requests/me` | Requester | 200 |
| GET | `/api/requests/{id}` | Requester, owner only | 200 |
| GET | `/api/admin/requests` | Admin | 200 |
| GET | `/api/admin/requests/{id}` | Admin | 200 |
| PATCH | `/api/admin/requests/{id}/decision` | Admin | 200 |

All state-changing controller endpoints require a valid anti-forgery token.

## 4. Health Endpoint

### GET /api/health

Returns a simple response indicating that the API is running and responding to HTTP requests.

Authentication is not required.

**Success response: HTTP 200 OK**

```json
{
  "status": "healthy",
  "service": "ClinicSpace.Api"
}
```

This endpoint is a basic application responsiveness check. It does not independently verify database connectivity, email service availability or other infrastructure dependencies.

## 5. Authentication API

Authentication is managed by ASP.NET Core Identity.

The API uses HTTP-only authentication cookies rather than returning authentication tokens for storage in browser local storage.

### 5.1 GET /api/auth/csrf

Obtains an anti-forgery request token and establishes the corresponding anti-forgery cookie.

Authentication is not required.

**Response model:** CsrfTokenDto

**Success response: HTTP 200 OK**

```json
{
  "token": "<anti-forgery-request-token>"
}
```

The client includes this token in the following header when making state-changing requests:

```http
X-CSRF-TOKEN: <anti-forgery-request-token>
```

The corresponding anti-forgery cookie must also accompany the request.

### 5.2 POST /api/auth/login

Authenticates a user using their email address and password.

A valid anti-forgery token is required even though the endpoint permits anonymous access.

**Request model:** LoginRequestDto

```json
{
  "email": "<email-from-demonstration-user-file>",
  "password": "<password-from-demonstration-user-file>"
}
```

#### Validation

| Field | Type | Requirements |
|---|---|---|
| email | String | Required, valid email format, maximum 256 characters |
| password | String | Required, maximum 256 characters |

#### Success response: HTTP 200 OK

**Response model:** AuthUserDto

```json
{
  "id": "<user-id>",
  "fullName": "<user-full-name>",
  "email": "<user-email>",
  "roles": [
    "Requester"
  ]
}
```

The response also establishes an authentication cookie.

The supported application roles are Requester and Admin.

#### Error responses

| Status | Meaning |
|---|---|
| 400 | Invalid request data or anti-forgery validation failure |
| 401 | Authentication unsuccessful |

Authentication failures use a generic error message rather than explicitly revealing whether an account exists.

After successful authentication, the client obtains a new anti-forgery token associated with the authenticated identity.

### 5.3 GET /api/auth/me

Returns information about the currently authenticated user.

**Response model:** AuthUserDto

**Success response:** HTTP 200 OK.

The response uses the same user contract as successful login.

An unauthenticated request returns HTTP 401 Unauthorized.

This endpoint supports authentication state restoration when the frontend is refreshed.

### 5.4 POST /api/auth/logout

Terminates the authenticated session.

Authentication and a valid anti-forgery token are required.

No request body is required.

**Success response:** HTTP 204 No Content.

The frontend clears authentication-related state and cached anti-forgery information after logout.

## 6. Location API

Location endpoints expose the region, site and building hierarchy from the supplied assessment dataset.

Access is restricted to authenticated users with either the Requester or Admin role.

All three endpoints return collections of LocationOptionDto objects.

### LocationOptionDto

| Property | Type | Description |
|---|---|---|
| id | Integer | Location identifier |
| name | String | Location display name |

### 6.1 GET /api/locations/regions

Returns available regions.

**Success response: HTTP 200 OK**

Illustrative response excerpt:

```json
[
  {
    "id": 1,
    "name": "Staffordshire"
  }
]
```

The complete response contains the available regions.

### 6.2 GET /api/locations/regions/{regionId}/sites

Returns sites belonging to the specified region.

**Path parameter:** regionId, integer.

**Success response: HTTP 200 OK**

Illustrative response excerpt:

```json
[
  {
    "id": 2,
    "name": "Cannock"
  },
  {
    "id": 1,
    "name": "Stafford"
  }
]
```

If the specified region does not exist, the API returns HTTP 404 Not Found.

### 6.3 GET /api/locations/sites/{siteId}/buildings

Returns buildings belonging to the specified site.

**Path parameter:** siteId, integer.

**Success response: HTTP 200 OK**

Illustrative response for site 1:

```json
[
  {
    "id": 1,
    "name": "Alder"
  },
  {
    "id": 2,
    "name": "Birch"
  }
]
```

If the specified site does not exist, the API returns HTTP 404 Not Found.

### Location selection behaviour

The frontend retrieves sites after a region is selected and buildings after a site is selected.

Changing a parent selection resets dependent selections.

The backend independently validates the complete region, site and building relationship when a booking request is submitted.

## 7. Requester API

Requester endpoints require authentication and the Requester role.

The authenticated user's identifier is obtained from server-side identity claims.

Requester identity is not accepted as an arbitrary client-provided request field.

### 7.1 POST /api/requests

Creates a clinical space request.

**Request model:** CreateSpaceRequestDto

```json
{
  "costCode": "CC-EXAMPLE",
  "budgetHolderName": "Example Budget Holder",
  "budgetHolderEmail": "budget@example.test",
  "regionId": 1,
  "siteId": 1,
  "buildingId": 1,
  "startDateTime": "2027-01-15T09:00:00+00:00",
  "endDateTime": "2027-01-15T12:00:00+00:00",
  "requiresSink": true,
  "requiresClinicalCouch": false,
  "additionalRequirements": "Additional equipment if available.",
  "termsAccepted": true
}
```

The booking timestamps must be adjusted to future dates when executing this example.

#### Request validation

| Field | Type | Requirements |
|---|---|---|
| costCode | String | Required, maximum 50 characters |
| budgetHolderName | String | Required, maximum 150 characters |
| budgetHolderEmail | String | Required, valid email, maximum 256 characters |
| regionId | Integer | Positive 32-bit integer |
| siteId | Integer | Positive 32-bit integer |
| buildingId | Integer | Positive 32-bit integer |
| startDateTime | Timestamp | Required, future date and time |
| endDateTime | Timestamp | Required, later than startDateTime |
| requiresSink | Boolean | Explicit true or false required |
| requiresClinicalCouch | Boolean | Explicit true or false required |
| additionalRequirements | String or null | Optional, maximum 2,000 characters |
| termsAccepted | Boolean | Required, must be true |

Nullable Boolean properties in the input DTO distinguish an omitted answer from an explicit false answer.

This is particularly important for clinical equipment requirements, where both true and false are valid responses.

Terms acceptance is different: it must explicitly be true.

#### Server-side behaviour

The application:

1. Obtains the requester identifier from authenticated claims.
2. Validates the submitted request model.
3. Validates booking dates and business rules.
4. Verifies the location hierarchy.
5. Assigns the Submitted status.
6. Records creation, update and terms acceptance timestamps.
7. Persists the request.
8. Returns the created request details.

The requester cannot directly assign the request status or administrative processing information through this endpoint.

#### Success response

**HTTP 201 Created**

**Response model:** SpaceRequestDetailsDto

The response includes a Location header identifying the newly created resource.

#### Error responses

| Status | Meaning |
|---|---|
| 400 | Invalid request data, business validation or anti-forgery failure |
| 401 | Authentication required |
| 403 | Requester role required |
| 500 | Unexpected application failure |

### 7.2 GET /api/requests/me

Returns requests belonging to the authenticated requester.

**Success response:** HTTP 200 OK.

**Response model:** Collection of SpaceRequestSummaryDto.

Illustrative response:

```json
[
  {
    "id": 1,
    "regionName": "Staffordshire",
    "siteName": "Stafford",
    "buildingName": "Alder",
    "startDateTime": "2027-01-15T09:00:00+00:00",
    "endDateTime": "2027-01-15T12:00:00+00:00",
    "status": "Submitted",
    "createdAt": "2026-12-01T10:00:00+00:00"
  }
]
```

Requests are retrieved in descending creation order, with the identifier used as a secondary ordering field.

If the requester has no bookings, the endpoint returns an empty JSON array.

The API does not accept a requester identifier as a query parameter.

Ownership is enforced through server-side database filtering.

### 7.3 GET /api/requests/{id}

Returns complete details of a request owned by the authenticated requester.

**Path parameter:** id, integer.

**Success response:** HTTP 200 OK.

**Response model:** SpaceRequestDetailsDto.

If the request does not exist or belongs to another requester, the API returns HTTP 404 Not Found.

Returning the same response for both conditions avoids explicitly revealing the existence of another user's booking.

## 8. Request Response Contracts

### 8.1 SpaceRequestSummaryDto

Used by the requester dashboard.

| Property | Type |
|---|---|
| id | Integer |
| regionName | String |
| siteName | String |
| buildingName | String |
| startDateTime | Timestamp |
| endDateTime | Timestamp |
| status | String |
| createdAt | Timestamp |

The summary contract contains the information required for displaying booking history without returning the complete request details.

### 8.2 SpaceRequestDetailsDto

Used by request creation, requester details and administrator details endpoints.

Illustrative response:

```json
{
  "id": 1,
  "requesterName": "<requester-full-name>",
  "requesterEmail": "<requester-email>",
  "costCode": "CC-EXAMPLE",
  "budgetHolderName": "Example Budget Holder",
  "budgetHolderEmail": "budget@example.test",
  "regionId": 1,
  "regionName": "Staffordshire",
  "siteId": 1,
  "siteName": "Stafford",
  "buildingId": 1,
  "buildingName": "Alder",
  "startDateTime": "2027-01-15T09:00:00+00:00",
  "endDateTime": "2027-01-15T12:00:00+00:00",
  "requiresSink": true,
  "requiresClinicalCouch": false,
  "additionalRequirements": "Additional equipment if available.",
  "status": "Submitted",
  "termsAcceptedAt": "2026-12-01T10:00:00+00:00",
  "createdAt": "2026-12-01T10:00:00+00:00",
  "updatedAt": "2026-12-01T10:00:00+00:00",
  "processedAt": null,
  "processedByName": null
}
```

The processedAt and processedByName properties are nullable because newly submitted requests have not yet received an administrative decision.

The additionalRequirements property is also nullable.

Supported status values are:

- Submitted.
- Accepted.
- Rejected.

## 9. Administrator API

All administrator endpoints require authentication and the Admin role.

Administrator authorisation is enforced independently of frontend route protection.

### 9.1 GET /api/admin/requests

Returns requests across all requesters.

**Success response:** HTTP 200 OK.

**Response model:** Collection of AdminRequestSummaryDto.

Illustrative response:

```json
[
  {
    "id": 1,
    "requesterName": "<requester-full-name>",
    "requesterEmail": "<requester-email>",
    "costCode": "CC-EXAMPLE",
    "regionName": "Staffordshire",
    "siteName": "Stafford",
    "buildingName": "Alder",
    "startDateTime": "2027-01-15T09:00:00+00:00",
    "endDateTime": "2027-01-15T12:00:00+00:00",
    "status": "Submitted",
    "createdAt": "2026-12-01T10:00:00+00:00",
    "processedAt": null,
    "processedByName": null
  }
]
```

The administrator summary contains additional requester, cost code and processing information compared with the requester summary.

The endpoint returns all request statuses, not only submitted requests.

Dashboard search and filtering are performed on the frontend.

Server-side pagination is not implemented within the assessment scope.

### 9.2 GET /api/admin/requests/{id}

Returns complete details of the specified request.

**Path parameter:** id, integer.

**Success response:** HTTP 200 OK.

**Response model:** SpaceRequestDetailsDto.

Unlike the requester details endpoint, administrators can retrieve requests belonging to any requester.

A nonexistent request returns HTTP 404 Not Found.

### 9.3 PATCH /api/admin/requests/{id}/decision

Processes an administrative decision for a submitted request.

**Path parameter:** id, integer.

**Request model:** RequestDecisionDto.

Example acceptance:

```json
{
  "decision": "Accepted"
}
```

Example rejection:

```json
{
  "decision": "Rejected"
}
```

#### Validation

The decision property is required and must match one of the following case-sensitive values:

- Accepted.
- Rejected.

Submitted is not a valid administrative decision.

The target request must currently have Submitted status.

#### Server-side behaviour

The application:

1. Obtains the administrator identifier from authenticated claims.
2. Retrieves the target request.
3. Validates the decision and current request status.
4. Updates the request status.
5. Records the administrator and processing timestamp.
6. Updates the request's concurrency token.
7. Persists the decision using optimistic concurrency control.
8. Attempts to generate a simulated email notification.
9. Returns the decision and notification outcome.

#### Success response: HTTP 200 OK

**Response model:** RequestDecisionResponseDto.

```json
{
  "id": 1,
  "status": "Accepted",
  "processedByName": "<administrator-full-name>",
  "processedAt": "2026-12-01T11:00:00+00:00",
  "updatedAt": "2026-12-01T11:00:00+00:00",
  "notificationGenerated": true
}
```

The notificationGenerated property indicates whether the simulated email notification was successfully generated.

It does not indicate actual email delivery.

If notification generation fails after the decision is saved, the endpoint can still return HTTP 200 with notificationGenerated set to false.

The persisted administrative decision is not reversed.

#### Error responses

| Status | Meaning |
|---|---|
| 400 | Invalid decision, request data or anti-forgery token |
| 401 | Authentication required |
| 403 | Administrator role required |
| 404 | Request does not exist |
| 409 | Request already processed or conflicting concurrent update |
| 500 | Unexpected application failure |

A conflict response requires the frontend to refresh the current request state before allowing another decision attempt.

## 10. Authentication and CSRF Request Flow

The following sequence illustrates the expected authentication and anti-forgery workflow.

```mermaid
sequenceDiagram
    participant Client
    participant API

    Client->>API: GET /api/auth/csrf
    API-->>Client: Token and anti-forgery cookie

    Client->>API: POST /api/auth/login with token
    API-->>Client: User details and authentication cookie

    Client->>API: GET /api/auth/csrf
    API-->>Client: Refreshed request token

    Client->>API: GET /api/auth/me
    API-->>Client: Current authenticated user

    Client->>API: Authorised state-changing request with token
    API-->>Client: Operation result

    Client->>API: POST /api/auth/logout with token
    API-->>Client: HTTP 204
```

The client must retain cookies across requests.

Anti-forgery tokens must correspond to the current authenticated identity and associated anti-forgery cookie.

The shared frontend API client manages this process.

## 11. Error Handling

The API uses HTTP status codes to distinguish successful operations, invalid requests, authentication failures, authorisation failures, missing resources and conflicting updates.

| Status | Meaning |
|---|---|
| 200 OK | Successful retrieval, login or administrative decision |
| 201 Created | Successful request creation |
| 204 No Content | Successful logout |
| 400 Bad Request | Invalid input or anti-forgery validation failure |
| 401 Unauthorized | Authentication required or unsuccessful |
| 403 Forbidden | Authenticated user lacks the required permissions |
| 404 Not Found | Resource does not exist or is not accessible |
| 409 Conflict | Conflicting request state or concurrent update |
| 500 Internal Server Error | Unexpected application failure |

### 11.1 Validation errors

ASP.NET Core model validation and application business validation use validation problem responses.

Illustrative response:

```json
{
  "title": "One or more validation errors occurred.",
  "status": 400,
  "errors": {
    "CostCode": [
      "Cost code is required."
    ]
  }
}
```

Additional framework-generated properties may be present.

Validation error keys may use server-side property naming. The frontend maps recognised field errors to the corresponding form fields.

### 11.2 Resource not found

Illustrative response:

```json
{
  "title": "Request not found",
  "status": 404,
  "detail": "The specified request could not be found."
}
```

### 11.3 Conflict errors

Administrative conflicts return Problem Details with:

- HTTP status 409.
- Title: Request conflict.
- A detail message describing the conflict.

The frontend refreshes the request state to avoid processing outdated information.

### 11.4 Unexpected errors

Centralised exception handling is configured using ASP.NET Core Problem Details support.

Unexpected internal exception details are not intended to be exposed to clients.

Not every error response is guaranteed to contain a JSON body. Authentication, authorisation and anti-forgery failures may be returned without the same structured validation payload.

The frontend API client handles both structured errors and responses without usable error details.

## 12. API Security

### Authentication

ASP.NET Core Identity manages authentication, password hashing and account lockout.

Authentication cookies are HTTP-only.

Secure cookie policies are applied outside the Development environment.

### Authorisation

Controller-level role requirements restrict access to requester and administrator operations.

### Resource ownership

Requester-specific database queries include the authenticated requester's identifier.

This prevents unauthorised access through manipulated resource identifiers.

### CSRF protection

Global anti-forgery validation protects unsafe HTTP methods.

The frontend sends the anti-forgery request token through the X-CSRF-TOKEN header.

### Response caching

Authentication, requester and administrator controllers disable storage of sensitive responses through response caching attributes.

### Data exposure

API DTOs define the information returned to clients.

Internal entity properties such as password hashes, security stamps and concurrency tokens are not included in application response contracts.

## 13. DTO Organisation

DTOs are stored under:

```text
src/ClinicSpace.Api/DTOs/
```

| Directory | DTO |
|---|---|
| Auth | LoginRequestDto |
| Auth | AuthUserDto |
| Auth | CsrfTokenDto |
| Locations | LocationOptionDto |
| Requests | CreateSpaceRequestDto |
| Requests | SpaceRequestSummaryDto |
| Requests | SpaceRequestDetailsDto |
| Admin | AdminRequestSummaryDto |
| Admin | RequestDecisionDto |
| Admin | RequestDecisionResponseDto |

DTOs separate API contracts from database entities.

This provides explicit control over accepted input and exposed output while allowing persistence models to evolve independently.

## 14. API Testing and Verification

Backend integration tests exercise the API through HTTP requests using isolated temporary SQLite databases.

Coverage includes:

- Authentication and session behaviour.
- Account lockout.
- Anti-forgery validation.
- Role-based authorisation.
- Location retrieval.
- Request creation and validation.
- Request ownership.
- Administrator retrieval and decisions.
- Optimistic concurrency.
- Notification success and failure.
- Sensitive response caching.
- Unexpected exception handling.

Run backend tests using:

```bash
dotnet test ClinicSpace.sln --configuration Release
```

The verified local regression run on 1 December 2026 recorded:

- 19 passing backend unit tests.
- 173 passing backend integration tests.
- Zero backend test failures.

### OpenAPI

ASP.NET Core OpenAPI support is enabled in the Development environment.

With the backend running, the generated API description is available at:

```text
http://localhost:5000/openapi/v1.json
```

The application does not require a separate Swagger UI installation.

## 15. API Design Trade-offs

### Separate requester and administrator endpoints

Separate route groups make role requirements and resource access rules explicit.

Some retrieval behaviour is shared through application services and response mapping.

### DTO-based contracts

Dedicated DTOs reduce unintended data exposure and separate transport concerns from persistence.

The trade-off is additional mapping code and contract maintenance.

### Cookie-based authentication

Cookie authentication integrates with ASP.NET Core Identity and avoids browser local-storage authentication tokens.

It requires appropriate anti-forgery protection.

### Optimistic concurrency

Server-side concurrency protection prevents conflicting administrator decisions.

The concurrency token is internal to the persistence model and is not exposed as an API field or ETag.

### Synchronous notification attempt

The application attempts notification generation after saving an administrative decision.

This provides immediate notification feedback but does not guarantee durable delivery or automatic retries.

## 16. Known Limitations and Future Improvements

Potential API improvements for production use include:

- Server-side pagination, filtering and sorting.
- Explicit API versioning.
- Rate limiting.
- Organisational identity integration.
- Idempotency protection for request creation.
- Durable asynchronous notification processing.
- More comprehensive operational health checks.
- Structured operational monitoring.
- Production API security and performance testing.

These improvements are outside the implemented assessment scope.

## 17. Related Documentation

- [Project README](../README.md)
- [Software architecture](architecture.md)
- [Database design](database-design.md)
- [Security review](security/security-review.md)
- [Manual testing documentation](testing/)

## 18. Summary

The ClinicSpace API provides 14 application endpoints supporting the required authentication, requester and administrator workflows.

The API uses explicit DTO contracts, role-based authorisation, resource ownership checks, server-side validation and optimistic concurrency protection.

The implementation is designed to be maintainable, testable and appropriate to the practical assessment scope.