# BillGuard Phase 4.5 — Fixed 30-Second Session + 15-Second Warning

**Status:** Code implemented on GitHub. GitHub Actions CI and local Chrome verification
must be checked after the change. This is a **short live-demo setting**, not a
recommended production session duration.

## Current behavior (December 2026)

1. Successful username/password/CAPTCHA + **login email OTP** begins a
   server-enforced session with **30 seconds total lifetime**.
2. The 30-second timer runs **continuously**, whether a user is idle, types,
   moves the mouse, scrolls, opens a new page, or uses the app.
3. At **15 seconds elapsed** (15 seconds remaining), an accessible Cyberpunk
   "SESSION EXPIRING SOON" popup opens with **00:15** and two choices:
   **Log Out** and **Stay Signed In**.
4. **Stay Signed In** explicitly sends a CSRF-protected POST to
   `session-renew.php`. If the server verifies the account/session and
   accepts the request before expiry, it starts **another 30-second period**.
5. **Log Out** runs the normal CSRF-protected sign-out.
6. If nobody responds, at **30 seconds elapsed** the session expires and the
   browser redirects to `login.php?session=expired`. PHP also rejects
   subsequent protected requests, even if JavaScript is bypassed.
7. The read-only status endpoint `session-status.php` and the admin JSON
   feed never extend the deadline. Pages do not extend it either.
8. A renewal in a different tab can be recognized through read-only status
   polling. Existing password-reset revocation still applies.

**Important course compliance note:** The instructor's handout may require
a seeded *inactivity* timeout. This fixed 30-second hard deadline intentionally
does not satisfy that specific inactivity rule without instructor approval.
Do not represent the implementation as an inactivity timeout in the final
laboratory project documentation.

## Technical implementation

- `backend/php/auth.php`: fixed duration = **30 seconds**. The legacy
  `last_activity` session key now serves as the session creation / explicit
  renewal anchor. No ordinary request updates it.
- `frontend/login-otp.php`: starts the anchor at successful OTP.
- `frontend/session-renew.php`: calls
  `bg_renew_authenticated_session()` *only after valid CSRF*.
- `frontend/session-status.php`: reports the existing deadline without renewal.
- `frontend/js/session-warning.js`: accessible popup and countdown,
  15-second boundary, cross-tab status check; **no activity-based renewals**.
- `backend/php/app_layout.php`: displays 00:15 warning copy and server metadata.
- `backend/php/admin_audit.php`: admin page/feed reads cannot renew session.

## Local Windows verification

Using your actual current setup, open PowerShell in the project root:

~~~powershell
cd C:\xampp\htdocs\lalard\Project404
git status --short
git pull --ff-only origin main
& "C:\xampp\php\php.exe" backend\tests\session_safety_rules_test.php
& "C:\xampp\php\php.exe" backend\tests\auth_rules_test.php
~~~

Both tests should report 0 failed. The synthetic MySQL integration tests
run **only in disposable GitHub Actions**, never against live local accounts.

With MySQL started and the correct private configuration file available,
run the server in a separate terminal:

~~~powershell
& "C:\xampp\php\php.exe" -S localhost:8000 -t frontend
~~~

Browser steps (use a verified test account, not a real person's credentials):

1. Log in at `http://localhost:8000/login.php` and complete the emailed OTP.
2. Start measuring from the moment the dashboard opens. Move the mouse, type,
   or navigate; none of those actions may extend the 30-second deadline.
3. At approximately **15 seconds after successful login**, confirm the
   warning is visible and the timer reads about **00:15**.
4. Click **Stay Signed In** before the countdown reaches zero: the popup
   closes, and **15 seconds later** another 00:15 warning appears.
5. On another attempt, do not click Stay Signed In; at the 30-second expiry
   you must return to Login. Opening `bills.php` directly must also fail.
6. Check that **Log Out** destroys the session and protected pages stay locked.
7. Verify that a password reset still revokes older sessions.

The same code may be covered by CI:
`backend/tests/session_safety_rules_test.php`,
`backend/tests/session_safety_integration_test.php`,
`backend/tests/session_warning_browser_test.js`,
`backend/tests/admin_activity_integration_test.php`.

Never share login passwords, OTPs, cookies, CSRF tokens, or private PHP config.
**Reminder:** This short session can interrupt bill entry and lose unsaved form
data; revert to a course-compliant timeout for the final production build.
