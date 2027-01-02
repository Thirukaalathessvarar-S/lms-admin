# Lesson editor (/courses/:courseId/lessons/new and /lessons/:lessonId)

Packs: SKILL.md and packs/learning.md. shop-front.md not loaded.
Checked in Chromium at 1440 and 360 (320 where a rule names it) with the dev teacher, and opened once as the dev admin, who shares this page. "Mocked" = the reply was swapped in the browser. Real saves were made on a test course that is deleted again.

## States

- Page: loading, failed, new lesson, saved lesson, draft with a long title, live class
- Lesson form: untouched, changed, field errors, saving, failed, saved, nothing to save
- Video: no link yet, loading, ready, broken link
- Student Questions: loading, empty, failed, waiting, answered, no match, open with and without answers, more than one page, long name and long text
- Answer: empty, half written, sending, failed, sent, edited, deleted
- Files: loading, empty, failed, some, all 10 used, wrong type, too big, uploading, upload failed, delete failed, deleted, long file name

## Met

- R20, R95: "Courses > Read a Candlestick Chart" over the lesson title; the tab words "Lesson", "Student Questions", "Files" match their headings, 1440 and 360.
- R98: the three tabs stand in one row, 360 and 320 (268 of 268 px, nothing cut).
- R97: first question and its button end at 629 px, 360 x 640, real data.
- R147: `tab`, `q`, `show`, `question` and the open dialog are in the address; Back undid the filter, closed the delete dialog and went back a tab, 1440 and 360.
- R16, R42, R129: search plus All (4), Waiting (2), Answered (2) as tabs at 1440 and a select at 360. Search found "priya".
- R17, R94: "4 questions" is the same number as All (4). With more than 20 questions the counts still cover all of them (see Second round).
- R19: "Showing 1 to 20 of 47", "Page 1 of 3", 1440 and 360.
- R103, R131: "Answer: <question>", "Show answers: <question>", "Finish answer: <question>", "Download <file>", "Delete <file>". Only the first waiting question has the filled button.
- R109, form: an empty title and order 0 gave "2 things need fixing. First: Lesson title is required" beside Save, with the title field in view. A failed save said "The lesson is not saved. Press Save lesson to try again." and kept the title, 1440 and 360.
- R109, answer: a failed send kept the text and said so over Send answer. Files: "sheet.pdf is not added." with Try again, which sent it a second time. Lists that fail have their own Try again.
- R144: during a slow save the bar said "Saving. This page stays open until it is done."; Back stayed on the page and asked nothing. Two presses on Send answer made one request.
- R143: a changed title, then Back or the breadcrumb, asked "Discard Changes?"; Cancel kept the text. Changing tabs asked nothing and kept the text. A half-written answer asked "Discard Your Answer?" on the sidebar link (1440) and the breadcrumb (360). With no change, Cancel left at once.
- R118: delete dialogs are red with a trash icon, name the file or the student and say it cannot be undone.
- R113: "lesson saved", "answer sent", "answer changed", "file added", "file deleted" as toasts, real saves at 1440.
- R148: after a file delete the list took no press, and took them again within 600 ms, 1440 and 360.
- R104: "This lesson has all the 10 files it can have. Delete one to add another." in place of the field. A new lesson says that files come after the first save.
- R128: No Questions Yet, No Files Yet, and "Every question here has an answer." with Show all questions.
- R136: a slow video holds its size with an icon and "Loading video". A broken link shows "The video did not load." with Try again, and the field gets its own error. Both clear when the link is right, 1440 and 360.
- R107: "1 h 30 min" in the head; a short video shows 0:05 under the player.
- R100: tabs, fields and buttons keep an edge with forced colours, 1440.
- R112: nothing on this page is animated.
- R120: cream is the base of every tab; slate stays in the frame and the video box, 1440 and 360.
- R121, R123, R134: no pair under its limit in any state above (list below).
- R151: the save bar stays at the bottom while the form scrolls, 1440 and 360.

## Found and fixed

- Captions at 3.27:1 and small cream labels on green at 3.54:1.
- Tabs were cut off at 360, breadcrumb links were too small to tap.
- The form could open before the waiting change was read, so it showed the old values.
- Saving without a change said "could not save"; it now says there is nothing to save.
- "Load failed" for answers was silent.
- First question's button ended at 649 px at 360; now 629.
- The lesson name stood twice above each other at 360.

## Colour pairs

- Headline on cream 12.44, paragraph on cream 5.16, slate on cream 6.39, cream on slate 6.39, headline on mustard 7.06, headline on sage 6.77, error red on cream 5.80, cream on green 3.54 (labels 19px bold).

## Second round

Real dev data, 27 questions (25 added for this check).

- R16, R42, Student Questions, 1440 and 360: 27 rows, 20 on page 1 and 7 on page 2. The filter counts cover all of them. "what wick" found a row of page 2 from page 1 with one request, and the typed text stayed in the field. "zzqq" gave 'No question here matches "zzqq".' with Clear the search, which brought the full list back.
- A real answer, 360: Waiting went from 1 to 0 and Answered from 0 to 1 at once, with "answer sent".
- R97, 54-letter name and a 170-letter question (mocked): the first Answer button ends at 602px at 360 and 627px at 320, before 834 and 907. The question shows two lines and dots on phones, and all of it once opened (360).

## Not met

- None open.

## Not checked

- R138: hover and pressed looks were checked on the course page for the same buttons, not again here.
- R149: no second user changing the same lesson at the same time.
- A vote ("found this useful") that fails.
