@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ====================================================
echo   CAP NHAT WEBSITE RAP CUOI VUI HIEN LEN GITHUB & VERCEL
echo ====================================================
git add .
git commit -m "Cap nhat noi dung va hinh anh website Vui Hien"
git push origin main
echo.
echo [HOAN TAT] Da day len GitHub! Vercel se tu dong cap nhat link web sau ~1 phut.
pause
