@echo off
REM ============================================
REM Metal Sheets Management System - Cleanup Script
REM ============================================

echo.
echo ========================================
echo    Project Cleanup Utility
echo ========================================
echo.

:MENU
echo Select cleanup option:
echo.
echo [1] Clean build artifacts (dist folder)
echo [2] Clean node_modules cache
echo [3] Full clean (dist + node_modules)
echo [4] Rebuild project
echo [5] Full clean + rebuild
echo [6] Open database cleanup page
echo [7] Exit
echo.
set /p choice="Enter your choice (1-7): "

if "%choice%"=="1" goto CLEAN_DIST
if "%choice%"=="2" goto CLEAN_NODE_MODULES
if "%choice%"=="3" goto FULL_CLEAN
if "%choice%"=="4" goto REBUILD
if "%choice%"=="5" goto FULL_CLEAN_REBUILD
if "%choice%"=="6" goto OPEN_DB_CLEANUP
if "%choice%"=="7" goto EXIT
goto MENU

:CLEAN_DIST
echo.
echo Cleaning build artifacts (dist folder)...
if exist dist (
    rmdir /s /q dist
    echo [OK] dist folder removed
) else (
    echo [INFO] dist folder does not exist
)
echo.
pause
goto MENU

:CLEAN_NODE_MODULES
echo.
echo Cleaning node_modules...
echo WARNING: This will delete node_modules folder!
set /p confirm="Are you sure? (Y/N): "
if /i "%confirm%"=="Y" (
    if exist node_modules (
        echo Removing node_modules...
        rmdir /s /q node_modules
        echo [OK] node_modules removed
        echo.
        echo Run 'npm install' to reinstall dependencies
    ) else (
        echo [INFO] node_modules folder does not exist
    )
) else (
    echo [CANCELLED] Operation cancelled
)
echo.
pause
goto MENU

:FULL_CLEAN
echo.
echo Full clean: removing dist and node_modules...
echo WARNING: This will delete both dist and node_modules!
set /p confirm="Are you sure? (Y/N): "
if /i "%confirm%"=="Y" (
    if exist dist (
        rmdir /s /q dist
        echo [OK] dist removed
    )
    if exist node_modules (
        rmdir /s /q node_modules
        echo [OK] node_modules removed
    )
    echo.
    echo [DONE] Full clean completed
    echo Run 'npm install' to reinstall dependencies
) else (
    echo [CANCELLED] Operation cancelled
)
echo.
pause
goto MENU

:REBUILD
echo.
echo Rebuilding project...
call npm run build
echo.
if %ERRORLEVEL% EQU 0 (
    echo [OK] Build completed successfully
) else (
    echo [ERROR] Build failed
)
echo.
pause
goto MENU

:FULL_CLEAN_REBUILD
echo.
echo Full clean + rebuild...
echo WARNING: This will delete dist, node_modules, and rebuild!
set /p confirm="Are you sure? (Y/N): "
if /i "%confirm%"=="Y" (
    echo.
    echo Step 1: Cleaning...
    if exist dist rmdir /s /q dist
    if exist node_modules rmdir /s /q node_modules
    echo [OK] Cleanup complete

    echo.
    echo Step 2: Installing dependencies...
    call npm install

    echo.
    echo Step 3: Building project...
    call npm run build

    echo.
    if %ERRORLEVEL% EQU 0 (
        echo [SUCCESS] Full clean and rebuild completed!
    ) else (
        echo [ERROR] Build failed
    )
) else (
    echo [CANCELLED] Operation cancelled
)
echo.
pause
goto MENU

:OPEN_DB_CLEANUP
echo.
echo Opening database cleanup page...
echo.
echo The cleanup page will open in your default browser.
echo Use it to clear localStorage and IndexedDB data.
echo.
start http://localhost:5173/clear-database.html
echo.
echo NOTE: Make sure the dev server is running!
echo If not, run 'npm run dev' in another terminal first.
echo.
pause
goto MENU

:EXIT
echo.
echo Exiting cleanup utility...
echo.
exit /b 0
