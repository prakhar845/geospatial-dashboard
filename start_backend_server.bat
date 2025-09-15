@echo off
echo Starting Geospatial Dashboard Backend Server...
echo.

REM Navigate to the backend directory
cd /d "C:\Users\HP\Desktop\Self-Projects\last_project\backend"

REM Activate virtual environment
call "C:\Users\HP\Desktop\Self-Projects\last_project\venv\Scripts\activate.bat"

REM Start the backend server
echo Starting FastAPI server on http://localhost:8000
echo Press Ctrl+C to stop the server
echo.
python main.py

pause
