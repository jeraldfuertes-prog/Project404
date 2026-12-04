<?php
/**
 * SAMPLE SETTINGS ONLY. No real credentials or personal student number here!
 *
 * Copy to backend/config.php (excluded from Git) and complete the local values.
 * Existing users: add the NEW seed/privacy/encryption keys to your current
 * backend/config.php instead of overwriting working DB and SMTP credentials.
 */
return [
    'db_host' => '127.0.0.1',
    'db_name' => 'billguard_dev',
    'db_user' => 'billguard_recovery',
    'db_password' => 'iring123',

    'smtp_host' => 'smtp.gmail.com',
    'smtp_port' => 587,
    'smtp_security' => 'tls',
    'smtp_user' => 'jerald.fuertes@csucc.edu.ph',
    'smtp_password' => 'zbcb biug nkdu cohv',
    'smtp_from' => 'jerald.fuertes@csucc.edu.ph',
    'smtp_from_name' => 'BillGuard',
    'smtp_test_recipient' => 'billguard80@gmail.com',

    // Section 2.2: only the LAST TWO DIGITS of the student number, kept PRIVATE.
    // Replace each null with a digit (integer 0..9), based on approved seed table.
    'seed_d1' => 4, // second-to-last digit
    'seed_d2' => 7, // last digit

    // Use a fresh 32-byte key; generate LOCALLY:
    // php -r "echo 'base64:'.base64_encode(random_bytes(32)).PHP_EOL;"
    // Never store this key in Git, email, or screenshots. Back it up securely.
    'encryption_key' => 'base64:zJqvpTGPmGN9r0j0ojoB4YdRJoP4E3Vy/JvvmsfSog0=',

    // RA 10173: real data-protection contact and an HONEST, implemented retention policy.
    'privacy_contact' => 'jerald.fuertes@csucc.edu.ph',
    'privacy_retention' => 'For this local classroom prototype, account data remains in the MySQL database until manually deleted by the project administrator. Automatic deletion is not implemented.',
];
