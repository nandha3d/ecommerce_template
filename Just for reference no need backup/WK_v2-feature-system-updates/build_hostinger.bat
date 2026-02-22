@echo off
setlocal enabledelayedexpansion

echo.
echo ============================================
echo   WaferKings - Hostinger Production Build
echo   V3 - Split Structure (core/app) + Installer
echo ============================================
echo.

:: Set timestamp for folder name
for /f "tokens=2 delims==" %%I in ('wmic os get localdatetime /format:list') do set datetime=%%I
set TIMESTAMP=%datetime:~0,8%_%datetime:~8,6%
set DEPLOY_DIR=hostinger_deploy_%TIMESTAMP%

echo [1/10] Creating deployment directory: %DEPLOY_DIR%
if exist "%DEPLOY_DIR%" rmdir /s /q "%DEPLOY_DIR%"
mkdir "%DEPLOY_DIR%"
mkdir "%DEPLOY_DIR%\core"
mkdir "%DEPLOY_DIR%\app"

:: ============================================
:: BUILD FRONTEND
:: ============================================
echo.
echo [2/10] Building React frontend...
cd frontend
call npm run build
if errorlevel 1 (
    echo ERROR: Frontend build failed!
    pause
    exit /b 1
)
cd ..

:: ============================================
:: COPY BACKEND FILES (TO core/)
:: ============================================
echo.
echo [3/10] Copying Laravel backend files to core/...

:: Copy main backend files
xcopy "backend\app" "%DEPLOY_DIR%\core\app\" /E /I /Q /Y
xcopy "backend\bootstrap" "%DEPLOY_DIR%\core\bootstrap\" /E /I /Q /Y
xcopy "backend\config" "%DEPLOY_DIR%\core\config\" /E /I /Q /Y
xcopy "backend\database" "%DEPLOY_DIR%\core\database\" /E /I /Q /Y
xcopy "backend\resources" "%DEPLOY_DIR%\core\resources\" /E /I /Q /Y
xcopy "backend\routes" "%DEPLOY_DIR%\core\routes\" /E /I /Q /Y
xcopy "backend\storage" "%DEPLOY_DIR%\core\storage\" /E /I /Q /Y
xcopy "backend\vendor" "%DEPLOY_DIR%\core\vendor\" /E /I /Q /Y

:: Copy individual files
copy "backend\artisan" "%DEPLOY_DIR%\core\" >nul
copy "backend\composer.json" "%DEPLOY_DIR%\core\" >nul
copy "backend\composer.lock" "%DEPLOY_DIR%\core\" >nul
copy "backend\.gitignore" "%DEPLOY_DIR%\core\" >nul

:: ============================================
:: COPY REACT BUILD TO app/
:: ============================================
echo.
echo [4/10] Copying React build to app/...

:: Copy dist contents to app/
xcopy "frontend\dist" "%DEPLOY_DIR%\app\" /E /I /Q /Y

:: ============================================
:: FIX ASSET PATHS IN INDEX.HTML
:: ============================================
echo.
echo [4.5/10] Fixing asset paths in index.html...

:: Fix /assets/ to /app/assets/ and /images/ to /app/images/
powershell -Command "$f='%DEPLOY_DIR%\app\index.html'; $c=Get-Content $f -Raw; $c=$c -replace 'src=\"/assets/', 'src=\"/app/assets/'; $c=$c -replace 'href=\"/assets/', 'href=\"/app/assets/'; $c=$c -replace '\"/images/', '\"/app/images/'; Set-Content $f $c"

:: ============================================
:: CREATE HOSTINGER-READY INDEX.PHP
:: ============================================
echo.
echo [5/10] Copying Hostinger-ready index.php...
copy "deployment_resources\index.php" "%DEPLOY_DIR%\index.php" >nul

:: ============================================
:: CREATE HOSTINGER-READY .HTACCESS
:: ============================================
echo.
echo [6/10] Copying Hostinger-ready .htaccess...
copy "deployment_resources\.htaccess" "%DEPLOY_DIR%\.htaccess" >nul

:: ============================================
:: UPDATE SPACONTROLLER FOR HOSTINGER
:: ============================================
echo.
echo [7/10] Updating SpaController for Hostinger structure...

:: Update SpaController to point to ../app/index.html from core/
:: base_path() in core returns /path/to/core. We need /path/to/app/index.html
:: So we use base_path('../app/index.html')
powershell -Command "$f='%DEPLOY_DIR%\core\app\Http\Controllers\SpaController.php'; $c=Get-Content $f -Raw; $c=$c -replace \"base_path\('spa/index.html'\)\", \"base_path('../app/index.html')\"; $c=$c -replace \"base_path\('build/index.html'\)\", \"base_path('../app/index.html')\"; $c=$c -replace \"public_path\('app/index.html'\)\", \"base_path('../app/index.html')\"; Set-Content $f $c"

:: ============================================
:: CREATE PRODUCTION .ENV (IN CORE)
:: ============================================
echo.
echo [8/10] Creating production .env file in core/...

:: Generate keys and write .env using PowerShell to avoid batch echo trailing-CR issues
powershell -NoProfile -Command ^
  "$appKey = 'base64:' + [Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Max 256 }));" ^
  "$jwtSecret = [Guid]::NewGuid().ToString().Replace('-', '');" ^
  "$lines = @(" ^
  "  'APP_NAME=\"Pure Grains\"'," ^
  "  'APP_ENV=production'," ^
  "  \"APP_KEY=$appKey\"," ^
  "  'APP_DEBUG=false'," ^
  "  'APP_TIMEZONE=Asia/Kolkata'," ^
  "  'APP_URL=https://puregrains.animazon.in'," ^
  "  ''," ^
  "  'LOG_CHANNEL=single'," ^
  "  'LOG_LEVEL=error'," ^
  "  ''," ^
  "  'DB_CONNECTION=mysql'," ^
  "  'DB_HOST=localhost'," ^
  "  'DB_PORT=3306'," ^
  "  'DB_DATABASE=REPLACE_WITH_DATABASE_NAME'," ^
  "  'DB_USERNAME=REPLACE_WITH_DATABASE_USER'," ^
  "  'DB_PASSWORD=REPLACE_WITH_DATABASE_PASSWORD'," ^
  "  ''," ^
  "  'CACHE_STORE=file'," ^
  "  'SESSION_DRIVER=file'," ^
  "  'QUEUE_CONNECTION=database'," ^
  "  ''," ^
  "  'MAIL_MAILER=smtp'," ^
  "  'MAIL_HOST=smtp.hostinger.com'," ^
  "  'MAIL_PORT=465'," ^
  "  'MAIL_USERNAME='," ^
  "  'MAIL_PASSWORD='," ^
  "  'MAIL_ENCRYPTION=ssl'," ^
  "  'MAIL_FROM_ADDRESS=\"hello@puregrains.animazon.in\"'," ^
  "  'MAIL_FROM_NAME=\"Pure Grains\"'," ^
  "  ''," ^
  "  'RAZORPAY_KEY_ID=rzp_test_SCtZeLvJHObiCH'," ^
  "  'RAZORPAY_KEY_SECRET=A9U9g3YrQmwyPnUrK7Rhkiaq'," ^
  "  'RAZORPAY_WEBHOOK_SECRET='," ^
  "  ''," ^
  "  \"JWT_SECRET=$jwtSecret\"," ^
  "  'JWT_TTL=15'," ^
  "  'JWT_REFRESH_TTL=20160'," ^
  "  ''," ^
  "  'ADMIN_EMAIL=admin@puregrains.animazon.in'," ^
  "  'ADMIN_PASSWORD=REPLACE_WITH_SECURE_PASSWORD'" ^
  ");" ^
  "[IO.File]::WriteAllText('%DEPLOY_DIR%\core\.env', ($lines -join \"`n\"), [Text.Encoding]::UTF8)"

:: ============================================
:: CREATE ROBUST INSTALL.PHP
:: ============================================
echo.
echo [9/10] Copying install.php...
copy "deployment_resources\install.php" "%DEPLOY_DIR%\install.php" >nul

:: ============================================
:: CREATE README
:: ============================================
echo.
echo [10/10] Creating deployment instructions...

setlocal disabledelayedexpansion
(
echo # Hostinger Deployment (V3 - Split Structure^)
echo.
echo ## Structure
echo This build uses a split structure for better security and compatibility:
echo - `core/`: Laravel backend (hidden from public^)
echo - `app/`: React frontend
echo - `index.php`: Entry point
echo.
echo ## Deployment
echo.
echo 1. **Zip ^& Upload**: Upload content to `public_html/puregrains/`
echo 2. **Database**: Create MySQL DB in Hostinger
echo 3. **Config**: Edit `core/.env` with DB credentials
echo 4. **Install**: Run `https://puregrains.animazon.in/install.php?key=puregrains2024`
echo 5. **Steps in Installer**:
echo    - Fix Permissions
echo    - Migrate Database
echo    - Seed Admin
echo    - Optimize
echo    - Fix Storage
echo.
echo 6. **Cleanup**: Delete `install.php` when done.
) > "%DEPLOY_DIR%\README.md"
endlocal

echo.
echo ============================================
echo   BUILD COMPLETE!
echo ============================================
echo.
echo Deployment folder: %DEPLOY_DIR%
echo.
echo NEXT STEPS:
echo 1. Zip the %DEPLOY_DIR% folder
echo 2. Upload to Hostinger public_html/puregrains/
echo 3. Edit core/.env with DB creds
echo 4. Go to site/install.php?key=puregrains2024
echo.
pause
