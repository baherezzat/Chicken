@echo off
chcp 65001 >nul
cd /d "%~dp0"
where py >nul 2>&1
if errorlevel 1 (
 echo يلزم تثبيت Python 3.11 أو أحدث من https://www.python.org/downloads/windows/
 pause
 exit /b 1
)
py -3 -m venv .venv
call .venv\Scripts\activate.bat
python -m pip install --upgrade pip
pip install -r requirements.txt
python printer_agent.py --setup
if errorlevel 1 pause
