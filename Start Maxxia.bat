@echo off
cd /d "%~dp0"
where py >nul 2>nul
if errorlevel 1 (python tools\preview_pages.py 8000) else (py -3 tools\preview_pages.py 8000)
pause
