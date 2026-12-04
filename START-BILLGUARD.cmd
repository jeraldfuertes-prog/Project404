@echo off
title BillGuard Defense Launcher
cd /d "%~dp0"
echo ==========================================
echo   BillGuard - Local Defense Launcher
echo ==========================================
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\start-defense.ps1"
if errorlevel 1 (
    echo.
    echo Setup did not complete. Read docs\DEFENSE_DAY_SETUP.md
    pause
)
