@echo off
setlocal
cd /d "%~dp0"
if exist "%~dp0node.exe" (
  "%~dp0node.exe" "%~dp0node-agent.mjs" %*
) else (
  node "%~dp0node-agent.mjs" %*
)
if errorlevel 1 pause
