@echo off
echo ============================================
echo   NTPC IT Asset Management System
echo   Starting Backend Server...
echo ============================================
cd /d "%~dp0backend"
if not exist node_modules (
    echo Installing backend dependencies...
    call npm install
)
echo Starting backend on port 5000...
start "NTPC Backend" cmd /k "npm run dev"
timeout /t 4 /nobreak > nul

echo ============================================
echo   Starting Frontend...
echo ============================================
cd /d "%~dp0frontend"
if not exist node_modules (
    echo Installing frontend dependencies...
    call npm install
)
echo Starting frontend on port 3000...
start "NTPC Frontend" cmd /k "npm run dev"
timeout /t 3 /nobreak > nul

echo ============================================
echo   NTPC System Started!
echo   Backend:  http://localhost:5000/api
echo   Frontend: http://localhost:3000
echo ============================================
start "" "http://localhost:3000"
