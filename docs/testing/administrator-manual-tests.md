
# Administrator Frontend Manual Test Report

## 1. Overview

- Application: MPFT Clinic Space
- Test completion date: 30 November 2026
- Test type: Manual functional, integration and regression testing
- Environment: Local development
- Result: Passed

## 2. Test Environment

- Frontend: React, TypeScript and Vite
- Backend: ASP.NET Core Web API
- Database: SQLite with Entity Framework Core
- Authentication: ASP.NET Core Identity
- Browser: Google Chrome
- API verification: Chrome DevTools and curl
- Database verification: SQLite command-line tools
- Notifications: File-based simulated email service

## 3. Administrator Dashboard and Review Page

| Test | Expected behaviour | Result |
|---|---|---|
| Dashboard | Display booking requests and status summaries | Pass |
| Search | Filter requests using supported search fields | Pass |
| Status filtering | Display requests matching the selected status | Pass |
| Submitted request | Display booking details and decision controls | Pass |
| Accepted request | Display details and administrative decision | Pass |
| Rejected request | Display details and administrative decision | Pass |
| Navigation | Navigate between dashboard and request details | Pass |
| Invalid request ID | Display an appropriate error state | Pass |
| Missing request | Handle HTTP 404 appropriately | Pass |
| Requester access | Prevent unauthorised administrator access | Pass |
| Anonymous access | Require authentication | Pass |
| Network failure | Display appropriate error feedback | Pass |
| Network recovery | Retrieve booking details after retry | Pass |

## 4. Administrator Decision Workflow

| ID | Scenario | Result |
|---|---|---|
| 01 | Decision controls available only for submitted requests | Pass |
| 02 | Cancel acceptance confirmation | Pass |
| 03 | Cancel rejection confirmation | Pass |
| 04 | Keyboard navigation and confirmation dialog accessibility | Pass |
| 05 | Successfully accept a submitted request | Pass |
| 06 | Verify acceptance persistence and notification generation | Pass |
| 07 | Verify administrator dashboard synchronisation | Pass |
| 08 | Verify requester status synchronisation | Pass |
| 09 | Successfully reject a request and verify persistence | Pass |
| 10 | Prevent duplicate decision submissions | Pass |
| 11 | Handle stale decisions and HTTP 409 conflicts | Pass |
| 12A | Handle decision submission network failure and recovery | Pass |
| 12B | Handle notification generation failure | Pass |

## 5. Regression Testing

### Confirmation Dialog State

During conflict testing, a usability defect was identified.

When a background request refresh failed, the application
correctly prevented decision submission. However, the
confirmation button still appeared enabled.

The decision panel and confirmation dialog were updated
to share a derived confirmation blocking condition.

The corrected implementation:

- Disables confirmation when booking information cannot
  be verified.
- Displays an explanation inside the confirmation dialog.
- Allows the administrator to cancel the dialog.
- Prevents decisions when the booking is no longer submitted.
- Restores normal confirmation behaviour after recovery.

All 13 regression acceptance criteria passed.

## 6. Conflict Handling

Request #8 was used to verify stale decision handling.

An authenticated terminal session accepted the request
while a separate browser session retained the earlier
submitted booking state.

The browser subsequently attempted to reject the request.

Observed results:

- Winning acceptance returned HTTP 200.
- Competing rejection returned HTTP 409.
- The frontend displayed an appropriate conflict warning.
- The booking status was refreshed to Accepted.
- Decision controls were removed.
- The database retained the accepted decision.
- Exactly one simulated notification was generated.
- Database integrity checks passed.

This scenario verifies stale decision handling across the
frontend and backend.

A separate backend test previously verified optimistic
concurrency protection using competing API requests.

## 7. Network Failure and Recovery

Request #9 was used to verify decision submission failure.

Chrome DevTools request blocking prevented the decision
request from reaching the API.

Observed results:

- The application displayed an error message.
- Further decision attempts were disabled.
- The administrator was prompted to refresh the request.
- The request remained Submitted.
- Removing request blocking and refreshing restored
  the decision controls.
- Retrying the acceptance returned HTTP 200.
- The booking changed to Accepted.
- Successful notification generation was reported.

All 22 failure and recovery acceptance criteria passed.

This test simulated a request that did not reach the server.
It did not simulate a successful server-side decision
followed by a lost response.

## 8. Notification Failure

Request #10 was used to verify notification fault isolation.

The email outbox configuration was temporarily overridden
to reference an existing regular file rather than a directory.

Observed results:

- The booking decision returned HTTP 200.
- The booking status changed to Accepted.
- The response reported notificationGenerated as false.
- The frontend displayed a notification failure warning.
- The decision remained persisted in the database.
- No notification file was generated for request #10.
- The backend logged the notification failure.
- The backend remained operational.
- Nine existing notification files were preserved.
- Database integrity and foreign key checks passed.

The temporary configuration was removed and normal
backend operation was restored.

## 9. Accessibility Checks

Manual checks included:

- Keyboard navigation.
- Initial confirmation dialog focus.
- Focus containment within the modal.
- Escape key cancellation.
- Focus restoration after cancellation.
- Disabled confirmation controls.
- Accessible status and error feedback.

These checks do not constitute a comprehensive
WCAG accessibility audit.

## 10. Static Verification

- TypeScript compilation: Passed.
- Vite production build: Passed.
- ESLint: Passed.
- Git diff whitespace check for tracked files: Passed.

The production build reported a JavaScript bundle size
warning. Bundle optimisation remains a separate task.

## 11. Known Limitations

- Email notifications are simulated using local files.
- Failed notifications are not automatically retried.
- Notification generation is not transactionally coupled
  to the booking decision.
- A transactional outbox and background worker would
  improve notification reliability in production.
- Comprehensive accessibility auditing remains outstanding.
- Automated regression tests are implemented; automated end-to-end browser testing remains a future improvement.

## 12. Conclusion

The administrator frontend successfully supports reviewing,
accepting and rejecting clinical space requests.

Manual testing verified role-based access, decision
persistence, duplicate submission protection, stale decision
handling, network recovery and notification failure handling.

Manual testing, automated test suites and the documented security review together provide evidence of functional correctness, access control, decision persistence and error-handling behaviour.
