# Request Details — Manual Acceptance Tests

## Test information

- Date: 28 November 2026
- Environment: Local development
- Frontend: React and TypeScript
- Backend: ASP.NET Core
- Database: SQLite
- Browser: Google Chrome
- Test type: Manual acceptance testing

## Test results

| ID | Scenario | Expected result | Result |
|---|---|---|---|
| DET-001 | Open details from dashboard | Correct booking details page opens | Pass |
| DET-002 | View rejected booking | Booking information and rejection details displayed | Pass |
| DET-003 | View accepted booking | Booking information and acceptance details displayed | Pass |
| DET-004 | Back navigation | Returns to My Requests | Pass |
| DET-005 | Direct URL and hard refresh | Session persists and details reload | Pass |
| DET-006 | Invalid request references | Validation error without booking API call | Pass |
| DET-007 | Nonexistent request | Request not found message displayed | Pass |
| DET-008 | Access another requester's booking | Access prevented without exposing booking information | Pass |
| DET-009 | Administrator accesses requester route | Redirected to access denied page | Pass |
| DET-010 | API failure and recovery | Error displayed and retry restores booking details | Pass |

## Summary

- Total scenarios: 10
- Passed: 10
- Failed: 0
- Pass rate: 100%

## Security observations

- Request identifiers are validated before fetching booking details.
- Booking ownership is enforced by the backend.
- Nonexistent and unauthorised booking references produce
  the same user-facing error.
- Role-based routing prevents administrators from accessing
  requester-specific pages.
- Previously loaded booking details are hidden when the
  details query fails.

## Technical observations

- Booking details are fetched using TanStack Query.
- Query cache keys include the authenticated user's identifier.
- Shared presentation components separate data fetching
  from rendering.
- Booking timestamps are displayed in the Europe/London timezone.
- Loading, error and recovery states are supported.

## Outstanding testing

- Automated component and integration tests.
- Submitted booking details through the frontend.
- Accessibility and responsive layout testing.
- Session expiry while viewing booking details.

## Evidence

Results are based on manual browser testing and tester
confirmation. Individual network responses were not
independently recorded for every scenario.