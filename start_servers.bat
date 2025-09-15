@echo off
echo Starting Interactive Geospatial Analysis Dashboard...
echo Multi-State Spatial Analysis & Urban Planning
echo.

echo Starting Backend Server...
start "Backend Server" cmd /k "cd backend && python main.py"

echo Waiting for backend to start...
timeout /t 5 /nobreak > nul

echo Starting Frontend Server...
start "Frontend Server" cmd /k "cd frontend && npm start"

echo.
echo Both servers are starting...
echo Backend: http://localhost:8000
echo Frontend: http://localhost:3000
echo.
echo Features Available:
echo - Multi-State Spatial Analysis (10 Indian states)
echo - Urban Planning Suitability Assessment
echo - Buffer Zone, Hotspot, and Density Analysis
echo - Polygon-based Region Analysis
echo - Real-time Disaster Data Integration
echo.
echo Press any key to exit...
pause > nul