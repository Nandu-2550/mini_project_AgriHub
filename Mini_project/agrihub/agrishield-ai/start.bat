@echo off
setlocal enabledelayedexpansion
title AgriHub - App Launcher

echo =======================================================
echo                 AGRIHUB LAUNCHER
echo =======================================================
echo.

:: Detect root repository directory
if exist "%~dp0Mini_project\agrihub\agrishield-ai\backend\server.js" (
    set "PROJECT_DIR=%~dp0Mini_project\agrihub\agrishield-ai"
) else if exist "%~dp0PES_Hack\agrihub\agrishield-ai\backend\server.js" (
    set "PROJECT_DIR=%~dp0PES_Hack\agrihub\agrishield-ai"
) else if exist "%~dp0backend\server.js" (
    set "PROJECT_DIR=%~dp0"
) else (
    echo [ERROR] Could not find the project files.
    echo Please make sure this script is in the project folder.
    pause
    exit /b 1
)

echo [1/3] Checking Node.js environment...
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not found in PATH. Please install Node.js.
    pause
    exit /b 1
)

echo [2/3] Starting Backend Server (Port 5000)...
start "AgriHub - Backend" cmd /k "cd /d "%PROJECT_DIR%\backend" && echo Starting Backend... && npm run dev"

:: Wait 3 seconds for backend to start up
timeout /t 3 /nobreak >nul

echo [3/3] Starting Frontend Server (Port 5176)...
start "AgriHub - Frontend" cmd /k "cd /d "%PROJECT_DIR%\frontend" && echo Starting Frontend... && npm run dev"

:: Wait 2 seconds for Vite to initialize
timeout /t 2 /nobreak >nul

echo.
echo =======================================================
echo   AgriHub is now running!
echo =======================================================
echo.
echo   * Frontend Web App:  http://localhost:5176
echo   * Backend API:       http://localhost:5000
echo   * DB Health Check:   http://localhost:5000/api/health
echo.
echo   Both servers are running in separate terminal windows.
echo   To stop either server, close its respective window or press Ctrl+C.
echo.
echo =======================================================
echo.

set /p OPEN_BROWSER="Open Frontend in your browser now? (Y/N, default Y): "
if /i "%OPEN_BROWSER%"=="" set OPEN_BROWSER=Y
if /i "%OPEN_BROWSER%"=="Y" (
    start http://localhost:5176
)

echo.
echo Press any key to exit this launcher window (servers will stay running)...
pause >nul
