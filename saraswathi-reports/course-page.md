# Course page (/courses/:courseId, every tab)

Packs: SKILL.md and packs/learning.md. shop-front.md not loaded.
Checked in Chromium at 1440 and 360 (320 where a rule names it) with the dev teacher, and as the dev admin, who shares this page. "Mocked" = the reply was swapped in the browser.

## States

- Head: draft, waiting, changes asked for, rejected, live, unpublished, long title, no picture, loading, failed, course not there
- Course Setup: steps done, steps open, loading, failed
- Lessons: loading, empty, failed, 1 to 8 rows, draft, optional, free preview, live class, long title, no match, moving, move failed, deleted
- Live Classes: upcoming, on now, past with and without a recording, cancelled, deleted, empty, failed
- Quizzes: lesson with quizzes, with none, no video lesson yet, lessons failed, quizzes failed, deleted
- Assignments: draft, open, late work only, closed, deleted, empty, failed, waiting work
- Exams: opens after the course, opens at a set time, draft, deleted, empty, failed
- Batches: none, one, more, no student, failed list, failed students, adding, taking out
- Students: loading, empty, failed, with and without a batch, closed account, more than one page
- Reviews: none, some, failed, more than one page
- Course Changes: draft, waiting, sent back, failed
- Dialogs and page forms (class, assignment, batch, quiz, exam, question, course details, every question that asks first): untouched, changed, field errors, saving, failed, saved

## Met

- R1, R2, R22, R102, R130: frame as in dashboard.md; "Courses" is the filled pill, 1440.
- R21, R98: 1440: 8 tabs in one row (9 with Course Changes), the open one has a card tint and a bar under it. 360 and 320: one select, "Part of the course, 8 in all", with a button-sized field.
- R147: tab, search, filter, lesson, batch and open dialog are in the address. 1440 and 360: "?tab=lessons&show=draft" showed the same row after a reload; Back undid the filter, then the tab. ?ask=nope and ?show with an unknown value are dropped with one line that says so; a link to an assignment that is gone says "nothing here matches that link".
- R17, R94: "8 lessons" pill beside the heading counts the rows under it; "2 h 5 min of video" adds the same rows, 1440.
- R152: "  LESSON  b " found "Lesson b", 1440 and 360.
- R128: "No lesson here matches "zzz"." with Clear the search brought 8 rows back. Every empty tab says what will show and names its Add button.
- R16, R42, R129: search plus filter tabs with counts at 1440, a select "All (8)" at 360.
- R87: lessons in course order, classes by start, work by due date, students and reviews newest first.
- R13, R101: an icon block on every row; a course with no picture shows its category icon.
- R4, R11, R93: every status is a pill with an icon and words.
- R5, R9, R120: rows stand on the page colour, sage only in small blocks.
- R26: one filled button per tab (Add lesson, Add class ...); it steps back to an outline when the head has "Send for approval" or an admin's "Approve course", 1440, 360, 320.
- R79, R96: Send changes shows once: in the head for a live course, else in Course Changes.
- R95: the tab and its heading read "Live Classes"; "Course Setup" is the same in the text that names it.
- R97: 360, dev data: the first row's button ends at 596 (Lessons), 612 (Quizzes), 625 (Assignments), 548 (Exams); the first student starts at 431.
- R99: a 95-letter lesson title wraps to two lines, 1440 and 360.
- R78: no tap target under 44px at 360 and 320.
- R103, R131, R154: "Edit lesson 2", "See work: Zz Work", "Manage Zz Exam", "Start Zz Class", "Add recording: ...", "Restore Zz Work", "Take out Asha".
- R104: a class says "Starts in 19 days"; Course Setup says what is missing and where to press.
- R41: the lesson rows carry number, length and the pills Draft, Optional, Free preview.
- R55, R56: assignment rows: "Open", "Due 25 Jan 2027, 5:30 pm, 24 days left", "20 marks, 10 to pass".
- R91, R34: quiz and exam rows: questions, time, pass percent, when it opens.
- R107, R124, R126: "1 h 30 min", "60 min", "20 Jan 2027, 6:00 pm", the same in rows, fields and the calendar list.
- R109: 1440 and 360, saves made to fail: a move ("The new order is not saved. Press Move up or Move down to try again."), a delete, a restore, taking a student out, adding one (with Try again), dividing, sending, discarding, unpublishing, an assignment, a quiz. The line sits beside the thing, typed text stayed, the next try works. After leaving the tab, the failed move showed as a notice with Try again and Close, still there after 5 seconds.
- R109, dates: "15/01/2027 5:30 pm", "15 Jan 2027, 17:30" and "15-1-27 9 am" became "15 Jan 2027, 5:30 pm" and "15 Jan 2027, 9:00 am"; "next friday" stayed in the field.
- R109, errors out of view: "3 things need fixing. First: Title is required" beside Save, first field brought into view.
- R110: toasts sit under the top bar and leave Save free, 360.
- R113, R118: Cancel class, Delete, Discard changes, Send, Unpublish, Divide ask first. Destructive ones are red with an icon and last in the menu. The other button is "Cancel" (clash note).
- R143: class, batch and exam dialogs: with a change, Esc, ✕, Cancel and Back asked "Discard Changes?" and Cancel kept the text, 1440 and 360. Page forms (quiz, question) asked on Back, Cancel and a sidebar link. Without a change they closed at once. A press outside a changed dialog closed nothing.
- R144: saves slowed to 0.5 to 1.2 s: spinner on the pressed button, two presses sent one request, Esc and Back held. The quiz page says "Saving. This page stays open until it is done." and its links wait too.
- R145: rows load as row shapes; the setup card waits instead of guessing.
- R146: "Read a Candlestick Chart | Courses | Learnleaf", "New Quiz | Read a Candlestick Chart | Learnleaf" (site-wide "|").
- R148: after a delete the shorter list (7 rows to 6) took no press (`pointer-events` none) and took them again within 600 ms, assignments, 1440 and 360. The other tabs use the same hook.
- R151: 360: title and buttons of the assignment and class dialogs stay while the fields scroll; quiz and exam forms keep Save at the bottom edge.
- R153: dragging lesson 1 onto lesson 2 at 1440 showed a dashed outline and a line where it lands, and sent one save. The More menu does the same with Move up and Move down.
- R127: a question in a list shows its number, type and marks; one still being written blocks Save with a line that says so.
- R138: hover and held press on a tab, a lesson in the side list, row button, row menu, title link, setup link, breadcrumb and main button each change the look, 1440. Rows themselves have no hover.
- R132, R133: words on every control; row buttons come last at 360.
- R81: setup bar with an outline and one height at 40, 60 and 80 percent.
- R134: teak on cream 5.18, headline on sage 6.76.
- R112: with less motion asked for, nothing is out of place, Lessons and Quizzes, 1440 and 360.
- R100: forced colours: borders on buttons, rows, fields; the open tab and the chosen lesson have a 3px border, 1440 and 360.
- R106: after a save the dialog closes, a toast says what was saved, the row shows the new values.
- Real writes in the dev database, on a course made for this and deleted after: class added, changed, cancelled, deleted, restored; assignment added, deleted, restored; exam with a question added; batch added, renamed, deleted; course sent for approval. Each list was right without a reload.
- Real saves, 1440, on the dev course Trade With Python: Unpublish asked, then the head read "Unpublished" with "Publish again"; that asked, then the head read "Waiting for an admin" with "An admin looks at it next."
- Admin: same page, with "Approve course", "Ask for changes" and "Reject" on a waiting course. A student who opens the address lands on the lesson player, as before.

## Found and fixed

- Class dates: a typed date was not read when another field was clicked while the calendar was open (fixed with the exam pages).
- Changing a live class was refused before its start: the API keeps the meeting link back until then, and the form asked for it again. An empty field now keeps the saved link and says so.

## Colour pairs

#F6F1E8 on #3A5A7A 6.38; #1F2D3D on #E0B23A 7.06; #1F2D3D on #F6F1E8 12.43; #3A5A7A on #F6F1E8 6.38; #4A7A26 on #FDFCFA 4.99; #56677A on #F6F1E8 5.16; #1F2D3D on #FDFCFA 13.64; #1F2D3D on #A7B8B3 6.76; #F6F1E8 on #5E8C31 3.54 at 19px bold; #F6F1E8 on #B3261E 5.81.

## Second round

Real dev data, 28 students and 25 reviews (25 of each added for this check).

- R16, R42, Students, 1440 and 360: 28 rows, 20 on page 1 and 8 on page 2. The filter counts cover all of them. "listcheck aarav" found a row of page 2 from page 1 with one request, and the typed text stayed in the field. "zzqq" gave 'No student here matches "zzqq".' with Clear the search, which brought the full list back.
- R16, R42, Reviews, 1440 and 360: 25 rows, 20 on page 1 and 5 on page 2. Reviews have no filter, so only the total shows. "wicks helped" found a row of page 2 from page 1 with one request, and the typed text stayed in the field. "zzqq" gave 'No review here matches "zzqq".' with Clear the search, which brought the full list back.
- R42: the Removed filter showed the 1 removed student, 1440 and 360.
- R97, 360, Lessons with a section name, a two-line title and four pills (mocked): "Edit lesson 1" ends at 632px, before 739. Optional and Free preview stand under the button on phones and beside the others on wider screens, 1440.
- R97, 320, first assignment: real data ends at 631px, before 699 on the same data. The due date stays above the button; marks, late work and "needed" stand under it.
- R97, 360, Quizzes with a 90-letter lesson name (mocked): the lesson select is 68px high, two lines and dots; the open list shows the whole name. The first button ends at 636px, before 702. Picking another lesson worked.
- R98, R129: on phones the part and the filter show inside their selects, "Lessons, part 1 of 9" and "Show: All (28)", and both worked, 360.
- Reject and Ask for changes, as admin, mocked answers, 1440 and 360: the same dialog as the teacher's forms. An empty note says "Note is required" and sends nothing; Cancel with a typed note asks "Discard Changes?" and keeps it; while it is sent the button waits and Esc does nothing; a failed send says "The course is not rejected. Press Reject to try again." with the note still there; a good one closes it with "note sent to the teacher". Reject is red with a cross (R118), Send note is green.

## Not met

- R97 at 320, long cases only: the lesson row above ends at 666px, a two-line assignment title at 653px, and the first quiz at 670px. Under 640 would need the title, the course head or the Add button cut.

## Not checked

- R81 at 0 and 100 percent: no course in the data shows them.
- R143, Back on the class dialog at 1440: checked at 360 only.
- R18: no course in the dev data has a picture.
- R92, R117: the API gives no such fact and no action for many rows.
- R149: a second person changing the course at the same time.
- A real reject or request for changes: the dialogs were tried with the answer of the API swapped.
- The browser console shows one 404 when a course has no open changes. The page asks for them as it did before, and treats that answer as "none".
