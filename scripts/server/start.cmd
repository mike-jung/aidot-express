@echo off
"%~dp0runtime\node.exe" "%~dp0app\scripts\server\run.mjs" %*
exit /b %errorlevel%
