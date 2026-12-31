# Link pages, page not found and no access

Packs: SKILL.md and packs/learning.md. shop-front.md not loaded.
Checked in Chromium at 1440 and 360 (320 where a rule names it) with the dev teacher. "Mocked" = the reply was swapped in the browser.

## States

- Link (/lessons/:id, /submissions/:id, /revisions/:id, /exam-attempts/:id, /quiz-attempts/:id, /courses/:id/reviews): looking, found, gone, failed
- Not found: any unknown address
- No access: a teacher on an admin page

## Met

- Real links: a submission, an exam attempt, a quiz attempt and a course's reviews each opened their page with the right item, 1440 and 360.
- R109, R128: a failed link says "This Link Did Not Open" with Try again and See your courses (mocked). A link to something gone says "This Is Not Here Any More", why, and See your courses, with no Try again, since trying changes nothing.
- R104: /users as a teacher says "You Cannot Open This Page. It is only for admins." with Back to the dashboard.
- R103: one filled button on each of them.
- R121, R123: cream on green 3.54 with 19px bold labels, no other pair under its limit, 1440 and 360.

## Admin side

- The admin-only pages (approvals, reports, announcements, users, a student, categories, certificates, activity) were compared with the original build, 1440 and 360, with the reject, suspend, add staff and category dialogs: no difference in the content. Only the frame around them (top bar and sidebar, shared with the teacher) is new.
- The shared pages open for an admin with no error and no sideways scroll, 1440 and 360.

## Found and fixed

- A gone link said "Lesson not found" in red with a Try again that could never work, and no way on.
- Small cream labels on green.

## Not met

- None found.

## Not checked

- /revisions/:id with real data: no change is waiting in the dev data.
