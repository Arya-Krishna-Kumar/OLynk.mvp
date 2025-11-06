@echo off
echo ========================================
echo Starting OLynk AI Application
echo ========================================
echo.

echo Starting Backend (Terminal 1)...
start "OLynk Backend" cmd /k "cd backend && python main.py"

timeout /t 3 /nobreak >nul

echo Starting Frontend (Terminal 2)...
start "OLynk Frontend" cmd /k "cd frontend && npm run dev"

echo.
echo ========================================
echo Both services are starting...
echo ========================================
echo.
echo Backend: http://localhost:8000
echo Frontend: http://localhost:3000
echo.
echo Press any key to open in browser...
pause >nul

start http://localhost:3000
