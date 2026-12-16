@echo off
cd /d "%~dp0"
if exist ".venv\Scripts\python.exe" (
  ".venv\Scripts\python.exe" viewer.py
) else (
  python viewer.py
)
if errorlevel 1 pause
