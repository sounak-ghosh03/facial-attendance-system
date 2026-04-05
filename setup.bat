@echo off
echo ============================================
echo Face Attendance System - Setup
echo ============================================
echo.

echo [1/5] Checking Python 3.11...
py -3.11 --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Python 3.11 not found!
    echo Download from: https://www.python.org/downloads/release/python-3119/
    pause
    exit /b 1
)
echo OK - Python 3.11 found
echo.

echo [2/5] Creating virtual environment...
if exist venv311 (
    echo SKIP - venv311 already exists
) else (
    py -3.11 -m venv venv311
    echo OK - Virtual environment created
)
echo.

echo [3/5] Activating virtual environment...
call venv311\Scripts\activate.bat
echo OK - Activated
echo.

echo [4/5] Installing dependencies...
pip install -r requirements.txt --quiet
if errorlevel 1 (
    echo ERROR: Installation failed!
    pause
    exit /b 1
)
echo OK - Dependencies installed
echo.

echo [5/5] Verifying installation...
python -c "import dlib, face_recognition, cv2; print('OK - All modules working')"
if errorlevel 1 (
    echo ERROR: Module verification failed!
    pause
    exit /b 1
)
echo.

echo ============================================
echo Setup Complete!
echo ============================================
echo.
echo To start the system:
echo.
echo Terminal 1 - Backend:
echo   cd backend
echo   uvicorn main:app --reload
echo.
echo Terminal 2 - Frontend:
echo   cd frontend
echo   npm install
echo   npm run dev
echo.
echo Then open: http://localhost:5173
echo.
pause
