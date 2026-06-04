@echo off
setlocal enabledelayedexpansion

color 0A
cls

echo.
echo ========================================
echo   El Quinto Antojo - Sistema de Venta
echo ========================================
echo.

REM Cambiar al directorio correcto
cd /d "%~dp0"

REM Leer puerto del backend desde .env
set "BACKEND_PORT=5001"
if exist "backend\.env" (
    for /f "usebackq tokens=1,* delims==" %%A in ("backend\.env") do (
        if /I "%%A"=="PORT" set "BACKEND_PORT=%%B"
    )
)

REM ============================================================
REM  AUTO-INICIO DE MYSQL (XAMPP o servicio de Windows)
REM ============================================================
echo [*] Verificando MySQL...

REM Detectar XAMPP
set "XAMPP_PATH="
if exist "C:\xampp\mysql\bin\mysqld.exe"  set "XAMPP_PATH=C:\xampp"
if exist "C:\xampp2\mysql\bin\mysqld.exe" set "XAMPP_PATH=C:\xampp2"
if exist "D:\xampp\mysql\bin\mysqld.exe"  set "XAMPP_PATH=D:\xampp"

if not "%XAMPP_PATH%"=="" (
    REM Verificar si MySQL ya esta corriendo
    "%XAMPP_PATH%\mysql\bin\mysql.exe" -u root -e "SELECT 1;" >nul 2>nul
    if errorlevel 1 (
        echo [*] Encendiendo MySQL de XAMPP automaticamente...
        REM Intentar encender como servicio de Windows primero
        net start mysql >nul 2>nul
        if errorlevel 1 (
            REM Si no es servicio, encender directamente
            start /b "" "%XAMPP_PATH%\mysql\bin\mysqld.exe" --defaults-file="%XAMPP_PATH%\mysql\bin\my.ini"
        )
        REM Esperar a que MySQL arranque
        echo [*] Esperando que MySQL inicie...
        timeout /t 4 /nobreak >nul
        REM Verificar de nuevo
        "%XAMPP_PATH%\mysql\bin\mysql.exe" -u root -e "SELECT 1;" >nul 2>nul
        if errorlevel 1 (
            color 0E
            echo.
            echo [ADVERTENCIA] MySQL no pudo iniciarse automaticamente.
            echo.
            echo   Por favor abre el Panel de Control de XAMPP
            echo   y haz clic en START junto a MySQL.
            echo   Luego presiona cualquier tecla para continuar.
            echo.
            pause
        ) else (
            echo [OK] MySQL de XAMPP iniciado correctamente.
        )
    ) else (
        echo [OK] MySQL ya esta corriendo.
    )
) else (
    REM Sin XAMPP: intentar encender servicio MySQL de Windows
    sc query MySQL >nul 2>nul
    if not errorlevel 1 (
        net start MySQL >nul 2>nul
        echo [OK] Servicio MySQL iniciado.
    ) else (
        sc query mysql >nul 2>nul
        if not errorlevel 1 (
            net start mysql >nul 2>nul
            echo [OK] Servicio MySQL iniciado.
        ) else (
            echo [OK] MySQL ya activo o gestionado externamente.
        )
    )
)

echo.

REM ============================================================
REM  Limpiar puertos anteriores
REM ============================================================
echo [*] Limpiando puertos anteriores...
for /f "tokens=5" %%a in ('netstat -ano ^| find ":%BACKEND_PORT%"') do (
    taskkill /pid %%a /f 2>nul
)
for /f "tokens=5" %%a in ('netstat -ano ^| find ":5173"') do (
    taskkill /pid %%a /f 2>nul
)
for /f "tokens=5" %%a in ('netstat -ano ^| find ":5174"') do (
    taskkill /pid %%a /f 2>nul
)

timeout /t 1 /nobreak >nul

REM ============================================================
REM  Iniciar Backend y Frontend
REM ============================================================
echo [+] Iniciando Backend...
cd backend
start /b "" cmd /c "npm run dev"
timeout /t 3 /nobreak >nul

cd ..
echo [+] Iniciando Frontend...
start /b "" cmd /c "set VITE_API_URL=http://localhost:%BACKEND_PORT%/api&& npm run dev -- --port 5174"
timeout /t 4 /nobreak >nul

echo.
echo ========================================
echo   Sistema iniciado correctamente!
echo ========================================
echo.
echo [+] Backend:  http://localhost:%BACKEND_PORT%
echo [+] Frontend: http://localhost:5174
echo.
echo [*] Abriendo en 3 segundos...
echo.

timeout /t 3 /nobreak >nul

REM Abrir en modo aplicacion de escritorio
start msedge --app=http://localhost:5174

echo.
echo [OK] El sistema esta listo para usar!
echo [OK] Credenciales: admin / 1234
echo.
echo Para apagar el sistema presione cualquier tecla aqui...
pause >nul

exit /b
