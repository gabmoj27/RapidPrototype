# Repository cleanup report

## Summary

The cleanup modified 14 existing files and added this report. No files were deleted. Approximately 220 lines were removed from existing files, including disabled code and unused state. Some declarations were replaced with constants to preserve their fixed values.

The repository contains an Expo application under `PlumbingProjectApp/app`, shared components and assets, and a Flask backend under `PlumbingProjectApp/backend`. The root also contains dependency manifests, documentation and an earlier cleanup report. The scan excluded installed dependencies, generated output and Git internals.

The Expo web build passed before and after the cleanup. No test suite or lint command was configured in the package manifests, and no test files were found. The Python interpreter available on the command path was an inaccessible Windows Store alias, so backend execution and Python syntax checks could not be run in this environment. The web build does not validate the Flask backend.

## Deleted Files

None. Files under `app` can be routes even without imports. Standalone setup scripts, assets and data may also be used outside the repository, so uncertain files were retained for review.

## Modified Files

### `PlumbingProjectApp/app/admin-reviews.jsx`

- Removed the unused `hoveredUser` state and the unused `uniqueGrades` and `uniqueSchools` calculations.
- Removed filter and sort setters that had no callers. Grade and school were always set to `All`, so the unreachable request branches were removed. The existing sort values are still sent directly in the request.
- Removed unused catch parameters while retaining the existing error handling.

### `PlumbingProjectApp/app/admindashboard.jsx`

- Removed an unused current-user local and unused catch parameters.
- Removed two unused response variable bindings while retaining the response reads.

### `PlumbingProjectApp/app/adminhomepage.jsx`

- Removed unused loading state and its setters, plus an unused `getAuth` result in an effect.
- Removed a stray debug statement referring to the undefined name `bookOFWeek`.

### `PlumbingProjectApp/app/certificate.jsx`

- Removed profile fields and setters whose values were never displayed or read on this screen.
- Removed unused status colors, volunteer-hour calculations and a per-row status local.
- Replaced search and sort state with their fixed initial values because the setters had no callers.

### `PlumbingProjectApp/app/explorer.jsx`

- Removed an unused catch parameter from the existing empty catch block.

### `PlumbingProjectApp/app/homepage.jsx`

- Removed unused loading state, its setters and the empty cleanup blocks they left behind.
- Removed the unused sample `topRecs`, carousel index and `next` and `prev` helpers. The displayed recommendations use the fetched list.
- Removed unused authentication object bindings.

### `PlumbingProjectApp/app/landingpage.jsx`

- Removed unused loading state, its setters, carousel index and `next` and `prev` helpers. The carousel still receives `topRecs` directly.
- Removed an unused local from the book-of-week effect.

### `PlumbingProjectApp/app/login.jsx`

- Removed the unused `useRouter` import and `router` binding.

### `PlumbingProjectApp/app/myreviews.jsx`

- Removed unused loading state and the unused hardcoded `userName` state.
- Replaced the sort state with its fixed initial value because its setter had no callers.
- Removed the uncalled `exportCSV` and `generateCertificate` helpers and the commented action buttons that referenced them. The active certificate screen remains in place.

### `PlumbingProjectApp/backend/app.py`

- Removed the duplicate `datetime` and `timedelta` import.
- Removed commented cache-return and review-query branches. The active query and cache operations were retained.

### `PlumbingProjectApp/backend/cache.py`

- Removed two commented alternative Redis client statements. The configured client remains in use.

### `PlumbingProjectApp/backend/review_model.py`

- Removed commented volunteer-hour fields and an inactive loop that would have updated them.

### `PlumbingProjectApp/backend/requirements.txt`

- Removed direct entries for `numpy`, `pandas`, `scipy`, `sentence-transformers`, `tokenizers`, `safetensors`, `selenium`, `sentencepiece`, `scikit-learn` and `tqdm`. No remaining Python source imports them. Installed libraries may still bring some of these packages in as dependencies.

### `README.md`

- Removed the nonexistent recommendation model folder from the project tree and updated the description of how recommendations are generated.

## Flagged for Manual Review

- `PlumbingProjectApp/app/dbtest.jsx` and `filedownload.jsx` look like development tools. Expo Router can expose files in `app` as routes, so they were retained.
- `PlumbingProjectApp/setup.py` and `backend/setup.py` are standalone initialization scripts. Their entry points may be run manually.
- `PlumbingProjectApp/assets/logo.svg` and `logo.txt` have no source references. They may be source artwork for the logo used by the app.
- `PlumbingProjectApp/dump.rdb` may be a Redis snapshot used outside the application. Its provenance was not established.
- Root `requirements.txt` and `PlumbingProjectApp/requirements.txt` contain pinned packages from older environments. They may be used by external deployment or setup processes. The active backend manifest was cleaned, and these snapshots were retained.
- Some state values in `profile.jsx` and `_layout.jsx` are written without being read directly. State updates also trigger renders, so removing them needs a focused check of the surrounding account flow.
- The backend still reads cache values for some routes whose early cache returns were disabled. Those reads can have observable service behavior, so their removal needs a runtime check.

## Verification

- `npm.cmd run build` in `PlumbingProjectApp` passed before and after cleanup. Expo reported stale browser compatibility data and completed the export.
- `git diff --check` passed.
- JavaScript and JSX bindings were scanned with the installed Babel parser and scope traversal. References and framework conventions were checked before removing candidates.
- No lint or test scripts were defined, and no test files were present. No test or lint command was available to rerun.
- Python execution was unavailable because the discovered `python.exe` was a Windows Store alias that could not be accessed. Backend runtime behavior remains unverified.
