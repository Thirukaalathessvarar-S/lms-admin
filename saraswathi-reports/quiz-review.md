# Quiz answers (/quizzes/:quizId/review)

Packs: SKILL.md and packs/learning.md. shop-front.md not loaded.
Checked in Chromium at 1440 and 360 (320 where a rule names it). The dev data has one finished piece of work per page, so waiting, long and failing cases used replies swapped in the browser ("mocked").

## States

- Page: loading, quiz failed, list failed, no attempts, some attempts, long name
- Attempt: passed, not passed, still answering, answers loading
- Answer: right, part right, wrong
- Code Answers: none

## Met (mocked)

- R20, R95: "Courses > Quizzes" over the quiz title; the tab words Attempts and Code Answers match their headings and the exam page's.
- R97: the first row ends at 614 px, 360 x 640, with a three-line name.
- R98: two tabs on one row at 360 and 320, no sideways scroll.
- R16, R42: search and filters In progress, Passed, Not passed with counts, 1440 tabs, 360 select.
- R4, R11, R93: Passed green, Not passed and "0 of 1" red with a cross, "1 of 2" slate with a half circle.
- R124: "0 of 1" stays on one line.
- R79: "A quiz marks itself, students see the score at once." shows once; the score stands once in the panel.
- R103: "Next attempt: <name>" is an outlined button, there is nothing to do on a marked quiz.
- R109: a failed list says "The attempts did not load." with Try again, 1440 and 360.
- R128: "No Attempts Yet" and "No Code Answers Yet" say what will show there.
- R121, R123, R134: no pair under its limit (pairs as in submissions.md).

## Found and fixed

- A wrong answer had a dark badge here and a red one on the exam page.
- One attempt that failed to load replaced the whole list.
- "1 points".

## Not met

- R16, R42 past 20 attempts: search and counts cover the open page. A line says so.
- R97 at 320 with a three-line name: the first row ends at 672 px.

## Not checked

- Code answers of a quiz with real data: no dev quiz has a code question. The same cards were checked on the exam page.
