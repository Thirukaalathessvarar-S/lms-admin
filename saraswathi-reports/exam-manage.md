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

## Second round

Real dev data, 26 attempts (25 added for this check).

- R16, R42, Attempts, 1440 and 360: 26 rows, 20 on page 1 and 6 on page 2. The filter counts cover all of them. "aarav" found a row of page 2 from page 1 with one request, and the typed text stayed in the field. "zzqq" gave 'No student here matches "zzqq".' with Clear the search, which brought the full list back.
- R97, Attempts, 54-letter name (mocked): the first row ends at 577px at 360 and 320, before 653. The full name shows when the row is opened.
- R97, Code Answers (mocked), 360 and 320: the first card's Run button ends at 591px with a 54-letter name, before 1075. On phones the second-run panel stands after the answers, and "3 to run again" at the top jumps to it. On wide screens it stays first.
- A failed run says so above the button on phones, 360, and below the code on wide screens, 1440.
- R79: on phones the heading under the select is gone, because the select says the same.

## Not met

- R135, 360: "3 to run again" brings the second-run panel into full view, but its top stands at 361px and not under the bar (64px). Nothing follows the panel, so the page cannot scroll further; only empty space under it would change that.

## Not checked

- Real marks, flags, penalties and batch times. Those dialogs were not part of this round.
- R149: no second teacher marking at the same time.
