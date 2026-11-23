# Change Log

## 2026-11-15 — Split the Logbook into two pages

- Kept the existing student services directory as the **Student services** Logbook page, including its category expansion, search, and website links.
- Added a **Found locations** Logbook page with loading, empty, and error states, plus landmark names, descriptions, and available photos.
- Added `SupabaseFoundLocations` in the Frontend data access layer to call the authenticated `get-landmarks` function and map its response for the screen.
- Updated `get-landmarks` to return only landmarks associated with the signed-in user’s approved Daily Find completions or Finding Journey awards. Duplicate locations are returned once.
- Wired the Logbook screen to the function-backed location loader in `Frontend/App.tsx`.
- Added tests for Logbook page selection/content and the `get-landmarks` data access behavior.
- Verification: focused frontend tests passed (2 suites, 7 tests); full frontend suite passed (27 suites, 96 tests); TypeScript `tsc --noEmit` passed.

## 2026-11-18 — Roll back user-specific `get-landmarks` filtering

- Restored `get-landmarks` to its prior behavior: return the full paginated landmark catalog with signed photo URLs.
- The Logbook’s **Found locations** page and frontend function call remain in place; the restored function response does not identify which landmarks the signed-in user found.

## 2026-11-18 — Load landmarks after sign-in

- Loads `get-landmarks` when an authenticated user opens the Found locations page. An eager request directly inside sign-in was removed after it triggered a native SQLite runtime error on the device.
- Cached the in-flight/result promise in `SupabaseFoundLocations` to avoid repeat requests, and made the screen loader callback stable to prevent repeated effect runs.
- Added navigation coverage for fetching locations only after sign-in and opening the page.

## 2026-11-18 — Fix Logbook list key warning

- Added a stable React key to the student services note rendered alongside the mapped category rows in the Logbook scroll list.
- Added a regression check for the Logbook missing-key console warning.
