@echo off
REM Dois cliques aqui sobem o projeto inteiro (API + app web) e abrem o navegador.
REM Precisa de Node.js 20+ e Java 21+. Para encerrar, feche esta janela ou aperte Ctrl+C.
cd /d "%~dp0"
title Meio a Meio do Carlinho

where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo  [ERRO] Node.js nao encontrado. Instale com:  winget install OpenJS.NodeJS.LTS
  echo.
  pause
  exit /b 1
)

node scripts\dev.mjs
if errorlevel 1 pause
