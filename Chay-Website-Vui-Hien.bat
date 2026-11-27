@echo off
chcp 65001 >nul
set "PATH=C:\Program Files\nodejs;%PATH%"
cd /d "%~dp0"
echo ====================================================
echo   RAP CUOI VUI HIEN - EDITORIAL LUXURY WEBSITE
echo   Dang khoi dong may chu tai http://localhost:3000
echo   Trang Quan tri CMS:       http://localhost:3000/admin (PIN: 2026)
echo ====================================================
start "" "http://localhost:3000"
call npm.cmd run dev
pause
