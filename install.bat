@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"
where py >nul 2>&1
if errorlevel 1 (
 echo Python 3.11+ is required. Install from https://www.python.org/downloads/windows/
 pause
 exit /b 1
)
if not exist ".venv\Scripts\python.exe" py -3 -m venv .venv
call .venv\Scripts\activate.bat
python -m pip install --upgrade pip
pip install -r windows-printer\requirements-windows.txt
if errorlevel 1 (
 echo Failed to install printer dependencies.
 pause
 exit /b 1
)
python windows-printer\printer_agent.py --setup
if errorlevel 1 (
 pause
 exit /b 1
)
if not exist "windows-printer\printer-config.json" (
 echo Printer configuration was not saved.
 pause
 exit /b 1
)
powershell -NoProfile -ExecutionPolicy Bypass -Command "$startup=[Environment]::GetFolderPath('Startup'); $shortcut=(New-Object -ComObject WScript.Shell).CreateShortcut((Join-Path $startup 'Banfsag Auto Printer.lnk')); $shortcut.TargetPath=(Join-Path (Get-Location).Path '.venv\Scripts\pythonw.exe'); $shortcut.Arguments='""windows-printer\printer_agent.py""'; $shortcut.WorkingDirectory=(Get-Location).Path; $shortcut.WindowStyle=7; $shortcut.Save()"
if errorlevel 1 (
 echo Could not configure automatic startup.
 pause
 exit /b 1
)
echo.
echo Setup complete. Printer agent will start automatically when you sign in to Windows.
pause
