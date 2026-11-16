# Change Log

## 2026-11-15 — Split the Logbook into two pages

- Kept the existing student services directory as the **Student services** Logbook page, including its category expansion, search, and website links.
- Added a **Found locations** Logbook page with loading, empty, and error states, plus landmark names, descriptions, and available photos.
- Added `SupabaseFoundLocations` in the Frontend data access layer to call the authenticated `get-landmarks` function and map its response for the screen.
- Updated `get-landmarks` to return only landmarks associated with the signed-in user’s approved Daily Find completions or Finding Journey awards. Duplicate locations are returned once.
- Wired the Logbook screen to the function-backed location loader in `Frontend/App.tsx`.
- Added tests for Logbook page selection/content and the `get-landmarks` data access behavior.
- Verification: focused frontend tests passed (2 suites, 7 tests); full frontend suite passed (27 suites, 96 tests); TypeScript `tsc --noEmit` passed.
