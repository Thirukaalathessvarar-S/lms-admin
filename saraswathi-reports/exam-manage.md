# Exam answers (/exams/:examId/manage)

Packs: SKILL.md and packs/learning.md. shop-front.md not loaded.
Checked in Chromium at 1440 and 360 (320 where a rule names it). The dev data has one finished piece of work per page, so waiting, long and failing cases used replies swapped in the browser ("mocked").
Extra time was also given and taken back for real in the dev database. The dev student Priya Raj keeps one notification about it ("Reason: Zz test"). Opened as the dev admin too, who has the penalty actions.

## States

- Attempts: loading, failed, none, in progress, to mark, marked, result out, one attempt that fails to load
- Answer: to mark, right, part right, wrong, flagged, suggestion, penalty, run, result out (closed)
- Second run: nothing waits, waits, running, failed
- Batch Times: no batch, no times, times set, failed, course not found
- Extra Time: none, some, failed
- Dialogs: mark, feedback, penalty, times, extra time, send one, send all; untouched, changed, wrong value, saving, failed

## Met (mocked unless it says real)

- R20, R95: "Courses > Exams"; the tabs Attempts, Code Answers, Batch Times, Extra Time match their headings.
- R98: tabs at 1440; they don't fit at 320, so a phone has the select "Part of the exam, 4 in all".
- R147: tab, attempt, filter, code selection and the open dialog are in the address; Back went back a tab and closed a dialog, 1440 and 360.
- R104: "Before the result can go out" lists what is missing (answers to mark, code to run again, flags, suggestions). A finished exam says "Everything is marked." beside Send result.
- R103, R131: "Mark answer 3", "Change marks of answer 3", "Run answer 5", "More for answer 6", "Set times: <batch>", "Edit time: <student>".
- R109: "Points is required", "Points must be at most 10"; a date typed as "hello" stayed with "Use a date like 15 Jan 2027, 5:30 pm"; "Closes must be after it opens".
- R109, saves: failed mark, flag, second run, times, extra time, take back, send one and send all each say so beside their button and keep what was typed, 1440 and 360.
- R144: Esc during a slow mark left the dialog open, one request went out.
- R143: Esc and Back on a changed dialog asked "Discard Changes?", 1440 and 360.
- R118: Take back, Remove times and Apply penalty are red.
- Sending a result, one or all, asks first and says the marks can't be changed after it.
- R113: "marks saved", "extra time given" (real), "1 result sent, 1 still open".
- R94: a taken-back row left, and the count said "1 student" at once.
- R97: Batch Times button ends at 544 px and Extra Time at 625 px, 360 x 640.
- R128: "No Batches Yet" goes to Batches; "Everyone Has the Same Time"; an unknown course gives See your courses.
- R126, R124: "15 Jan 2027, 10:00 am"; "15 more minutes" stay together.
- R121, R123, R134: no pair under its limit (pairs as in submissions.md).

## Found and fixed

- "Send all ready results" and "Send result" sent at once; both now ask.
- A failed second run replaced the whole tab.
- Batch Times stayed empty for ever when the course was not found.
- A typed date was not read when another field was clicked while the calendar was open. The live class dialog has the same field and is fixed with it.
- "1 points taken off".

## Not met

- R97, Attempts: with a 54-letter name the first row ends at 653 px at 360.
- R97, Code Answers: the second-run panel comes first (it has the next step), so the first answer card is below 640 px at 360.
- R16, R42 past 20 attempts: search and counts cover the open page. A line says so.

## Not checked

- Real marks, flags, penalties and batch times: the only dev exam is self-paced and its result is out.
- R149: no second teacher marking at the same time.
