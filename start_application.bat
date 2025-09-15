@echo off
echo ========================================
echo Interactive Geospatial Analysis Dashboard
echo ========================================
echo.

echo Checking Python installation...
python --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Python is not installed or not in PATH
    echo Please install Python 3.8+ and try again
    pause
    exit /b 1
)

echo Checking Node.js installation...
node --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js is not installed or not in PATH
    echo Please install Node.js 16+ and try again
    pause
    exit /b 1
)

echo.
echo Setting up virtual environment...
if not exist "venv" (
    echo Creating virtual environment...
    python -m venv venv
    if errorlevel 1 (
        echo ERROR: Failed to create virtual environment
        pause
        exit /b 1
    )
)

echo Activating virtual environment...
call venv\Scripts\activate.bat

echo Installing Python dependencies...
pip install -r requirements.txt
if errorlevel 1 (
    echo ERROR: Failed to install Python dependencies
    pause
    exit /b 1
)

echo Installing Node.js dependencies...
cd frontend
call npm install
if errorlevel 1 (
    echo ERROR: Failed to install Node.js dependencies
    pause
    exit /b 1
)
cd ..

echo.
echo Setting up database...
cd backend
python setup_database.py
if errorlevel 1 (
    echo WARNING: Database setup failed. Please check MySQL connection.
    echo Continuing with application startup...
)
cd ..

echo.
echo Starting application...
echo.
echo Backend will start on: http://localhost:8000
echo Frontend will start on: http://localhost:3000
echo API Documentation: http://localhost:8000/docs
echo.
echo Press Ctrl+C to stop the application
echo.

start "Backend Server" cmd /k "cd backend && call ..\venv\Scripts\activate.bat && python main.py"
timeout /t 3 /nobreak >nul

start "Frontend Server" cmd /k "cd frontend && npm start"

echo.
echo Application is starting...
echo Please wait for both servers to fully load.
echo.
echo Once both servers are running, open your browser and go to:
echo http://localhost:3000
echo.
pause
