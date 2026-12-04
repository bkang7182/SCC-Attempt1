@echo off
setlocal
pushd "%~dp0" || exit /b 1
node model.mjs --test && node model.mjs
set "result=%errorlevel%"
if "%result%"=="0" echo Results are in "%CD%\results"
popd
pause
exit /b %result%
