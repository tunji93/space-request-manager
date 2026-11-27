# Authentication Manual Test Report

## Test information

- Date: 27 November 2026
- Application: MPFT Clinic Space
- Environment: Local development
- Browser: Google Chrome
- Frontend: React and TypeScript
- Backend: ASP.NET Core
- Database: SQLite
- Authentication: ASP.NET Core Identity with cookie-based authentication

## Test results

| ID | Test scenario | Result |
|---|---|---|
| AUTH-001 | Anonymous user redirected to login | Pass |
| AUTH-002 | Empty login form validation | Pass |
| AUTH-003 | Invalid email format validation | Pass |
| AUTH-004 | Incorrect credentials rejected | Pass |
| AUTH-005 | Password visibility toggle | Pass |
| AUTH-006 | Successful requester authentication | Pass |
| AUTH-007 | Requester identity displayed correctly | Pass |
| AUTH-008 | Requester navigation displayed correctly | Pass |
| AUTH-009 | Authentication persists after browser refresh | Pass |
| AUTH-010 | Requester denied access to administrator pages | Pass |
| AUTH-011 | Requester sign-out | Pass |
| AUTH-012 | Protected routes inaccessible after sign-out | Pass |
| AUTH-013 | Successful administrator authentication | Pass |
| AUTH-014 | Administrator navigation displayed correctly | Pass |
| AUTH-015 | Administrator denied access to requester pages | Pass |
| AUTH-016 | Authenticated user redirected away from login | Pass |
| AUTH-017 | Unknown route displays page not found | Pass |
| AUTH-018 | Administrator sign-out and unauthenticated API rejection | Pass |

## Summary

- Total test scenarios: 18
- Passed: 18
- Failed: 0

## Observations

- Client-side validation prevents invalid login submissions.
- Invalid credentials produce a generic authentication error.
- CSRF token retrieval and authenticated requests operate successfully.
- Authentication state is restored following a browser refresh.
- Role-based navigation and protected routes behave as expected.
- Unauthenticated API requests return HTTP 401.
- Browser screenshots and manual tester confirmations were used to verify results.

## Outstanding testing

- Session expiration.
- Authentication changes across multiple browser tabs.
- Account lockout and recovery.
- Backend availability and network failure scenarios.
- Automated authentication regression tests.
- Comprehensive accessibility testing.

## Conclusion

All planned manual authentication scenarios passed in the local development environment. Authentication and role-based routing are ready for integration with the requester and administrator booking workflows. These results do not constitute comprehensive security or production-readiness certification.