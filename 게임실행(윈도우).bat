@echo off
chcp 65001 >nul
cd /d "%~dp0"
set "GAME_URL=file:///%~dp0index.html"
set "GAME_URL=%GAME_URL:\=/%"

where msedge >nul 2>nul
if %errorlevel%==0 (
  start "" msedge --app="%GAME_URL%" --window-size=1280,760
  exit /b
)

start "" "%~dp0index.html"
