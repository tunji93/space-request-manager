# Create Request — Manual Test Report

## 1. Overview

- **Feature:** Requester booking creation
- **Test date:** 29 November 2026
- **Test type:** Manual functional, integration and validation testing
- **Browser:** Google Chrome
- **Environment:** Local development
- **Frontend:** React and TypeScript
- **Backend:** ASP.NET Core Web API
- **Database:** SQLite
- **Overall functional result:** Passed

## 2. Initial Smoke Testing

| ID | Test scenario | Result |
|---|---|---|
| S01 | Create Request page opens successfully | Pass |
| S02 | Requester name is populated automatically | Pass |
| S03 | Requester email is populated automatically | Pass |
| S04 | Requester information is read-only | Pass |
| S05 | All five form sections are displayed | Pass |
| S06 | All 11 regions are available | Pass |
| S07 | Site selection is initially disabled | Pass |
| S08 | Building selection is initially disabled | Pass |
| S09 | Cancel returns the requester to My Requests | Pass |

**Result: 9/9 passed.**

## 3. Dependent Location Testing

| ID | Test scenario | Result |
|---|---|---|
| L01 | Selecting a region loads the corresponding sites | Pass |
| L02 | Selecting a site loads the corresponding buildings | Pass |
| L03 | Changing the site clears the selected building | Pass |
| L04 | Changing the region clears the site and building | Pass |
| L05 | Clearing the region resets and disables dependent fields | Pass |
| L06 | Location API failure displays an appropriate error and retry option | Pass |
| L07 | Retrying after API recovery restores location options without refreshing the page | Pass |

Network failures were simulated using Chrome Developer Tools request blocking.

The API failure scenario was confirmed manually, although its individual acceptance criteria were not separately recorded.

**Result: 7/7 passed.**

## 4. Form Validation Testing

| ID | Test scenario | Result |
|---|---|---|
| V01 | Empty required fields prevent submission | Pass |
| V02 | Invalid budget holder email is rejected | Pass |
| V03 | Booking start times in the past are rejected | Pass |
| V04 | End times before or equal to the start time are rejected | Pass |
| V05 | Both clinical requirement questions require explicit answers | Pass |
| V06 | Terms and conditions acceptance is mandatory | Pass |
| V07 | Empty optional additional requirements allow successful submission | Pass |

Validation testing also confirmed that errors clear when invalid values are corrected and that invalid submissions do not trigger booking creation API requests.

Previous calendar dates were disabled, while past times on the current date were rejected by form validation.

**Result: 7/7 passed.**

## 5. Successful Booking Submission

A valid booking was submitted through the frontend.

| Verification | Result |
|---|---|
| API returned HTTP 201 Created | Pass |
| Only one submission request was sent | Pass |
| Request payload contained the expected booking information | Pass |
| Requester identity and status were not supplied by the frontend | Pass |
| Application redirected to the request details page | Pass |
| New booking displayed Submitted status | Pass |
| Displayed booking information matched the submitted values | Pass |

## 6. Database Persistence

The newly created booking was inspected directly using SQLite.

| Field | Expected | Actual |
|---|---|---|
| Request ID | 4 | 4 |
| Cost code | CC-1004 | CC-1004 |
| Budget holder name | James Smith | James Smith |
| Budget holder email | james.smith@example.nhs.uk | james.smith@example.nhs.uk |
| Building ID | 1 | 1 |
| Start date and time (UTC) | 2026-12-02 10:00:00 | 2026-12-02 10:00:00 |
| End date and time (UTC) | 2026-12-02 12:00:00 | 2026-12-02 12:00:00 |
| Requires sink | 0 | 0 |
| Requires clinical couch | 1 | 1 |
| Status | 0 (Submitted) | 0 (Submitted) |

All inspected database values matched the expected results.

## 7. Dashboard Synchronisation

| ID | Test scenario | Result |
|---|---|---|
| D01 | My Requests opens successfully after submission | Pass |
| D02 | Newly created booking appears without manual refresh | Pass |
| D03 | Newly created booking appears at the top of the table | Pass |
| D04 | Booking displays Submitted status | Pass |
| D05 | Total request count is updated | Pass |
| D06 | Submitted request count is updated | Pass |
| D07 | Newly created booking details can be reopened | Pass |

TanStack Query cache invalidation successfully synchronised the requester dashboard following booking creation.

**Result: 7/7 passed.**

## 8. Design Assumptions

- Booking start times must be in the future.
- Booking end times must be strictly later than start times.
- Booking times are entered in the Europe/London time zone and converted to UTC before submission.
- Ambiguous and nonexistent daylight-saving transition times are rejected by design.
- Additional requirements are optional.
- Terms and conditions are placeholder content for the practical assessment.
- Newly created requests receive Submitted status from the backend.

## 9. Outstanding Testing

- Automated unit and integration tests.
- Automated end-to-end browser tests.
- Comprehensive accessibility testing.
- Daylight-saving transition boundary testing.
- Session expiry during form completion.
- Server-side validation error presentation through the frontend.
- Submission recovery following an interrupted network connection.
- Verification of non-empty optional additional requirements through the frontend.

## 10. Conclusion

The Create Request feature successfully supports booking creation, dependent location selection, client-side validation, location API failure recovery, database persistence and dashboard synchronisation.

No unresolved functional defects were identified during the completed manual test scenarios.

Further automated testing and production-readiness checks remain outstanding.