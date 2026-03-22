@echo off
title TrafficCoPilot - Starting All Services
color 0A

echo ============================================
echo   TrafficCoPilot - AI Traffic Dashboard
echo   Starting all services...
echo ============================================
echo.

cd /d "%~dp0"

:: Kill any existing processes on ports 3000 and 8000
echo [1/4] Cleaning up old processes...
taskkill /F /IM node.exe >nul 2>&1
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :8000 ^| findstr LISTENING') do taskkill /F /PID %%a >nul 2>&1
timeout /t 2 /nobreak >nul

:: Start YOLO server (Python FastAPI on port 8000)
echo [2/4] Starting YOLO Detection Server (port 8000)...
start "YOLO Server" cmd /k "cd /d "%~dp0" && color 0C && title YOLO Server (port 8000) && yolo_win_env\Scripts\python.exe yolo_server.py"

:: Wait for YOLO model to load
echo       Waiting for YOLO model to load...
timeout /t 10 /nobreak >nul

:: Start Next.js dev server (port 3000)
echo [3/4] Starting Next.js Dashboard (port 3000)...
start "Next.js Server" cmd /k "cd /d "%~dp0" && color 0B && title Next.js Server (port 3000) && npm run dev"

:: Wait for Next.js to compile
echo       Waiting for Next.js to compile...
timeout /t 8 /nobreak >nul

:: Open browser
echo [4/4] Opening TrafficCoPilot in browser...
start http://localhost:3000/dashboard

echo.
echo ============================================
echo   All services started!
echo   Dashboard: http://localhost:3000/dashboard
echo   Upload:    http://localhost:3000/upload
echo   YOLO API:  http://localhost:8000/health
echo ============================================
echo.
echo   You can close this window.
echo   To stop: close the YOLO and Next.js windows.
echo.
pause
