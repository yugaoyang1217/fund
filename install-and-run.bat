@echo off
cd /d "%~dp0backend"
echo Installing dependencies...
call npm install
if errorlevel 1 (
    echo Failed to install dependencies
    pause
    exit /b 1
)
echo Dependencies installed successfully!
echo.
echo Starting server...
node server.js
pause
