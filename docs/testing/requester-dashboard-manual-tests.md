# Requester Dashboard Manual Test Report

## Test information

- Date: 27 November 2026
- Environment: Local development
- Browser: Google Chrome
- Feature: My Requests dashboard
- Test accounts: Two requesters with different booking histories

## Test results

| ID | Test scenario | Result |
|---|---|---|
| DASH-001 | Initial dashboard and database records | Pass |
| DASH-002 | Search by building name | Pass |
| DASH-003 | Case-insensitive search | Pass |
| DASH-004 | Search by request reference | Pass |
| DASH-005 | Filter accepted requests | Pass |
| DASH-006 | Filter rejected requests | Pass |
| DASH-007 | Filter submitted requests with no matching records | Pass |
| DASH-008 | Combined search and status filtering | Pass |
| DASH-009 | Clear filters | Pass |
| DASH-010 | Refresh booking data | Pass |
| DASH-011 | Empty dashboard and requester data isolation | Pass |
| DASH-012 | API failure handling and recovery | Backend outage handling verified; isolated booking endpoint recovery not fully confirmed. |

## Observations

- Dashboard summary counts matched persisted booking records.
- Search and status filters operate without additional API requests.
- Switching requester accounts did not expose another requester's bookings.
- A complete backend outage triggered the session verification error screen.
- Restarting the backend restored application access.
- Blocking only the booking endpoint through Chrome Developer Tools triggered the inline error message while preserving authentication and navigation.
- Both error-handling mechanisms provide a retry action.

## Implementation decisions

- Client-side filtering is appropriate for the small assessment dataset.
- Query keys include requester identity to provide additional cache isolation.
- Booking dates are displayed using the Europe/London time zone.
- Status indicators use text, icons and colour.

## Outstanding testing

- Automated regression tests.
- Comprehensive responsive layout testing.
- Accessibility testing.
- Request details navigation.
- Large dataset performance.