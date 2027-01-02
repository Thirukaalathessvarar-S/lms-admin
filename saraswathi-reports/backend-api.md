# Backend API for the teacher pages (lms-backend, branch saraswathi-teacher-api)

No table changed, so there is no migration. Nothing was run on Neon but reads and the dev rows listed below.

## Lists

| Endpoint | New parameters | New in the reply |
|---|---|---|
| GET /courses, GET /courses/pending | `search`, `sort` | |
| GET /courses/mine | `search`, `status`, `sort` | `counts` per status |
| GET /courses/:id/students | `search`, `status` | `counts` per status |
| GET /courses/:id/reviews | `search` | `total` of what was found |
| GET /lessons/:id/comments | `search`, `status` (staff only) | `counts` (staff only) |
| GET /quizzes/:id/attempts | `search`, `status` | `counts` |
| GET /exams/:id/attempts | `search`, `status` | `counts` |
| GET /assignments/:id/submissions | `search`, `status` | `counts` |

- `search` finds rows that hold every word, in any order, capitals or not. A student is found by first and last name together.
- `sort` is `newest`, `title` or `rating`. Titles sort without looking at capitals.
- `total`, `counts` and the rows use one set of conditions, so a count always matches the list it opens. Counts follow the search.
- Without the new parameters the replies are as before, plus `counts`.
- The teacher check of each endpoint is unchanged and comes first. A filter or a search can only narrow it.

## Dashboard

`GET /dashboard` has a new field `dueDates`: `kind`, `id`, `courseId`, `title`, `courseTitle`, `batchName`, `dueAt`. Only the teacher's own courses, only dates ahead, soonest first. It is `null` for admins. A teacher gets up to 50 dates and 50 classes; the admin's classes stay at 5.

An exam students take in their own time is left out, because its last day is different for each student.

## Checked

- R16, R42: `test/teacherList.e2e-spec.ts`, 15 tests against the dev database: counts of all rows with 22 courses, search over pages, sorting, another teacher kept out of every list, students see only approved questions, due dates of own courses only.
- R85, R119: the same file, and the dashboard page (dashboard.md).
- Build, 323 unit tests and the format check pass. Lint gives no errors.

## Not met

- None open.

## Not checked

- Speed with thousands of rows. Each list runs one small count per filter.
- R92, R149: the API still has no grouping of notices and no check for two people changing the same row.
