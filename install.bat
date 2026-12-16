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
if not exist "printer-config.json" (
 echo Printer configuration was not saved.
 pause
 exit /b 1
)
powershell -NoProfile -ExecutionPolicy Bypass -Command "$p=(Get-Location).Path; $startup=[Environment]::GetFolderPath('Startup'); $bat=Join-Path $startup 'Banfsag-Auto-Printer.bat'; $content='@echo off'+[Environment]::NewLine+'cd /d ""'+$p+'""'+[Environment]::NewLine+'start """" /min ""'+$p+'\.venv\Scripts\pythonw.exe"" ""'+$p+'\windows-printer\printer_agent.py""'; Set-Content -LiteralPath $bat -Value $content -Encoding ASCII"
if errorlevel 1 (
 echo Could not configure automatic startup.
 pause
 exit /b 1
)
echo.
echo Setup complete. Printer agent will start when you sign in to Windows.
pause
