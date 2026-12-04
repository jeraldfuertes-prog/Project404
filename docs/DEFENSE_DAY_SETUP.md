# BillGuard — Defense Day Setup on a Second Windows Laptop

This is a **fresh local demo installation**. It avoids migrating personal accounts,
real household bills, Gmail App Passwords or other secrets between computers.

**Important:** BillGuard is PHP + MySQL, not a static website. Downloading the
GitHub ZIP and opening index.php as a file will NOT work. Do not point a web
server at the repository root: only frontend/ is the web root.

## 1. Prerequisites on your friend's laptop

- Windows and Git (or use GitHub "Code > Download ZIP")
- XAMPP or another compatible PHP **8.1+** installation; PHP extensions
  pdo_mysql, mbstring, openssl and gd must be enabled
- MySQL 8.x (XAMPP may ship MariaDB; confirm it is acceptable for the course)
- Composer for installing PHPMailer
- Internet and access to a dedicated demo email inbox for Gmail OTP
- A separate disposable demo account, not someone else's personal records

In XAMPP Control Panel start **MySQL** and **Apache** (Apache is only needed
for the usual phpMyAdmin setup; the launcher uses the PHP built-in server).

## 2. Get the code

Open PowerShell where you want the project to live, e.g. Desktop:

~~~powershell
cd $HOME\Desktop
git clone https://github.com/jeraldfuertes-prog/Project404.git
cd Project404
~~~

If Git is not installed, download the repository ZIP from GitHub, extract it
to a folder named Project404 on Desktop, then open PowerShell in that folder.

Install the locked PHPMailer dependency:

~~~powershell
$env:Path = "C:\xampp\php;$env:Path"
composer install --working-dir=backend --no-interaction
~~~

If XAMPP is installed elsewhere, replace C:\xampp\php with its actual PHP
folder. Never copy backend/vendor from an untrusted source.

## 3. Create a FRESH demo MySQL database

Open http://localhost/phpmyadmin/ on the friend's laptop and use **Import**
to load backend/database/schema.sql with an administrative database user.
This creates the billguard_dev database and nine current tables.

The current schema.sql ALREADY includes home_address and Other utility,
so **DO NOT run the two 2026-11-08 migrations on a fresh database**.
For any existing database, back it up first and use the individual
migration guides instead; importing schema.sql into an existing environment
does not upgrade older tables.

For the demo, you can create an application-only MySQL user in phpMyAdmin's
SQL tab **after importing** the schema:

~~~sql
CREATE USER 'billguard_user'@'127.0.0.1'
  IDENTIFIED BY 'REPLACE_WITH_A_NEW_STRONG_PASSWORD';
GRANT SELECT, INSERT, UPDATE, DELETE
  ON billguard_dev.* TO 'billguard_user'@'127.0.0.1';
~~~

Choose a strong **new** password privately. Never use the literal placeholder
as a real password. This is a local demo DB account, not a password to publish.

## 4. Create the local private configuration (DO NOT COMMIT)

From the repo root:

~~~powershell
Copy-Item backend\config.sample.php backend\config.php
notepad backend\config.php
~~~

Edit these keys privately:

- db_host = 127.0.0.1, db_name = billguard_dev, db_user = billguard_user,
  db_password = the password chosen above
- seed_d1 and seed_d2 = your APPROVED private seed digits (do not share them)
- privacy_contact = a valid contact email; privacy_retention = your actual policy
- smtp_host = smtp.gmail.com, smtp_port = 587, smtp_security = tls
- smtp_user and smtp_from = a dedicated sending Gmail account; smtp_password =
  that account's **App Password** (not its ordinary login password)
- smtp_test_recipient = a demo inbox you control
- encryption_key = a freshly generated random 32-byte key in base64: format

Generate the demo key locally with PHP, then paste the output **only** into
the private backend/config.php (do NOT post it to GitHub or chat):

~~~powershell
& "C:\xampp\php\php.exe" -r "echo 'base64:' . base64_encode(random_bytes(32)) . PHP_EOL;"
~~~

If the friend's machine is not trusted, **do not enter your personal Gmail
credentials or reuse your own encryption key**. Use a dedicated demo sender,
revoke its App Password after the presentation, and remove the disposable
demo data/config afterward. Never export/import real accounts just for a demo.

## 5. One-click environment check and start

Double-click **START-BILLGUARD.cmd** from the extracted/cloned Project404
folder. It checks PHP, configuration, PHPMailer, database schema, CAPTCHA,
and encryption, then starts the local server at:

http://127.0.0.1:8000/login.php

The command window must remain open during the defense. Press Ctrl+C to stop.

If you want to check prerequisites without opening the server:

~~~powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\start-defense.ps1 -CheckOnly
~~~

If the port is occupied:

~~~powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\start-defense.ps1 -Port 8001
~~~

If your PHP is in a custom directory add:
-PhpPath "D:\YourPHPFolder\php.exe"

The launcher does NOT install software, import/change your database, send
emails, or automatically copy any credentials. It only checks and launches
locally on 127.0.0.1; do not expose the built-in server publicly.

To check SMTP delivery manually:

~~~powershell
& "C:\xampp\php\php.exe" backend\scripts\test_email.php
~~~

Then check the configured recipient inbox and Spam folder. A successful
SMTP send means the server accepted the message, not necessarily Inbox
delivery.

## 6. Rehearse the actual defense

1. Register **one disposable demonstration user**, then verify via email OTP.
2. Log in using username + password + correct CAPTCHA + Privacy acknowledgement,
   then complete login OTP.
3. Show dashboard, add a fictional bill, record a partial payment, and show
   the outstanding balance plus reminders.
4. Open Profile and show the name validation and protected account features.
5. Show the current **fixed 30-second demo session** and the warning with
   15 seconds remaining. Press "Stay Signed In" before expiry during the demo.
6. Show a normal logout and verify the dashboard URL rejects signed-out access.
7. If demonstrating three failed logins, use ONLY the disposable account:
   a lockout and a security alert to its registered email are expected.
   Check Spam. This intentionally locks the account for a short period.

The 30-second session timer starts *after successful login OTP* and runs
even while the user is active. Avoid typing long entries without renewing;
it could discard unsaved work.

## Troubleshooting

- **PHP or extensions missing:** enable pdo_mysql, mbstring, openssl, gd in
  the PHP installation that the launcher prints, and restart the local server.
- **Composer command missing:** install Composer, reopen PowerShell and retry.
- **PHPMailer missing:** run composer install --working-dir=backend.
- **Database setup incomplete:** start MySQL, confirm billguard_dev has 9 tables,
  check the private DB login/password, and rerun CheckOnly.
- **SMTP fails:** inspect private SMTP configuration on that laptop; no normal
  Gmail password should be used. Check Spam for sent demo messages.
- **Port busy:** start with -Port 8001.
- **Login succeeds but dashboard redirects:** the 30-second session may have
  expired; authenticate again, then use "Stay Signed In" when warned.
- **Unexpected Git conflicts:** DO NOT run git reset --hard or blindly replace
  backend/config.php. It is intentionally excluded from the repository.

## Assessment scope reminder

This is a functioning *demo setup*, not a guarantee of grading compliance.
The simplified registration fields and fixed 30-second session differ from
parts of the original IT 107 handout, and should be discussed honestly with
your instructor. For details read docs/SIMPLE_REGISTER_MIGRATION.md and
docs/PHASE4_5_SESSION_SAFETY.md.
