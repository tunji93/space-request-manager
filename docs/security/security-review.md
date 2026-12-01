# ClinicSpace — Security Review

**Review date:** 30 November 2026
**Project:** MPFT Clinic Space Booking Application
**Scope:** Practical assessment implementation

## 1. Purpose and scope

This document records the security controls, dependency checks, findings and verification activities undertaken during the development of ClinicSpace.

The review focused on:

- Authentication and session management.
- Role-based access control.
- Requester data ownership.
- Cross-site request forgery (CSRF) protection.
- Input validation and database integrity.
- Sensitive information disclosure.
- Dependency vulnerabilities.
- Secrets and configuration management.
- Administrator decision processing.

This is an application-level security review proportionate to the practical assessment. It is not a formal penetration test, compliance certification or production security assessment.

## 2. Dependency security

The frontend and backend dependencies were reviewed using their respective package management tools.

| Check | Result |
|---|---|
| npm audit | No known vulnerabilities reported |
| npm audit --omit=dev | No known vulnerabilities reported |
| .NET direct and transitive dependency vulnerability audit | No known vulnerabilities reported |
| .NET deprecated dependency audit | Legacy xUnit v2 dependencies identified |

The following commands were used from the repository root:

```bash
npm --prefix src/ClinicSpace.Web audit
npm --prefix src/ClinicSpace.Web audit --omit=dev

dotnet list ClinicSpace.sln package --vulnerable --include-transitive

dotnet list ClinicSpace.sln package --deprecated --include-transitive
```

These results reflect the vulnerability information available at the time of the review and do not guarantee the absence of undiscovered vulnerabilities.

The existing xUnit v2 testing framework was retained to avoid introducing unnecessary migration risk during the assessment. Migration to xUnit v3 is recommended as future maintenance work.

## 3. Implemented security controls

### 3.1 Authentication

Authentication is implemented using ASP.NET Core Identity.

Passwords are managed and verified through the framework's password hashing and authentication mechanisms rather than a custom implementation.

The configured password policy requires:

- A minimum of eight characters.
- An uppercase character.
- A lowercase character.
- A numeric character.
- A non-alphanumeric character.

Account lockout is configured for five consecutive failed authentication attempts, with a lockout duration of 15 minutes.

Authentication failures return generic responses to avoid directly disclosing whether an account exists or is locked.

### 3.2 Session management

Authentication uses server-issued cookies with the following controls:

- HttpOnly cookies.
- SameSite=Lax authentication cookies.
- Secure cookies outside the Development environment.
- Non-persistent sign-in sessions.
- Eight-hour authentication ticket expiry with sliding expiration.
- Server-side sign-out.
- HTTP 401 and 403 responses instead of authentication redirects for API requests.

Sliding expiration is not an absolute maximum session lifetime.

The Development environment permits local HTTP to simplify application setup. Production deployment would require HTTPS throughout.

### 3.3 Role-based access control

The application supports two roles:

- Requester.
- Admin.

Role restrictions are enforced by the backend using ASP.NET Core authorisation attributes.

| API area | Required access |
|---|---|
| Authentication login and CSRF token | Anonymous access permitted |
| Current user and logout | Authenticated user |
| Location APIs | Requester or Admin |
| Requester booking APIs | Requester |
| Administrator booking APIs | Admin |
| Health endpoint | Public |

Frontend route protection provides appropriate navigation and user experience but is not relied upon as the primary security boundary.

### 3.4 Requester data ownership

Requester identity is obtained from the authenticated principal.

Booking ownership is assigned server-side rather than accepted from the submitted request payload.

Requester booking lists are filtered by the authenticated user's identifier.

Individual booking retrieval requires both the booking identifier and the authenticated requester's identifier to match.

Requests for another user's booking return HTTP 404, consistent with requests for nonexistent bookings. This reduces direct disclosure of booking existence.

Administrators have separately authorised access to bookings for review and decision processing.

### 3.5 CSRF protection

ASP.NET Core antiforgery protection is applied globally to unsafe controller requests.

The frontend obtains an antiforgery token from the API and supplies it through the `X-CSRF-TOKEN` request header.

The antiforgery cookie uses:

- HttpOnly.
- SameSite=Strict.
- Secure cookie enforcement outside Development.

Tokens are refreshed following authentication state changes.

Integration tests verify rejection of missing, invalid, cross-session and outdated anonymous antiforgery tokens.

### 3.6 Input validation

Validation is implemented at both frontend and backend levels.

Backend validation remains authoritative and includes:

- Required fields and maximum field lengths.
- Email address validation.
- Valid location identifiers.
- Consistent region, site and building relationships.
- Future booking start times.
- End times after start times.
- Required clinical equipment selections.
- Mandatory acceptance of terms and conditions.
- Permitted administrator decision values.

Entity Framework Core is used for database access, reducing the risk of SQL injection through parameterised queries.

Database constraints provide additional integrity protection, including foreign keys, uniqueness constraints and booking status constraints.

### 3.7 Sensitive response caching

Authentication, requester booking and administrator booking controllers apply response caching restrictions.

Sensitive responses include cache-control directives preventing storage and requiring revalidation, together with the legacy Pragma no-cache header.

Seven integration tests verify the relevant response headers across authentication and booking endpoints.

### 3.8 Exception handling

Global exception-handling middleware and ASP.NET Core ProblemDetails services provide standardised responses for unexpected request-processing failures.

Unexpected exceptions return generic HTTP 500 responses without exposing internal exception messages, stack traces or implementation details.

Three fault-injection integration tests verify this behaviour across the location endpoints.

Detailed diagnostic information remains available through server-side logging.

The tests verify request-processing failures in the integration testing environment, not application startup failures or every possible production failure scenario.

### 3.9 Administrator decision integrity

Administrator decisions are restricted to authorised users.

Only submitted bookings can be accepted or rejected.

Optimistic concurrency protection prevents competing administrator decisions from silently overwriting one another.

Conflicting decisions return HTTP 409.

Processing timestamps and administrator identifiers are recorded to support accountability.

Notification failures are handled separately from persisted booking decisions. A failed notification does not reverse a successfully recorded decision.

The simulated notification mechanism is not a production email delivery system.

### 3.10 Secrets and configuration management

The repository excludes sensitive local files through Git ignore rules, including:

- Privately generated user credential files.
- Original assessment workbook stored in the private-data directory.
- Local database files.
- Local environment configuration.
- Generated email notification files.

The bundled demonstration user file is an intentional exception to the exclusion of credential files. It contains disposable assessment credentials and is included to simplify reproducible local installation.

The application includes a configuration safeguard that rejects selection of the bundled demonstration user file outside Development.

This safeguard is not a comprehensive production security boundary. It does not remove previously seeded accounts or detect copies of the demonstration file stored at alternative paths.

Demonstration accounts and passwords must not be reused in production.

The reviewed database connection configuration does not contain embedded database credentials.

Preliminary checks of tracked files and Git history did not identify credentials matching the selected secret patterns. The disposable demonstration user file was subsequently added intentionally to support reproducible assessment setup.

These checks were limited in scope and do not constitute a comprehensive secret-scanning exercise.

Synthetic credentials used by automated tests are separate from supplied assessment user credentials.

## 4. Security findings and remediation

| ID | Finding | Classification | Resolution |
|---|---|---|---|
| SEC-001 | Unused scaffold endpoints | Informational | Removed unused weather forecast endpoints |
| SEC-002 | Location endpoints permitted any authenticated role | Low | Restricted access to Requester and Admin roles |
| SEC-003 | Requester booking responses lacked explicit no-store directives | Low | Added response caching restrictions and integration tests |
| SEC-004 | No explicit global exception-handling configuration | Low | Added exception middleware, ProblemDetails and fault-injection tests |
| SEC-005 | Backend launch profile conflicted with frontend development port | Informational | Changed backend HTTP port to 5000 |
| SEC-006 | Legacy xUnit v2 dependencies | Technical debt | Retained for assessment stability; migration recommended |
| SEC-007 | Redundant private mapping methods in SpaceRequestService | Maintainability | Recorded for future cleanup |

The classifications are qualitative assessments within the scope of this project, not formal CVSS ratings.

## 5. Automated verification

The following automated test results were recorded during development and regression testing:

| Test category | Passed | Failed |
|---|---:|---:|
| Backend unit tests | 19 | 0 |
| Backend integration tests | 173 | 0 |
| Frontend tests | 339 | 0 |
| **Total** | **531** | **0** |

The backend regression suite was rerun following the exception-handling changes. The frontend results are retained from the preceding successful frontend regression run because the subsequent security changes did not modify frontend code.

The automated tests include functional and security-related coverage. The total does not represent 531 dedicated security tests.

Security-related scenarios include:

- Valid and invalid authentication.
- Account lockout and rejection of correct credentials during lockout.
- Prevention of authenticated session creation following failed login.
- Anonymous and unauthorised endpoint access.
- Requester and administrator role restrictions.
- Requester booking ownership isolation.
- Invalid and cross-session CSRF tokens.
- Invalid booking data and location relationships.
- Administrator decision restrictions.
- Concurrent administrator decisions.
- Sensitive response caching restrictions.
- Sanitised unexpected exception responses.

Backend tests use isolated SQLite databases and synthetic test accounts.

Manual verification records are maintained separately in the `docs/testing/` directory.

## 6. Known limitations and accepted trade-offs

The application is designed for a locally reproducible practical assessment rather than immediate production deployment.

The following limitations remain:

- Local HTTP is permitted during development.
- Authentication timing differences may potentially disclose account existence.
- Additional endpoint-level authentication rate limiting has not been implemented.
- Account recovery following lockout expiry has not been explicitly tested.
- Sliding session expiration does not impose an absolute session lifetime.
- SQLite is used for assessment portability rather than production-scale database deployment.
- Email notifications are simulated using local files without durable delivery retries.
- Dependency and secrets checks are point-in-time and limited in scope.
- Formal penetration testing and production infrastructure security testing have not been undertaken.

These trade-offs were retained to maintain a proportionate implementation and minimise unnecessary assessment setup complexity.

## 7. Recommendations for production deployment

Before deploying ClinicSpace in a live NHS environment, the following improvements should be considered:

1. Integrate Microsoft Entra ID and organisational identity policies, including multifactor authentication.
2. Enforce HTTPS and appropriate transport security headers throughout the deployment.
3. Introduce authentication rate limiting and additional protection against account enumeration.
4. Establish appropriate absolute session lifetime and session revocation policies.
5. Configure persistent and protected ASP.NET Core Data Protection keys.
6. Use an organisation-approved production database with appropriate access controls, backups and recovery procedures.
7. Implement durable notification delivery, retry handling and monitoring.
8. Introduce centralised security logging, alerting and operational monitoring.
9. Automate dependency vulnerability and secret scanning.
10. Undertake formal security testing, accessibility assessment and applicable NHS information governance reviews.

## 8. Conclusion

The ClinicSpace implementation incorporates layered security controls covering authentication, authorisation, requester ownership, CSRF protection, input validation, response caching and exception handling.

The identified actionable findings within the assessment scope have been addressed, and the latest recorded automated test results contain no failures.

Remaining limitations and production hardening recommendations are documented to support transparent technical evaluation and future development.

The application should not be considered production-certified or ready for live NHS deployment solely on the basis of this review.

## Follow-up Dependency Security Review — 1 December 2026

During fresh installation verification, npm reported a critical
command injection vulnerability affecting `cross-spawn` on Windows
(GHSA-ghv9-86vm-4v8m).

The affected package was a transitive development dependency
introduced by ESLint. The production dependency audit reported
no vulnerabilities.

### Remediation

- Updated `cross-spawn` from 7.0.6 to 7.1.2.
- Retained the existing ESLint version.
- Applied the compatible update using `npm audit fix` without
  forcing breaking dependency changes.
- Reviewed the dependency lockfile to confirm that the update
  was limited to the affected package.

### Validation

- Full npm security audit: zero reported vulnerabilities.
- Production dependency audit: zero reported vulnerabilities.
- Frontend automated tests: 339 of 339 passed.
- ESLint: passed.
- Production build: passed.
- No application source code changes were required.

The remediation was validated on macOS. Windows-specific
behaviour was not independently tested.