@echo off
title FarmBid Launcher
echo ===============================================
echo   Starting FarmBid Auction Marketplace...
echo ===============================================
echo.

where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not installed or not in PATH.
    echo Please install Node.js LTS from https://nodejs.org/ and try again.
    pause
    exit /b 1
)

cd /d "%~dp0"

:: Verify server folder exists
if not exist "server\src\index.js" (
    echo [ERROR] Could not find "server\src\index.js".
    echo Please place this file directly inside your "farm bid" folder next to "client" and "server".
    pause
    exit /b 1
)

:: Remove stale PGlite lock file if present
if exist "server\data\farmbid_pg\postmaster.pid" (
    del /f /q "server\data\farmbid_pg\postmaster.pid" >nul 2>nul
)

:: Install server dependencies if missing
if not exist "server\node_modules" (
    echo Installing server dependencies...
    cd /d "%~dp0server"
    call npm install
    cd /d "%~dp0"
)

:: Open FarmBid in your default browser after 3 seconds
start "" cmd /c "timeout /t 3 /nobreak >nul && start http://localhost:5050"

:: Start the server (serves both the backend API and built React frontend)
cd /d "%~dp0server"
echo Server running at http://localhost:5050
echo Keep this window open while using FarmBid.
echo.
node src/index.js
pause