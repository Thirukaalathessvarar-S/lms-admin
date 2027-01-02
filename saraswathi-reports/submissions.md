# Submissions (/assignments/:assignmentId/submissions)

Packs: SKILL.md and packs/learning.md. shop-front.md not loaded.
Checked in Chromium at 1440 and 360 (320 where a rule names it). The dev data has one finished piece of work per page, so waiting, long and failing cases used replies swapped in the browser ("mocked").

## States

- Page: loading, assignment failed, list failed, nobody handed in, some work, more than one page
- Student row: to mark, late, marked but not sent, sent, not saved yet, open, 54-letter name
- Work: text, files, long file name, nothing in it, file that does not open
- Marks: empty, wrong value, typed, saving, failed, saved, sending, send failed, sent

## Met (mocked)

- R20, R95: "Courses > Assignments" over the assignment title, 1440 and 360.
- R97: the first row ends at 543 px, 360 x 640, with a three-line name.
- R16, R42, R17: search and All (4), To mark (2), Marked, not sent (1), Sent to student (1); tabs at 1440, a select at 360. "zzz" gave 'No student here matches "zzz".' with Clear the search, which brought two rows back.
- R147: `show`, `q`, `page` and `open` are in the address. Back closed a student and went to the list, 360.
- R4, R11: To mark mustard, Marked, not sent slate, Sent to student green, each with an icon.
- R103: To mark has a filled Save marks; Marked, not sent has a filled Send to student; Sent has an outlined Save marks. "Mark next: Li Wei" opened that student at the top of the page after a send, 1440 and 360.
- R109, fields: "Marks is required", "Marks must be at most 20", "Marks must be a number" under the field.
- R109, saves: a failed save, a failed send and a file that does not open each say so beside their button; the typed 14 stayed.
- R144: Save marks pressed twice made one request.
- R143: marks typed for one student stayed while another was open, the row said "Not saved", and the breadcrumb asked "Discard Your Marks?". Cancel stayed on the page.
- R104: with unsaved marks Send to student is away, and it came back when the marks matched again.
- R113: toasts "marks saved, now send them to the student" and "<name> can see the marks now".
- R128: "Nobody Has Handed In Work Yet" with See the assignments.
- R137: the next student's button is at the right end under the work, 1440 and 360.
- R138: a row turns sage on hover and moves 1 px down while held, 1440.
- R100: rows, fields and badges keep an edge with forced colours, the open row a thicker one, 1440.
- R112: nothing here is animated.
- R121, R123, R134: no pair under its limit in any state (pairs below).

## Found and fixed

- On phones the panel stood under the whole list; it now opens in place of the list with a link back.
- Typed marks were lost without a word when another student was opened.
- The first row looked open on a phone while only the list showed.
- A link to work that is gone showed another student's work; it now says so and shows the list.

## Colour pairs

- Headline on cream 12.44, paragraph on cream 5.16, cream on slate 6.39, headline on sage 6.77, headline on mustard 7.06, error red on cream 5.80, cream on green 3.54 (labels 19px bold).

## Second round: more than 20 students

Real dev data, 26 students (25 added for this check).

- R16, R42, 1440 and 360: 26 rows, 20 on page 1 and 6 on page 2. The filter counts cover all of them. "iyer" found a row of page 2 from page 1 with one request, and the typed text stayed in the field. "zzqq" gave 'No student here matches "zzqq".' with Clear the search, which brought the full list back.
- A real save and a real send, 1440: 15 marks for a dev student. To mark went from 22 to 21 and Marked, not sent from 2 to 3, with "marks saved, now send them to the student"; the send moved it on to Sent to student (1). No reload was needed.
- R143, 1440: marks typed on page 1 and not saved, then page 2 opened: leaving by the sidebar still asked "Discard Your Marks?".

## Not met

- None open.

## Not checked

- R149: no second teacher marking at the same time.
