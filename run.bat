@echo off
setlocal
cd /d "%~dp0"

echo ========================================================
echo   MARSIS - Mars Mission Research ^& Intelligence System
echo ========================================================

if not exist ".env" (
    if exist ".env.example" (
        copy ".env.example" ".env" >nul
        echo [MARSIS] Created .env from .env.example
    )
)

if exist ".venv\Scripts\python.exe" (
    set PYTHON_EXE=.venv\Scripts\python.exe
) else (
    set PYTHON_EXE=python
)

echo [MARSIS] Using Python: %PYTHON_EXE%
echo [MARSIS] Backend API: http://localhost:8000/docs
echo [MARSIS] Frontend UI: http://localhost:3000
echo.

%PYTHON_EXE% run.py %*
pause
