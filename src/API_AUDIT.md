# API Contract Alignment Audit (Phase 1)

## What was aligned

- Added shared DTO layer in `src/api/types.ts` based on backend contracts for:
  - user profile (`/users/me`)
  - CMS tests and questions
  - exam attempts/questions/answers/submit/activity
  - reports manual checks and analytics
  - admin user import
- Updated `src/api/userService.ts`:
  - `getUserProfile` and `updateUserProfile` now match `/users/me` request/response shapes.
- Updated `src/api/testsService.ts`:
  - `getTests` now supports backend query params with defaults (`page`, `size`, `sortBy`, `direction`).
  - `getTestDetails` response type aligned to `TestResponse`.
  - Added CMS test CRUD: `createTest`, `updateTest`, `deleteTest`.
- Updated `src/api/attemptsService.ts`:
  - `createAttempt` now calls `POST /exams/attempts?testId={testId}` without request body.
  - `submitAttempt` now calls `POST /exams/attempts/{attemptId}/submit` without answers in body.
  - Added missing functions: `getAttemptQuestions`, `submitAnswer`, `logAttemptActivity`.
- Added `src/api/questionsService.ts` with CMS question CRUD and filtering.
- Added `src/api/reportsService.ts` with:
  - `getPendingManualChecks`
  - `gradeManualCheck`
  - `getTestAnalytics`.
- Added `src/api/adminService.ts` with `importUsers(file)` for `POST /users/import` multipart.
- Minimal compile-safe UI alignment:
  - Removed usage of non-existent `test.category` and `test.difficulty`.
  - Switched exam question rendering from `question.text` to `question.content`.

## Incorrect assumptions found and corrected

- `test.category` and `test.difficulty` were assumed in UI but are not in backend `TestResponse`.
- `question.text` was used in ExamPlayer; backend contract uses `content`.
- `submitAttempt` previously sent answers payload; backend submit endpoint requires no body.
- `createAttempt` previously sent request body; backend expects query param only.
- CMS question options were treated as having `id`; contract exposes only `text` in CMS responses.

## Remaining work for later phases

- Exam flow still reads questions from CMS test details in `ExamPlayer`.
  - Later phase should switch to `GET /exams/attempts/{attemptId}/questions` after attempt creation.
- Answers are still local-only in the current player flow.
  - Later phase should persist each answer via `POST /exams/attempts/{attemptId}/answers`.
- Open-question submission mapping (`selectedOptionIds` containing raw text) is not wired in UI yet.
- Result page currently relies on navigation state; robust result fetching/history is not implemented.
- Teacher/admin pages that consume reports/import services are not implemented yet.
