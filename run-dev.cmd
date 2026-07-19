@echo off
setlocal
set "PORTABLE_NODE=C:\Users\Fatass\AppData\Local\Temp\codex-netlify\node-v24.18.0-win-x64"
if exist "%PORTABLE_NODE%\node.exe" set "PATH=%PORTABLE_NODE%;%PATH%"
if not exist node_modules\next\dist\bin\next call npm.cmd install
call npm.cmd run dev

