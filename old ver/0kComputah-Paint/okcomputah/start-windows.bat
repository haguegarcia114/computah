@echo off
cd /d "%~dp0"
echo Starting 0kComputah on http://localhost:8000  (close this window to stop)
start "" http://localhost:8000/
python -m http.server 8000 2>nul || py -m http.server 8000
pause
