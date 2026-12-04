@echo off
REM Chay AI CORP Engine tren Windows. Can Node >= 22 (https://nodejs.org) va Google Chrome.
cd /d "%~dp0"
where node >nul 2>nul || (echo [LOI] Chua cai Node. Tai tai https://nodejs.org roi chay lai. & pause & exit /b 1)
echo === AI CORP ENGINE (Windows) ===
node engine\engine.mjs
pause
