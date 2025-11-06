@echo off
REM Safe Git Add Script - Adds files with verification steps
REM This script helps you add files safely before first commit

echo ============================================
echo Safe Git Add Script
echo ============================================
echo.
echo This script will help you add files to git safely.
echo You'll be able to review at each step.
echo.
pause

REM Step 1: Check if git is initialized
if not exist ".git" (
    echo [ERROR] Git repository not initialized!
    echo.
    echo Run: git init
    pause
    exit /b 1
)

echo [OK] Git repository found
echo.

REM Step 2: Verify .gitignore exists
if not exist ".gitignore" (
    echo [WARNING] .gitignore not found!
    echo Creating basic .gitignore...
    REM Create basic .gitignore
    echo # Basic .gitignore > .gitignore
    echo .env >> .gitignore
    echo node_modules/ >> .gitignore
    echo .venv/ >> .gitignore
    echo __pycache__/ >> .gitignore
    echo .next/ >> .gitignore
    echo.
    echo [OK] Basic .gitignore created
    echo.
) else (
    echo [OK] .gitignore found
    echo.
)

REM Step 3: Test that .gitignore works
echo Testing .gitignore...
echo TEST=123 > test.env.tmp
git add test.env.tmp 2>nul
git status test.env.tmp 2>nul | findstr "test.env.tmp" >nul
if %errorlevel% == 0 (
    echo [WARNING] .gitignore may not be working correctly!
    echo test.env.tmp was added to git (it should be ignored)
    git reset test.env.tmp 2>nul
) else (
    echo [OK] .gitignore is working (test.env.tmp was ignored)
)
del test.env.tmp 2>nul
echo.

REM Step 4: Show what will be ignored
echo ============================================
echo Files that will be IGNORED (not added):
echo ============================================
git status --ignored --short 2>nul | findstr /R "\.env node_modules __pycache__ \.venv \.next" | head -n 10
echo ... (showing first 10)
echo.

REM Step 5: Show current status
echo ============================================
echo Current Git Status:
echo ============================================
git status --short
echo.

REM Step 6: Ask for confirmation
echo ============================================
echo Ready to add files?
echo ============================================
echo.
echo This will add:
echo   - Root level files (.gitignore, README, etc.)
echo   - Backend source code (*.py files)
echo   - Frontend source code (app/, components/, lib/)
echo   - Configuration files
echo.
echo This will NOT add:
echo   - .env files (ignored)
echo   - node_modules/ (ignored)
echo   - .venv/ (ignored)
echo   - __pycache__/ (ignored)
echo   - .next/ (ignored)
echo.
set /p confirm="Continue? (Y/N): "
if /i not "%confirm%"=="Y" (
    echo Cancelled.
    pause
    exit /b 0
)

echo.
echo ============================================
echo Step 1: Adding Root Files
echo ============================================
git add .gitignore
git add README.md 2>nul
git add QUICK_START.md 2>nul
git add HOW_TO_START.md 2>nul
git add GIT_REPO_SETUP.md 2>nul
git add WORKING_STATUS.md 2>nul
git add start-*.bat 2>nul
git add *.sql 2>nul
echo [OK] Root files added
echo.

echo ============================================
echo Step 2: Adding Backend Files
echo ============================================
cd backend
git add *.py 2>nul
git add integrations\*.py 2>nul
git add integrations\__init__.py 2>nul
git add requirements.txt 2>nul
git add Dockerfile 2>nul
git add .gitignore 2>nul
git add env.template 2>nul
git add README.md 2>nul
git add *.sql 2>nul
git add package.json 2>nul
git add package-lock.json 2>nul
cd ..
echo [OK] Backend files added
echo.

echo ============================================
echo Step 3: Adding Frontend Files
echo ============================================
cd frontend
git add app\ 2>nul
git add components\ 2>nul
git add lib\ 2>nul
git add public\ 2>nul
git add types\ 2>nul
git add *.json 2>nul
git add *.js 2>nul
git add *.ts 2>nul
git add *.tsx 2>nul
git add Dockerfile* 2>nul
git add .dockerignore 2>nul
git add .gitignore 2>nul
git add env.example 2>nul
git add README.md 2>nul
git add SPECIFICATION_COMPLIANCE.md 2>nul
cd ..
echo [OK] Frontend files added
echo.

echo ============================================
echo Step 4: Verification
echo ============================================
echo.
echo Checking for .env files...
git status --short | findstr ".env" >nul
if %errorlevel% == 0 (
    echo [ERROR] Found .env files in staged files!
    echo.
    git status --short | findstr ".env"
    echo.
    echo Please remove these files before committing!
    pause
    exit /b 1
) else (
    echo [OK] No .env files found
)

echo.
echo Checking for node_modules...
git status --short | findstr "node_modules" >nul
if %errorlevel% == 0 (
    echo [WARNING] Found node_modules in staged files!
    echo.
    git status --short | findstr "node_modules"
    echo.
    echo This should be ignored. Check .gitignore!
) else (
    echo [OK] No node_modules found
)

echo.
echo Checking for __pycache__...
git status --short | findstr "__pycache__" >nul
if %errorlevel% == 0 (
    echo [WARNING] Found __pycache__ in staged files!
    echo.
    git status --short | findstr "__pycache__"
    echo.
    echo This should be ignored. Check .gitignore!
) else (
    echo [OK] No __pycache__ found
)

echo.
echo ============================================
echo Summary
echo ============================================
echo.
echo Files staged for commit:
git status --short | find /c /v ""
echo.
echo Total files:
git ls-files --cached | find /c /v ""
echo.

echo ============================================
echo Review Staged Files
echo ============================================
echo.
set /p review="Review staged files? (Y/N): "
if /i "%review%"=="Y" (
    echo.
    echo Staged files:
    git status --short
    echo.
)

echo.
echo ============================================
echo Next Steps
echo ============================================
echo.
echo Files are now staged. To commit:
echo   git commit -m "Initial commit: OLynk MVP v2.0"
echo.
echo To unstage all files:
echo   git reset
echo.
echo To see what will be committed:
echo   git status
echo.
pause

