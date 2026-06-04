@echo off
setlocal

color 0B
cls

echo.
echo ============================================================
echo   El Quinto Antojo - Instalador
echo ============================================================
echo.

cd /d "%~dp0"

REM ============================================================
REM  PASO 1: Verificar Node.js
REM ============================================================
echo [1/6] Verificando Node.js y npm...
where node >nul 2>nul
if errorlevel 1 (
    color 0C
    echo.
    echo [ERROR] Node.js no esta instalado.
    echo.
    echo   Por favor descargalo desde:
    echo   https://nodejs.org
    echo.
    echo   Instala la version LTS y vuelve a ejecutar este archivo.
    echo.
    pause
    exit /b 1
)

where npm.cmd >nul 2>nul
if errorlevel 1 (
    color 0C
    echo.
    echo [ERROR] npm no esta disponible.
    echo   Reinstala Node.js y marca la opcion de agregarlo al PATH.
    echo.
    pause
    exit /b 1
)

echo [OK] Node.js encontrado:
node --version
npm.cmd --version
echo.

REM ============================================================
REM  PASO 2: Detectar MySQL / XAMPP
REM ============================================================
echo [2/6] Detectando MySQL o XAMPP...
echo.

set "XAMPP_FOUND=0"
set "MYSQL_RUNNING=0"

REM Rutas comunes de XAMPP
if exist "C:\xampp\mysql\bin\mysql.exe"       set "XAMPP_FOUND=1" & set "XAMPP_PATH=C:\xampp"
if exist "C:\xampp2\mysql\bin\mysql.exe"      set "XAMPP_FOUND=1" & set "XAMPP_PATH=C:\xampp2"
if exist "D:\xampp\mysql\bin\mysql.exe"       set "XAMPP_FOUND=1" & set "XAMPP_PATH=D:\xampp"
if exist "C:\wamp\bin\mysql\mysql.exe"        set "XAMPP_FOUND=1" & set "XAMPP_PATH=C:\wamp"

if "%XAMPP_FOUND%"=="1" (
    color 0A
    echo [OK] XAMPP detectado en: %XAMPP_PATH%
    echo.
    echo ============================================================
    echo   IMPORTANTE - Lee esto antes de continuar:
    echo ============================================================
    echo.
    echo   Para que el sistema funcione necesitas tener MySQL
    echo   encendido en el Panel de Control de XAMPP.
    echo.
    echo   1. Abre el Panel de Control de XAMPP
    echo   2. Haz clic en "Start" junto a MySQL
    echo   3. El boton se pondra verde con el texto "Running"
    echo   4. Regresa aqui y presiona cualquier tecla para continuar
    echo.
    echo ============================================================
    pause
    echo.

    REM Verificar si MySQL de XAMPP esta corriendo
    "%XAMPP_PATH%\mysql\bin\mysql.exe" -u root -e "SELECT 1;" >nul 2>nul
    if errorlevel 1 (
        color 0E
        echo [ADVERTENCIA] MySQL no esta encendido en XAMPP.
        echo.
        echo   Por favor abre el Panel de Control de XAMPP,
        echo   haz clic en START junto a MySQL, espera a que
        echo   diga "Running" y luego presiona cualquier tecla.
        echo.
        pause
        echo.
    ) else (
        echo [OK] MySQL de XAMPP esta corriendo correctamente.
        echo.
    )

    REM Configuracion automatica para XAMPP
    set "DB_HOST=localhost"
    set "DB_PORT=3306"
    set "DB_USER=root"
    set "DB_PASSWORD="
    set "DB_NAME=el_quinto_antojo"
    set "BACKEND_PORT=5001"

    echo [INFO] Configuracion de base de datos detectada automaticamente:
    echo   Host:     localhost
    echo   Puerto:   3306
    echo   Usuario:  root
    echo   Password: (sin contrasena - configuracion XAMPP por defecto)
    echo   Base de datos: el_quinto_antojo
    echo.

    set "CUSTOM_DB=N"
    set /p CUSTOM_DB_INPUT=¿Tu XAMPP tiene contrasena en MySQL? (S/N) [N]: 
    if not "%CUSTOM_DB_INPUT%"=="" set "CUSTOM_DB=%CUSTOM_DB_INPUT%"

    if /I "%CUSTOM_DB%"=="S" (
        set /p DB_PASSWORD=Escribe la contrasena de MySQL en XAMPP: 
    )

) else (
    REM XAMPP no encontrado - preguntar configuracion manual
    color 0E
    echo [INFO] XAMPP no detectado. Buscando MySQL instalado...
    echo.

    REM Verificar si MySQL esta en el PATH
    where mysql >nul 2>nul
    if not errorlevel 1 (
        echo [OK] MySQL encontrado en el sistema.
    ) else (
        echo [ADVERTENCIA] No se encontro MySQL ni XAMPP.
        echo.
        echo   Opciones recomendadas:
        echo   - Instala XAMPP desde: https://www.apachefriends.org
        echo   - Instala MySQL desde:  https://dev.mysql.com/downloads/
        echo.
        echo   Si ya tienes MySQL instalado pero no se detecto,
        echo   puedes continuar con la configuracion manual.
        echo.
        pause
        echo.
    )

    echo [2/6] Configurando base de datos y login...
    echo.
    set "AUTO_CONFIG=S"
    set /p AUTO_CONFIG_INPUT=¿Deseas usar la configuracion recomendada por defecto? (S/N) [S]: 
    if not "%AUTO_CONFIG_INPUT%"=="" set "AUTO_CONFIG=%AUTO_CONFIG_INPUT%"

    if /I "%AUTO_CONFIG%"=="S" (
        set "DB_HOST=localhost"
        set "DB_PORT=3306"
        set "DB_USER=root"
        set "DB_PASSWORD="
        set "DB_NAME=el_quinto_antojo"
        set "BACKEND_PORT=5001"
        echo Usando configuracion por defecto.
    ) else (
        set "DB_HOST=localhost"
        set /p DB_HOST_INPUT=Host MySQL [localhost]: 
        if not "%DB_HOST_INPUT%"=="" set "DB_HOST=%DB_HOST_INPUT%"

        set "DB_PORT=3306"
        set /p DB_PORT_INPUT=Puerto MySQL [3306]: 
        if not "%DB_PORT_INPUT%"=="" set "DB_PORT=%DB_PORT_INPUT%"

        set "DB_USER=root"
        set /p DB_USER_INPUT=Usuario MySQL [root]: 
        if not "%DB_USER_INPUT%"=="" set "DB_USER=%DB_USER_INPUT%"

        set "DB_PASSWORD="
        set /p DB_PASSWORD=Contrasena MySQL [dejar vacio si no tiene]: 

        set "DB_NAME=el_quinto_antojo"
        set /p DB_NAME_INPUT=Nombre base de datos [el_quinto_antojo]: 
        if not "%DB_NAME_INPUT%"=="" set "DB_NAME=%DB_NAME_INPUT%"

        set "BACKEND_PORT=5001"
        set /p BACKEND_PORT_INPUT=Puerto backend [5001]: 
        if not "%BACKEND_PORT_INPUT%"=="" set "BACKEND_PORT=%BACKEND_PORT_INPUT%"
    )
)

REM Configurar credenciales del sistema (siempre)
echo.
echo Configurando credenciales de acceso al sistema...
set "ADMIN_USER=admin"
set "ADMIN_PASSWORD=1234"
set /p ADMIN_USER_INPUT=Usuario del sistema [admin]: 
if not "%ADMIN_USER_INPUT%"=="" set "ADMIN_USER=%ADMIN_USER_INPUT%"
set /p ADMIN_PASSWORD_INPUT=Contrasena del sistema [1234]: 
if not "%ADMIN_PASSWORD_INPUT%"=="" set "ADMIN_PASSWORD=%ADMIN_PASSWORD_INPUT%"

echo.

REM ============================================================
REM  Guardar .env
REM ============================================================
powershell -NoProfile -ExecutionPolicy Bypass -Command "$lines = @('# Base de Datos MySQL','DB_HOST=' + $env:DB_HOST,'DB_USER=' + $env:DB_USER,'DB_PASSWORD=' + $env:DB_PASSWORD,'DB_NAME=' + $env:DB_NAME,'DB_PORT=' + $env:DB_PORT,'','# Servidor','PORT=' + $env:BACKEND_PORT,'NODE_ENV=development','','# Login','ADMIN_USER=' + $env:ADMIN_USER,'ADMIN_PASSWORD=' + $env:ADMIN_PASSWORD); Set-Content -LiteralPath 'backend\.env' -Value $lines -Encoding UTF8"
if errorlevel 1 (
    color 0C
    echo [ERROR] No se pudo crear backend\.env
    pause
    exit /b 1
)
echo [OK] Archivo de configuracion creado.
echo.

REM ============================================================
REM  PASO 3: Instalar dependencias frontend
REM ============================================================
echo [3/6] Instalando dependencias del frontend...
call npm.cmd install
if errorlevel 1 (
    color 0C
    echo [ERROR] Fallo npm install en la carpeta principal.
    pause
    exit /b 1
)
echo.

REM ============================================================
REM  PASO 4: Instalar dependencias backend
REM ============================================================
echo [4/6] Instalando dependencias del backend...
cd backend
call npm.cmd install
if errorlevel 1 (
    color 0C
    echo [ERROR] Fallo npm install en backend.
    pause
    exit /b 1
)

REM ============================================================
REM  PASO 5: Preparar base de datos
REM ============================================================
echo.
echo [5/6] Preparando base de datos MySQL...
node setup-database.js
if errorlevel 1 (
    color 0E
    echo.
    echo [ADVERTENCIA] No se pudo preparar la base de datos automaticamente.
    echo.
    if "%XAMPP_FOUND%"=="1" (
        echo   Asegurate de que MySQL este encendido en el Panel de XAMPP
        echo   (el boton debe decir "Running" en verde).
    ) else (
        echo   Revisa que MySQL este encendido y que usuario/contrasena sean correctos.
    )
    echo.
    echo   Tambien puedes importar manualmente: backend\database.sql
    echo.
    pause
    exit /b 1
)

cd ..

REM ============================================================
REM  PASO 6: Compilar frontend
REM ============================================================
echo.
echo [6/6] Compilando frontend...
call npm.cmd run build
if errorlevel 1 (
    color 0E
    echo.
    echo [ADVERTENCIA] La instalacion termino pero el build fallo.
    echo Puedes intentar ejecutar El Quinto Antojo.exe y revisar el error.
    echo.
    pause
    exit /b 1
)

REM ============================================================
REM  INSTALACION COMPLETA
REM ============================================================
color 0A
echo.
echo ============================================================
echo   Instalacion completada correctamente
echo ============================================================
echo.
echo   Frontend:   http://localhost:5174
echo   Backend:    http://localhost:%BACKEND_PORT%
echo   Usuario:    %ADMIN_USER%
echo   Contrasena: %ADMIN_PASSWORD%
echo.
if "%XAMPP_FOUND%"=="1" (
    echo   RECUERDA: Cada vez que uses el sistema, primero abre
    echo   XAMPP y enciende MySQL antes de abrir El Quinto Antojo.
    echo.
)
echo ============================================================
echo.

set "START_NOW=S"
set /p START_NOW_INPUT=¿Deseas iniciar el sistema ahora mismo? (S/N) [S]: 
if not "%START_NOW_INPUT%"=="" set "START_NOW=%START_NOW_INPUT%"

if /I "%START_NOW%"=="S" (
    echo Iniciando el sistema...
    call INICIAR.bat
) else (
    echo.
    echo Instalacion terminada. Para abrir el sistema usa El Quinto Antojo.exe
    echo.
    pause
)

exit /b 0
