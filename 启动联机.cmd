@echo off
cd /d "%~dp0"
chcp 65001 >nul
where node >nul 2>&1
if errorlevel 1 (
  echo Please install Node.js LTS from https://nodejs.org/ first.
  pause
  exit /b 1
)
node lan.mjs
if errorlevel 1 pause
