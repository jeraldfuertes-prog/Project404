# BillGuard – Development Phase Structure

This roadmap follows the IT 107 **Security1 Student Handout**. **Scope change (Nov 8):** The user requested a shorter signup form without mandatory ID, birthdate, split address, four custom utility fields or registration CAPTCHA. This is **not fully handout-compliant**. Obtain approval of the changed scope or restore those required fields before Checkpoint 2. See [simplified registration migration](SIMPLE_REGISTER_MIGRATION.md). **Status (November 8, 2026): Phase 0 and Phase 1 complete according to the project owner; Phase 2 is next.** Before implementing the registration form, use the instructor-approved Appendix A fields and student's personal seed values rather than placeholder defaults.

## Phase 0 — Proposal and personal seed (Week 1) — COMPLETED (owner-confirmed)

**Goal (completed per owner's update):** Prove the project qualifies and obtain permission to code the registration form.

- [x] Confirm that no classmate has already reserved the proposed system title.
- [x] Fill out Appendix A: system name, users, stored information, reason accounts need protection, sensitive data field, and four system-specific fields.
- [x] Proposed unique registration fields (subject to approval):
  1. Utility Account Number — formatted text; 8–12 digits; required; encrypt at rest.
  2. Primary Utility Type — dropdown: Electricity, Water, Internet; required.
  3. Service Start Date — date; required; cannot be in the future.
  4. Monthly Utility Budget — decimal amount in PHP; required; greater than 0.
- [x] Compute the Section 2.2 seed from the last two digits of **your own student number**, without including your full student number in public Git files.
- [x] Prepare the required table of seed-derived username/password limits, lockout times, OTP expiry, idle timeout, IP threshold, and three questions.
- [x] Submit Appendix A and obtain instructor signature/approval.

**Deliverable (reported complete):** Approved proposal + personal seed table.
**Checkpoint 1:** Proposal approved, seed table filled, Git repository and `.gitignore` created, and one test email sent.

## Phase 1 — Repository and development environment (Week 1) — COMPLETED

**Repository preparation:** database schema, PDO helper, PHP preflight, PHPMailer dependency and SMTP test script are committed. Follow [Phase 1 local setup](PHASE1_SETUP.md); keep the tests unchecked until the Windows installation and test inbox are actually verified.


**Goal:** Prepare safe, clear infrastructure; no application functionality until approval.

- [ ] Install and test XAMPP (Apache/PHP/MySQL), Composer, and VS Code.
- [ ] Create a MySQL database and version-controlled database schema (no real secrets or real user data).
- [ ] Add `config.sample.php` with **fake** settings. Keep actual `config.php` outside the web root, ignored by Git.
- [ ] Connect PHP to MySQL using PDO prepared statements.
- [ ] Set up PHPMailer SMTP; prove a test message is received.
- [ ] Prepare the shared page layout: system name ABOVE header, context-aware navigation, footer.
- [ ] Ensure all sensitive server-side modules and error logs are not directly served.

**Deliverable:** Local application shell + successful DB and email connectivity.

## Phase 2 — Registration and email verification (Week 2) — IMPLEMENTED / TESTING

**Goal:** Complete Checkpoint 2 end-to-end. **Code is committed; local GD, seed, privacy setup, registration and OTP tests remain.** See [Phase 2 Setup](PHASE2_SETUP.md), [Error Mapping](PHASE2_ERROR_MAPPING.md), and [Design Decisions](PHASE2_DESIGN_DECISIONS.md).

- [ ] Core registration fields from Section 4.1, plus instructor-approved system fields.
- [ ] Individual browser AND server validators, correct error under each field, and full error-message mapping.
- [ ] ID format `xxxx-xxxx` (primary key), unique ID/email/username, seeded lengths and name rules, birthdate/age, and six address fields.
- [ ] Privacy Notice page, required unchecked consent checkbox, consent timestamp.
- [ ] Three seed-selected authentication questions; hash lowercase answers.
- [ ] Password-strength meter (Weak/Medium/Strong); reject Weak; password confirmation.
- [ ] CAPTCHA on Registration (verified in PHP).
- [ ] Honeypot, CSRF token, and secure password hashing.
- [ ] Save account unverified; send six-digit securely generated, hashed, expiring registration OTP.
- [ ] Implement single-use OTP, three wrong attempts cancellation, resend cooldown and limit.
- [ ] Make login impossible until account email is verified.

**Checkpoint 2:** Registration, privacy consent, OTP, CAPTCHA, and both validation layers work.

## Phase 3 — Login, OTP, lockouts, and alerts (Week 3) — PARTIAL IMPLEMENTATION

**Goal:** Complete the first half of Checkpoint 3. **Current progress:** username/password/CAPTCHA login, email OTP, initial seeded lockout/IP block/alert logic, protected household dashboard and logout are committed. Full live testing, session idle warning, password recovery and instructor validation remain.

- [ ] Login form with username, password, show/hide toggle, and server-verified CAPTCHA.
- [ ] Identical message for unknown account and bad password.
- [ ] Email login OTP after valid password; no authenticated session until OTP succeeds.
- [ ] Regenerate session ID; use HttpOnly and SameSite cookies; prevent protected-page URL bypass.
- [ ] Progressive server-side lockout at 3, 6, 9 consecutive failed attempts using **seeded** durations.
- [ ] Show lockout countdown; disable login and registration link during lockout.
- [ ] Show Forgot Password link after the **seeded** number of failures.
- [ ] Aggregate failures from one IP across accounts; block for 10 minutes at the seeded threshold.
- [ ] Send owner alert email once per lockout tier (including PHT time, IP, device, and recovery guidance).
- [ ] Log relevant activity events without secrets.

**Deliverable:** Login secured with CAPTCHA, OTP, server lockout and alerts.

## Phase 4 — Password recovery and session safety (Week 3) — IN PROGRESS

**Goal:** Finish Checkpoint 3.

**Updated email-first recovery flow:** Users enter their registered **email** plus CAPTCHA, which triggers a six-digit reset-purpose OTP for eligible accounts. The next page shows the **three registered security questions** and asks for the emailed code plus one chosen question answer. Both must match for the user to reset a password through the protected Change Password form. The reset rechecks the consumed OTP, verifies seed-based strength, rejects the current and last three previous passwords, and invalidates prior authenticated sessions and login OTPs. No schema migration is needed; previous password hashes are stored in password_history. Public recovery messages do not disclose whether an email exists or answers were correct. See [Current recovery guide](EMAIL_FIRST_RECOVERY.md) and [Phase 4.4 tests](PHASE4_4_PASSWORD_RESET_TESTING.md).

- [x] Phase 4.1 — Registered email + CAPTCHA with generic confirmation, IP/lockout protection, and throttled direct recovery-code email.
- [x] Phase 4.2 — Show three original registration questions and securely verify one answer against the stored hash.
- [x] Phase 4.3 — Verify expiring, hashed, single-use recovery email OTP together with the security answer; account lockout and resend limits enforced.
- [x] Phase 4.4 — Change Password with bound two-proof authorization, seeded password strength, history of current and last three passwords, confirmation email, and old-session/OTP revocation. **COMPLETED — 5/5 owner-reported local checks passed on November 24, 2026, and GitHub automated tests passed** (including password-history and replay/lockout checks). Local delivery of the password-change notification and a separate three-previous-password browser cycle remain optional follow-up checks.
- [x] Phase 4.5 — **30-second fixed session for short demo**, with a **15-second warning**, renewal only through an explicit CSRF-protected **Stay Signed In** POST, non-renewing page navigation/status checks, server-enforced expiry and password-reset revocation. **Code implemented; local Chrome verification pending. WARNING: differs from the handout's seeded inactivity-timeout requirement; obtain instructor approval or restore required policy before final submission.** See [Phase 4.5 session safety testing](PHASE4_5_SESSION_SAFETY.md).
- [ ] Phase 4.6 — Complete local browser and real-email delivery testing.

**Checkpoint 3:** Login + OTP, lockout, owner alerts, Forgot/Change Password, and logging.

## Phase 5 — All thirteen security protections (Week 4)

**Goal:** Meet Section 12 and prepare to pass instructor's attack tests.

1. [ ] PDO prepared statements for **every** database query.
2. [ ] Escape untrusted output including security log fields (XSS).
3. [ ] PHP-verified CSRF tokens on every POST form.
4. [ ] Prevent username enumeration in login/recovery.
5. [ ] Seeded IP blocking across accounts.
6. [ ] Secure sessions, ID regeneration, seeded idle timeout, logout destruction.
7. [ ] Last three password hashes checked before accepting a change.
8. [ ] Hidden honeypot on registration; silently reject if filled.
9. [ ] Complete activity logging (Section 13.4). **CODE IMPLEMENTED — login, OTP, CAPTCHA, recovery, billing, profile, encrypted-number, LOGOUT, SESSION_EXPIRED/REVOKED, RESET_REQUESTED, PASSWORD_CHANGED, HONEYPOT_TRIGGERED and CSRF_REJECTED events. ADMIN_VIEWED_DASHBOARD and ADMIN_ACCESS_DENIED are wired to real role-checked admin Security Activity page and JSON feed. Automated tests added; local browser verification of normal and admin paths still pending.** See [Protection 9 testing](PROTECTION9_ACTIVITY_LOGGING.md).
10. [ ] Generic user-facing errors; private server error log outside web root.
11. [ ] Keep DB/SMTP/CAPTCHA/encryption secrets outside web root and Git history.
12. [ ] Apply `X-Frame-Options: DENY` and `X-Content-Type-Options: nosniff` on every page.
13. [x] Encrypt Utility Account Number at rest using AES-256-GCM with a fresh random IV and authenticated tag; allow only the signed-in account owner to save/reveal/remove it through My Profile. **COMPLETED — GitHub rule/MySQL tests passed; owner-confirmed local database ciphertext (12-byte IV, 16-byte tag), successful owner reveal, denied access after logout, and denied cross-account access on November 25, 2026.** See [Protection 13 Windows tests](PROTECTION13_ENCRYPTION_TESTING.md).

**Deliverable:** Manual tests showing each mandatory protection works.

## Phase 6 — Admin security monitoring (Week 4) — CODE IMPLEMENTED

**Goal:** Complete Checkpoint 4. **Development implemented and CI-tested; local
browser, administrator account and Windows scheduled-task confirmation pending.**
See [Phase 6 Windows test plan](PHASE6_SECURITY_MONITORING.md).

- [ ] Add and verify a separate admin account directly in local MySQL (NEVER
  through public registration). Owner must do this locally with a verified test inbox.
- [x] Protect the admin dashboard AND its JSON endpoint; both check database
  role, active signed-in session, password version and fixed 30-second
  session deadline, logging permitted ADMIN_VIEWED_DASHBOARD and denied ADMIN_ACCESS_DENIED.
- [x] Read-only dashboard: last-24-hour summary cards, 24 PHT hourly
  failed-login bars, top five source IPs, latest 20 security flags, latest 50
  events with date/event/username/IP filters. HTML escapes all untrusted
  fields and JavaScript renders text safely.
- [x] Refresh dashboard JSON every 60 seconds; passive feed reads do NOT
  extend the server's fixed session deadline (30 seconds for this demo).
- [x] Keep activity_log append-only from application code; dashboard/feed
  cannot edit or delete events.
- [x] CLI-only backend/scripts/monitor.php, outside the public web root.
- [x] Scan latest 24 hours, flag four handout patterns:
  - IP exceeding seeded ten-minute failed-login threshold (8 + d2).
  - Username targeted from at least three distinct IP addresses.
  - At least five OTP failures against one user in ten minutes.
  - Successful login between midnight and 05:00 PHT (00:00–04:59).
- [x] Avoid duplicate same-day flags with the security_flags unique key and
  INSERT IGNORE; print only aggregate counts.
- [x] Document Task Scheduler every 15 minutes, manual CLI testing, SQL
  evidence, and a secured admin demo flow.
- [ ] Owner's local Chrome, phpMyAdmin, CLI and Task Scheduler checks.

**Checkpoint 4:** Code/CI complete; final local sign-off depends on owner tests.

## Phase 7 — Bill tracking, validation, documentation, and final demo

**Goal:** Provide simple real household functionality and prove all security requirements.

**Household features:** Create bills, record payments, view bill list with due dates and paid/unpaid statuses, and view monthly totals. Every query must be scoped to the authenticated owner. These should be introduced as early as feasible after the approved account workflow is working, then completed and tested here.

**Testing:**
- [ ] Run every item in Section 18 self-test checklist.
- [ ] Verify invalid inputs with JavaScript disabled; test SQL injection, XSS, CSRF, CAPTCHA bypass, OTP expiration and replay, direct URL bypass, idle timeout, and back button.
- [ ] Show encrypted account number unreadable in raw MySQL rows.
- [ ] Create one admin and two test users with working inboxes for demo.
- [ ] Test a narrow screen and all required header/footer/form rules.

**Documentation and submission:**
- [ ] SQL dump including all required tables and at least 5 test records.
- [ ] Signed proposal, seed table, threat model (one row per 13 defenses with C/I/A), Design Decisions for every 'Your call', Privacy Note, error-message mapping, weekly development journal.
- [ ] At least 30 **real, meaningful** Git commits over **at least four weeks**. Do not backdate or manufacture commits.
- [ ] Practice the 20-minute demo: 6-minute feature demo, 6-minute code explanation, 8-minute instructor's new requirement (without AI).

## Planned folder structure (not all folders created yet)

```text
Project404/
├── frontend/                  # Apache/PHP DocumentRoot: only browser-accessible assets
│   ├── index.php
│   ├── login.php
│   ├── register.php
│   ├── privacy.php
│   ├── verify-otp.php         # Future phase
│   ├── forgot-password.php    # Future phase
│   ├── change-password.php    # Future phase
│   ├── dashboard.php          # Future phase
│   ├── bills.php              # Future phase
│   ├── admin-monitor.php      # Future phase
│   ├── css/
│   │   └── cyberpunk.css
│   ├── js/                   # Browser-visible; no secrets
│   └── images/
├── backend/                   # NOT served by Apache/PHP
│   ├── php/
│   │   └── layout.php        # Internal PHP modules go here
│   ├── database/
│   │   └── schema.sql        # Future phase
│   ├── scripts/
│   │   └── monitor.php       # Future CLI only, not reachable via browser
│   ├── config.sample.php     # Future fake secrets only
│   ├── config.php            # Future real secrets; ignored, never commit
│   ├── logs/                 # Server error logs; ignored
│   └── vendor/               # Composer dependencies; ignored
├── docs/
│   ├── PHASES.md
│   ├── PHASE1_DESIGN.md
│   └── ...                   # Proposal, threat model, journal in future phases
├── .gitignore
└── README.md
```

**Important:** Launch the PHP development server with `-t frontend`; configure Apache DocumentRoot to `Project404/frontend`. Never serve the repository root or backend directory. Internal PHP modules, secrets, error logs and CLI scripts must not be directly accessible. Client-side JS cannot be hidden from the browser, so all security enforcement remains in server-side PHP.

## Practical four-week pacing

| Week | Milestone | Suggested progress goal |
| --- | --- | --- |
| 1 | Proposal + seed + safe repository setup | ~7 meaningful commits |
| 2 | Registration + consent + verification | ~8 meaningful commits |
| 3 | Login + recovery + alerts | ~8 meaningful commits |
| 4 | Security tests + monitoring + documentation | ~7 meaningful commits |

These are planning targets, **not a substitute for documenting actual development work**.
