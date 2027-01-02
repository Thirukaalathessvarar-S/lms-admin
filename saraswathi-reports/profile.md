# Profile (/profile)

Packs: SKILL.md and packs/learning.md. shop-front.md not loaded.
Checked in Chromium at 1440 and 360 (320 where a rule names it) with the dev teacher. "Mocked" = the reply was swapped in the browser.
Saves were mocked, so the dev account keeps its name and password.

## States

- Profile form: untouched, changed, field errors, saving, failed, saved
- Photo: none, broken link
- Password form: empty, typed, shown, saving, wrong current password

## Met

- R109, fields: "First name is required", "Photo link must be a full link, starting with https://", "Current password is required", under their fields, 1440 and 360.
- R109, saves: "Your profile is not saved. Press Save profile to try again." and "Your password is not changed. Current password is wrong. Press Change password to try again." stand over their button; the typed values stayed, 1440 and 360.
- R144: pressed twice, Save profile made one request and could not be pressed while it ran.
- R143: a changed name, then the sidebar (1440), the bell (360) or Back, asked "Discard Changes?"; Cancel stayed. After a save, leaving asked nothing.
- R113: "profile saved", and the name in the card changed at once.
- R101: a broken photo link shows the initials.
- R103: Save profile is the one filled button, Change password is outlined.
- R104: the password text says it ends every login and asks for a new one.
- R100: fields and buttons keep an edge with forced colours, 320.
- R112: nothing here is animated.
- R121, R123: cream on green 3.54 with a 19px bold label; Email confirmed is dark green on card.

## Found and fixed

- Save profile and Email confirmed were small cream words on green (3.54:1).
- Typed changes were lost without a question.
- A failed save was only a toast.
- "Show" in a password field was 24 px high, now 44.

The password form is shared with the student profile, so its failure line and its question on leaving are there too.

## Second round

- R79, R130, 1440: the top bar is empty while the page title shows, and takes the page's name once the title has scrolled under it. Nothing in the bar under 1024px, as before.

## Not met

- None open.

## Not checked

- A real password change: it would end the dev teacher's logins.
