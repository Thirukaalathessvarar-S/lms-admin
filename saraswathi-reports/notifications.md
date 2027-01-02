# Notifications (/notifications)

Packs: SKILL.md and packs/learning.md. shop-front.md not loaded.
Checked in Chromium at 1440 and 360 (320 where a rule names it) with the dev teacher. "Mocked" = the reply was swapped in the browser.

## States

- List: loading, failed, empty, one page, three pages
- Notice: new, read, with a link, without a link, 54-letter name

## Met

- R97: the first notice ends at 302 px, 360 x 640 (mocked, long name).
- R17: "Notifications 47" is the same number as "Showing 1 to 20 of 47" (mocked).
- R19, R147: page 2 is in the address (`page=2`) and starts at the top; Back returned to page 1, 1440 and 360.
- R60, R134: a new notice has a slate dot (6.39:1 on cream) and a bolder title; opening the page marks all read, one request, the dots stay for this visit.
- R138: only a notice that opens something is a button. Pressing it went to its page, Back came back, 1440 and 360.
- R109: "Your notifications did not load." with Try again, which brought 20 back (mocked), 1440 and 360.
- R128: "Nothing New" with See your courses.
- R13, R126: an icon per notice; "1 day ago" and "30 Dec 2026, 6:33 pm".
- R120: the white card and the lines between notices are gone, rows stand on cream.
- R100: rows and icons readable with forced colours, 320.
- R112: nothing here is animated.
- R121, R123: headline 12.44 and paragraph 5.16 on cream, cream on slate 6.39.

## Found and fixed

- The mustard dot was 1.76:1 on cream, now slate.
- A list that failed took the whole middle of the page; it is now one line with Try again.

## Second round

- R79, R130, 1440: the top bar is empty while the page title shows, and takes the page's name once the title has scrolled under it. Nothing in the bar under 1024px, as before.

## Not met

- None open.

## Not checked

- R149: a notice arriving while the list is open.
