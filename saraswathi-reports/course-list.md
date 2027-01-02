# Course list (/courses)

Packs: SKILL.md and packs/learning.md. shop-front.md not loaded.
Checked in Chromium at 1440 and 360 (320 where a rule names it) with the dev teacher, and once as the dev admin, who shares this page. "Mocked" = the reply was swapped in the browser.

## States

- List: loading, empty (no course yet), one page, more than one page, no search match, a status with no course, failed
- Course row: draft, waiting, changes asked for, rejected, live, unpublished, long title, no picture, no reviews
- Menu and dialogs: edit, unpublish, delete, create; each open, saving, failed, saved
- Address: search, status, sort, page, open dialog, values the page can't use

## Met

- R1, R2, R22, R102, R130: frame as in dashboard.md; Courses is the filled pill, and the header reads "Courses" once the title has scrolled away, 1440.
- R17: "9 courses" pill beside the title, one line under it, 1440 and 360.
- R16, R129: one row with search and "Sort by: Newest" as a select with a chevron; at 360 the search takes its own row.
- R21, R42: 1440: tabs All (9), Draft (1), Waiting for an admin (1), Changes asked for (1), Rejected (1), Live (5); pressing Waiting listed one course. 360 and 320: a Status select with the same counts (R98).
- R87: opens newest first and the sort control says so.
- R13, R101: every row has the picture or a sage block with the category icon. No course in the dev data has a picture.
- R4, R11, R93: each status is a pill with icon and word; rejected is the only red one.
- R5, R9, R120: rows stand on the page colour. Cream 85% and sage 6% at 1440; cream 83% and sage 3% at 360.
- R19, R147: admin list, 30 courses: "Showing 21 to 30 of 30, Page 2 of 2", ?page=2. The new page starts at the list's top.
- R147: q, status, sort and page are in the address; a reload kept "A to Z"; Back returned from the status to the whole list; Back closed an open dialog at 1440 and 360. ?status=zzz and ?page=99 are dropped with a line that says so.
- R152: "candlestick", "CANDLE  chart" (two spaces), "risk-first", "#risk" and "portfolio investing" each found the right course, 1440 and 360.
- R128: "No course here matches "zzz"." with Clear the search; empty list says "Create Your First Course" and what comes after; Create course is the one button.
- R26: one filled button: the first course to finish, or Create course when none waits (1440, 360, 320).
- R103, R131, R154: "Continue: Course 0", "Fix: Course 2", "View Swing Trading Notebook", "More for Swing Trading Notebook"; View opened that course.
- R97: 360: the first row's button ends at 634px (dev data) and 612px (mocked draft).
- R99: a 130-letter title wraps to two lines at 1440 and 360.
- R78: no tap target under 44px at 360 and 320.
- R109: failed load: "The courses did not load." with Try again. Failed edit, unpublish and delete: "The course is still live. Press Unpublish to try again." and the like beside the button, typed title kept.
- R113, R118: Unpublish and Delete ask first; Delete sits last in the menu, its question button is red with a trash icon. The other button is "Cancel" (clash note).
- R143: edited title, then Cancel: "Discard Changes?".
- R144: saves slowed to 0.7 to 1.5 s: one spinner, Esc and Back held, one request.
- R145: rows load as row shapes.
- R146: "Courses | Learnleaf" (site-wide "|").
- R151: dialogs as in dashboard.md.
- R138: hover and held press on a tab, an outline button, a text button, a title link and a field each change the look, 1440.
- R125: "Search your list" fits at 320. R132, R133: words on every control; the button comes last in a row at 360.
- R124, R126: "Created 28 Dec 2026", "5.0 of 5", "1 review".
- R134: teak on cream 5.18, headline on sage 6.76; stars show their value in words.
- R148: after a delete the list takes no press for half a second. One course was made and deleted for real; the list and the counts were right without a reload.

## Colour pairs

#1F2D3D on #F6F1E8 12.43; #56677A on #F6F1E8 5.16; #3A5A7A on #F6F1E8 6.38; #1F2D3D on #A7B8B3 6.76; #1F2D3D on #E0B23A 7.06; #1F2D3D on #FDFCFA 13.64; #4A7A26 on #FDFCFA 4.99; #F6F1E8 on #B3261E 5.81; #F6F1E8 on #5E8C31 3.54 at 19px bold.

## Second round: more than 20 courses

Real dev data, 27 courses of the teacher (21 added for this check).

- R16, R42, 1440 and 360: 27 rows, 20 on page 1 and 7 on page 2. The filter counts cover all of them. "draft 17" found a row of page 2 from page 1 with one request, and the typed text stayed in the field. "zzqq" gave 'No course here matches "zzqq".' with Clear the search, which brought the full list back.
- R42: "Draft (21)" opened 21 courses over two pages, 1440 and 360. While a search is on, the counts are those of the courses it found.
- R129: Newest, A to Z and best rated now sort the whole list, not the open page. A to Z takes no notice of capitals.
- As the admin this page is the same but for the field, now "Search courses", and 3px less space between the title and the status on phones, 1440 and 360.

## Not met

- None open.

## Not checked

- R18: no course in the dev data has a picture.
- R117: the API has no action for many courses at once.
- A real unpublish: it would hide a dev course that other checks need.
