@echo off
cd /d "%~dp0"
echo.
echo ========================================
echo        PRATEAR - SITE LOCAL
echo ========================================
echo.
if not exist node_modules (
  echo Instalando dependencias pela primeira vez...
  call npm install
  if errorlevel 1 (
    echo.
    echo ERRO: a instalacao falhou.
    pause
    exit /b 1
  )
)
echo.
echo Iniciando o site em http://localhost:3000
start "" http://localhost:3000
call npm run dev
pause
