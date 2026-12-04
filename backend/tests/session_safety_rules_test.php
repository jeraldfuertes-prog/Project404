<?php
declare(strict_types=1);
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
require_once dirname(__DIR__) . '/php/auth.php';

$checks = 0;
$failed = 0;
function session_rule(bool $pass, string $description): void
{
    global $checks, $failed;
    $checks++;
    echo ($pass ? '[OK]   ' : '[FAIL] ') . $description . PHP_EOL;
    if (!$pass) $failed++;
}

$seed = bg_seed(['seed_d1' => 4, 'seed_d2' => 7]);
if ($seed === null) exit(1);
session_rule(bg_session_duration_seconds($seed) === 30,
    'Fixed session duration is 30 seconds');
session_rule(bg_session_duration_seconds(['d1' => 0]) === 30,
    'Fixed session duration is independent of personal seed');
session_rule(bg_idle_timeout_seconds($seed) === 30,
    'Legacy duration helper returns the same fixed window');
session_rule(bg_session_warning_lead_for_idle_seconds(30) === 15,
    '30-second fixed session warns for the final 15 seconds');
session_rule(bg_session_warning_lead_for_idle_seconds(900) === 15,
    'Longer session examples still cap warning to 15 seconds');
session_rule(bg_session_warning_lead_for_idle_seconds(10) === 0,
    'Very short sessions do not show an immediate warning');
session_rule(bg_session_warning_lead_seconds($seed) === 15,
    'Current fixed session has a 15-second warning');
session_rule(bg_session_remaining_seconds(1000, $seed, 1000) === 30,
    'Fresh verified login has 30 seconds of session life');
session_rule(bg_session_remaining_seconds(1000, $seed, 1014) === 16,
    'Warning hidden with more than 15 seconds remaining');
session_rule(bg_session_remaining_seconds(1000, $seed, 1015) === 15,
    'Warning begins 15 seconds after login');
session_rule(bg_session_remaining_seconds(1000, $seed, 1029) === 1,
    'Session still valid one second before expiry');
session_rule(bg_session_remaining_seconds(1000, $seed, 1030) === 0,
    'PHP rejects the session at exactly 30 seconds');
session_rule(bg_session_remaining_seconds(0, $seed, 1000) === 0,
    'Missing session anchor denies access');
session_rule(bg_session_remaining_seconds(1001, $seed, 1000) === 0,
    'Future-dated session anchor fails closed');
session_rule(bg_session_remaining_seconds(1000, $seed, 1040) === 0,
    'Expired session cannot be recovered without login');

$_SESSION = [];
$token = bg_csrf_token();
session_rule(strlen($token) === 64, 'CSRF token uses 32 random bytes');
session_rule(bg_check_csrf($token), 'Matching CSRF token accepted');
session_rule(!bg_check_csrf(null), 'Absent CSRF token rejected');
session_rule(!bg_check_csrf('incorrect'), 'Incorrect CSRF token rejected');
session_rule(hash_equals(bg_csrf_token(), $token),
    'Repeated token lookup does not rotate legitimate form tokens');

echo PHP_EOL . "{$checks} checks; {$failed} failed." . PHP_EOL;
exit($failed ? 1 : 0);
