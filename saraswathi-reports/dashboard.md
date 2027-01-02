# Dashboard (/) and the staff frame

Packs: SKILL.md and packs/learning.md (marking exams and assignments). shop-front.md not loaded.
Checked in Chromium with the dev teacher, at 1440 and 360 (320 where a rule names it). "Mocked" = the reply was swapped in the browser, because the dev data has no such item.

## States

- Welcome: loading, failed, nothing to do, work waiting, no course yet
- To Mark: loading, empty, five of seven items, long title, long name, failed
- Coming Up: loading, empty, classes with assignments and exams, more than five, long title, failed
- Courses to Finish: hidden while loading or empty, draft, sent back, rejected, long title, failed
- Your Numbers: loading, zero, up, down, large number, failed
- Course Completion: loading, 0%, part, no students, empty, failed
- News: loading, unread, empty, failed
- New Course dialog: open, empty save, wrong field, saving, failed save, changed, reload from its address, unknown address

## Met

- R1, R2, R102: 1440 and 360, all states: header and sidebar slate #3A5A7A, page cream; header full width with the logo at its left end.
- R22: Dashboard in the sidebar is a filled cream pill, 1440 and in the phone menu at 320.
- R84: Dashboard, Courses, Notifications, Profile one click away in the sidebar.
- R130, R79: 1440: the header is empty while the page title shows, and reads "Dashboard" once the title has scrolled under it. The same on every menu page for teacher, admin and super admin; a page that is not in the menu shows none. No page name under 1024px.
- R8, R6, R101: initials MI in a tinted circle, no second picture. Items with no picture: all courses in the dev data; "Courses to Finish" shows the category icon on sage.
- R10, R94: line changes with the state: "7 answers to mark and 4 courses to finish" (mocked), "Nothing to mark right now" (dev data), "Start with a title" (no course), "Some of this page did not load" (failed). Counts match the pills beside To Mark (7) and Courses to Finish (4).
- R3, R9, R124: four sage tiles, number, icon, label; 1284 and 2310 on one line at 360 and 320.
- R12: enrollments tile says "3 this week, 6 fewer than last week" with a falling arrow, and "8 more" with a rising one. The other tiles have no earlier period in the data, so no badge.
- R5: cards, tiles and pictures share --card-radius; rows share one gap.
- R4, R11, R93: Draft and Changes asked for on mustard with an icon and words, Rejected on error red with a cross.
- R13: every row has an icon in a sage square, 44px.
- R14, R81: bar outlined in slate with the percent beside it; 0% shows no fill and keeps its height.
- R15, R126, R107: class row shows date, length and one button: "1 Jan 2027, 7:32 pm", "1 h 30 min", "45 min".
- R26: one filled button on the screen: the first item to mark, or "Create course" when nothing waits (1440, 360, 320).
- R42, R115: Live courses tile opens /courses?status=approved; Students and Active jump to Course Completion.
- R58: bell badge 24, hidden at 0. R59, R60: unread title bold with a dot, "24 new". R61: "See all notifications".
- R78: 360 and 320: no tap target under 44px.
- R79, R96: one "Create course" button; the finished count stands once per row.
- R86: only blocks a teacher acts on or checks.
- R97: 360: the first "Mark Priya's work" button ends at 523px of 640.
- R99: a 130-letter title wraps to two lines, then dots; the full title is on the page the row opens.
- R100: forced colours on, 1440: tiles, buttons, menu items and bars keep an edge; the current menu item has a thicker border.
- R103, R131, R154: "Mark Priya's work", "Start Weekly questions", "Fix: Course 2", "Continue: Course 0"; each opens the page where that is done.
- R104: "2 more, on the course pages under Exams and Assignments".
- R109: failed load, 1440 and 360: each block says what did not load, in red with a cross and Try again; pressing it on To Mark brought the block and the tiles back. Failed save: "The course is not saved. Press Create course to try again." beside the button, title kept.
- R112: reduced motion on, 1440: blocks are at full opacity with no transform from the first frame.
- R116, R147: ?ask=new-course opens the dialog, reload keeps it, Back closes it; ?ask=zzz is dropped with "nothing here matches that link".
- R118, R143: with a changed title, Cancel, cross, Esc and Back each ask "Discard Changes?"; the title stays after Cancel. A click outside does nothing. Unchanged, all close at once.
- R120: page without the frame: cream 87% and sage 6% at 1440, cream 76% and sage 13% at 360.
- R121, R123: see the pairs below.
- R128: empty To Mark and Coming Up say what shows there; Coming Up has Pick a course.
- R134: see the icon pairs below.
- R138: 1440, hover and held press on a button, tile, title link, news row, text link, menu item and account button: each changes on hover, and moves 1px while held.
- R144: save slowed to 1.5 s: spinner on the pressed button, same height; a second press, Esc, cross and Back did nothing; one request sent.
- R145: skeletons in the shape of rows and tiles.
- R146: title "Dashboard | Learnleaf". The site uses "|" on every page, admin ones too.
- R151: dialog head and foot stay in view at 1440x900, 360x640 and 320x568; only the body scrolls.
- R125, R132, R133: placeholder "https://" fits; Menu, Close and Notifications have words; row buttons start at the text edge at 360.

## Colour pairs (text on background)

| Pair | Ratio | Smallest size |
|---|---|---|
| #1F2D3D on #F6F1E8 | 12.43 | 14px |
| #56677A on #F6F1E8 | 5.16 | 14px |
| #3A5A7A on #F6F1E8 | 6.38 | 14px |
| #F6F1E8 on #3A5A7A | 6.38 | 14px |
| #1F2D3D on #A7B8B3 | 6.76 | 14px |
| #1F2D3D on #E0B23A | 7.06 | 13px |
| #F6F1E8 on #B3261E | 5.81 | 13px |
| #F6F1E8 on #5E8C31 | 3.54 | 19px bold |

Icons: teak on cream 5.18, headline on sage 6.76, cream on green 3.54, slate dot on cream 6.38, slate bar outline on cream 6.38.
Dates: "1 Jan 2027, 7:32 pm", "1 day ago", "45 min", "1 h 30 min".

## Second round: due dates

- R85, R119, real dev data, 1440 and 360: three rows under Coming Up, soonest first, each with its course, date, time left and one button. View opened that assignment and that exam.
- R85, R119, mocked with two classes and six due dates, 1440 and 360: classes, assignments and exams in one list by time ("Due 2 Jan 2027, 1:18 pm, 1 h left", "Starts ..., in 3 h", "Closes ..., 5 h left"). Five rows show, "Show 3 more" brought all eight.
- R124, R126, R107: the dates use the site's formatter; "30 h left" and "2 days left" stay on one line.
- R78, R123, 1440 and 360: no tap target under 44px on a phone, no text pair under its limit, no cut text, no sideways scroll.
- R128: no dates ahead: "No class, assignment or exam has a date ahead. You plan them on a course page." with Pick a course, 1440 and 360.
- R109: failed load: the To Mark block says it did not load with Try again, and Coming Up is hidden, 1440 and 360.
- An exam students take in their own time is not listed: its last day differs for each student. See backend-api.md.
- The admin dashboard has no Coming Up block and looks the same as before, pixel for pixel, 1440 and 360.

## Not met

- None open.

## Not checked

- R92: grouping of notices is done by the backend.
- R12 on Students, Active and Live courses: the reply has no earlier period.
- A real new course was not saved here; it is checked on the course list.
