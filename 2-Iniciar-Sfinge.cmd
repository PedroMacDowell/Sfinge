@echo off
setlocal
cd /d "%~dp0sfinge"
title Sfinge - Servidor local
echo Loja: http://localhost:5173/
echo Painel: http://localhost:5173/admin
echo Mantenha esta janela aberta durante o uso da loja local.
echo.
curl.exe --max-time 3 -fsS http://localhost:5173/api/catalogo 2>nul | findstr /C:"v29-pro" >nul
if not errorlevel 1 (
  start "" "http://localhost:5173/"
  exit /b 0
)
call npm.cmd run dev -- --hostname localhost --port 5173
if errorlevel 1 pause