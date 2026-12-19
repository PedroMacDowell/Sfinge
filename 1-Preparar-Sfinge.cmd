@echo off
setlocal
cd /d "%~dp0"
title Sfinge - Preparar o projeto
where node >nul 2>nul
if errorlevel 1 (
 echo Instale o Node.js 22.13 ou superior.
 pause
 exit /b 1
)
node sfinge/scripts/preparar.mjs
if errorlevel 1 (
 echo A instalacao nao foi concluida. Verifique as mensagens acima.
 pause
 exit /b 1
)
echo Agora use 2-Iniciar-Sfinge.cmd
pause
