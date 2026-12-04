# BillGuard: safe Windows defense launcher.
# Run from the repository root:
# powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\start-defense.ps1
# Add -CheckOnly to verify prerequisites without starting the web server.
[CmdletBinding()]
param(
    [ValidateRange(1024, 65535)]
    [int]$Port = 8000,
    [string]$PhpPath = '',
    [switch]$CheckOnly
)

$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
Set-Location $root

function Stop-Setup([string]$message) {
    Write-Host ('[NOT READY] ' + $message) -ForegroundColor Yellow
    Write-Host 'See docs\DEFENSE_DAY_SETUP.md for the setup instructions.'
    exit 1
}
function Run-Check([string]$description, [string[]]$arguments) {
    Write-Host ('=== ' + $description + ' ===') -ForegroundColor Cyan
    & $script:php @arguments
    if ($LASTEXITCODE -ne 0) {
        Stop-Setup ($description + ' failed. Fix the reported item before presenting.')
    }
}

Write-Host 'BillGuard defense-day environment check' -ForegroundColor Cyan
if ($PhpPath) {
    if (-not (Test-Path -LiteralPath $PhpPath -PathType Leaf)) {
        Stop-Setup ('PHP executable not found: ' + $PhpPath)
    }
    $php = (Resolve-Path -LiteralPath $PhpPath).Path
} else {
    $candidates = @('C:\xampp\php\php.exe', 'D:\php83\php.exe')
    $php = $null
    foreach ($candidate in $candidates) {
        if (Test-Path -LiteralPath $candidate -PathType Leaf) {
            $php = $candidate
            break
        }
    }
    if (-not $php) {
        $command = Get-Command php -ErrorAction SilentlyContinue
        if ($command) { $php = $command.Source }
    }
    if (-not $php) {
        Stop-Setup 'PHP is missing. Install a supported PHP/XAMPP version or pass -PhpPath.'
    }
}

Write-Host ('Using PHP: ' + $php)
if (-not (Test-Path 'backend\config.php' -PathType Leaf)) {
    Stop-Setup 'Missing private backend\config.php. Copy config.sample.php, then fill in local settings privately.'
}
if (-not (Test-Path 'backend\vendor\autoload.php' -PathType Leaf)) {
    Stop-Setup 'PHPMailer is missing. Install Composer, then run: composer install --working-dir=backend'
}
if (-not (Test-Path 'frontend\login.php' -PathType Leaf)) {
    Stop-Setup 'Missing frontend\login.php. Run this script from a complete Project404 clone.'
}

Run-Check 'PHP version and required extensions' @('backend/scripts/check_setup.php', '--php-only')
Run-Check 'Registration, CAPTCHA, OTP and database configuration' @('backend/scripts/check_phase2.php')
Run-Check 'Bills, payments and database schema' @('backend/scripts/check_dashboard.php')
Run-Check 'AES-256 configuration' @('backend/scripts/check_utility_encryption.php')
Run-Check 'Authentication PHP syntax' @('-l', 'backend/php/auth.php')
Run-Check 'Registration PHP syntax' @('-l', 'backend/php/registration.php')
Run-Check 'Login page PHP syntax' @('-l', 'frontend/login.php')

Write-Host '[READY] Local checks passed. Email delivery still needs an inbox test.' -ForegroundColor Green
if ($CheckOnly) { exit 0 }

$url = 'http://127.0.0.1:' + $Port + '/login.php'
Write-Host ('Open this URL in a browser: ' + $url) -ForegroundColor Green
Write-Host 'Keep this terminal open while presenting. Press Ctrl+C to stop.' -ForegroundColor Cyan
& $php -S ('127.0.0.1:' + $Port) -t (Join-Path $root 'frontend')
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
