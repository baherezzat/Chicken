@echo off
chcp 65001 >nul
cd /d "%~dp0"
where py >nul 2>&1
if errorlevel 1 (
 echo Python 3.11+ is required. Install from https://www.python.org/downloads/windows/
 pause
 exit /b 1
)
py -3 -m venv .venv
call .venv\Scripts\activate.bat
python -m pip install --upgrade pip
pip install -r windows-printer\requirements-windows.txt
python windows-printer\printer_agent.py --setup
if errorlevel 1 pause
