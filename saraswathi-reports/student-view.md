# Student's course page and teacher page, seen by staff (/course-page/:slug, /teachers/:teacherId)

Packs: SKILL.md and packs/learning.md. shop-front.md not loaded.
Checked in Chromium at 1440 and 360 (320 where a rule names it) with the dev teacher. "Mocked" = the reply was swapped in the browser.
Real data. Both pages are the ones students use, so their look is kept and only the staff parts changed.

## States

- Course: loading, live, not available
- Free preview: open, closed
- Teacher: loading, live courses, no live course

## Met

- R20, R95: "Courses > Read a Candlestick Chart" leads a teacher back to the course they edit; "Courses" is marked in the sidebar, 1440 and 360.
- R96, R131: "View Build a Long Term Portfolio" on the teacher page opens that course's page, 1440 and 360.
- R104: "Students join the course from this page." stands where a student has the join button.
- R147: the preview is in the address (`ask=preview`), Back closed it and stayed on the page, 1440 and 360.
- R128: "This course is not available" and "This teacher has no live course", each with Browse courses.
- R123: no text under its limit, no sideways scroll, 1440 and 360.

## Found and fixed

- For staff every View button of the teacher page opened the course editor with a name it can't read.
- "All Courses > Technical analysis" led staff to a filter their course list doesn't have.

## Not met

- None found.

## Not checked

- R136 on the preview with a slow or broken video.
- A teacher looking at another teacher's course: the dev data has one teacher.
