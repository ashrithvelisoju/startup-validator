@echo off
REM Setup script for Startup Validator
REM Run this file in the startup-validator directory

echo Creating directory structure...

md app 2>nul
md app\api 2>nul
md app\api\ideas 2>nul
md "app\api\ideas\[id]" 2>nul
md app\dashboard 2>nul
md app\ideas 2>nul
md "app\ideas\[id]" 2>nul
md components 2>nul
md lib 2>nul
md lib\models 2>nul
md public 2>nul

echo Directory structure created!
echo.
echo Now run: npm install
echo Then run: npm run dev
