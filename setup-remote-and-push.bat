@echo off
REM Git Push Setup Script
REM This script helps you add a remote repository and push your code

echo ============================================
echo Git Remote Setup and Push
echo ============================================
echo.

REM Check if git is initialized
if not exist ".git" (
    echo [ERROR] Git repository not initialized!
    echo Run: git init
    pause
    exit /b 1
)

echo [OK] Git repository found
echo.

REM Check if remote already exists
git remote -v >nul 2>&1
if %errorlevel% == 0 (
    echo Current remote repositories:
    git remote -v
    echo.
    set /p add_new="Add another remote? (Y/N): "
    if /i not "!add_new!"=="Y" (
        echo.
        echo Pushing to existing remote...
        git push -u origin main
        if %errorlevel% == 0 (
            echo.
            echo [SUCCESS] Code pushed successfully!
        ) else (
            echo.
            echo [ERROR] Push failed. Check your remote URL and credentials.
        )
        pause
        exit /b 0
    )
)

echo ============================================
echo Repository Hosting Options:
echo ============================================
echo.
echo 1. GitHub (github.com)
echo 2. GitLab (gitlab.com)
echo 3. Bitbucket (bitbucket.org)
echo 4. Custom/Other
echo.
set /p choice="Select option (1-4): "

if "%choice%"=="1" (
    set "host=github.com"
    set "service=GitHub"
) else if "%choice%"=="2" (
    set "host=gitlab.com"
    set "service=GitLab"
) else if "%choice%"=="3" (
    set "host=bitbucket.org"
    set "service=Bitbucket"
) else (
    set "host="
    set "service=Custom"
)

echo.
echo ============================================
echo %service% Repository Setup
echo ============================================
echo.

if "%host%"=="" (
    echo Enter your repository URL:
    echo Example: https://git.example.com/username/repo.git
    echo.
    set /p repo_url="Repository URL: "
) else (
    echo.
    echo First, create a new repository on %service%:
    echo.
    if "%choice%"=="1" (
        echo 1. Go to: https://github.com/new
        echo 2. Repository name: OLYNK_MVP_V02 (or your preferred name)
        echo 3. Choose Public or Private
        echo 4. DO NOT initialize with README, .gitignore, or license
        echo 5. Click "Create repository"
    ) else if "%choice%"=="2" (
        echo 1. Go to: https://gitlab.com/projects/new
        echo 2. Project name: OLYNK_MVP_V02 (or your preferred name)
        echo 3. Choose visibility level
        echo 4. DO NOT initialize with README
        echo 5. Click "Create project"
    ) else if "%choice%"=="3" (
        echo 1. Go to: https://bitbucket.org/repo/create
        echo 2. Repository name: OLYNK_MVP_V02 (or your preferred name)
        echo 3. Choose access level
        echo 4. DO NOT initialize with README
        echo 5. Click "Create repository"
    )
    echo.
    echo After creating the repository, enter your repository URL:
    echo Example: https://%host%/YOUR_USERNAME/OLYNK_MVP_V02.git
    echo.
    set /p repo_url="Repository URL: "
)

if "%repo_url%"=="" (
    echo.
    echo [ERROR] Repository URL is required!
    pause
    exit /b 1
)

echo.
echo ============================================
echo Adding Remote Repository
echo ============================================
echo.
echo Repository URL: %repo_url%
echo.

REM Add remote
git remote add origin %repo_url%
if %errorlevel% neq 0 (
    echo.
    echo [ERROR] Failed to add remote. It may already exist.
    echo.
    set /p overwrite="Overwrite existing remote? (Y/N): "
    if /i "!overwrite!"=="Y" (
        git remote set-url origin %repo_url%
    ) else (
        echo Cancelled.
        pause
        exit /b 1
    )
)

echo [OK] Remote added successfully
echo.

REM Verify remote
echo Current remote configuration:
git remote -v
echo.

REM Set branch to main
git branch -M main 2>nul

echo ============================================
echo Ready to Push
echo ============================================
echo.
echo This will push your code to: %repo_url%
echo.
set /p confirm="Push now? (Y/N): "
if /i not "%confirm%"=="Y" (
    echo.
    echo To push later, run:
    echo   git push -u origin main
    pause
    exit /b 0
)

echo.
echo ============================================
echo Pushing to Remote Repository
echo ============================================
echo.

git push -u origin main

if %errorlevel% == 0 (
    echo.
    echo ============================================
    echo [SUCCESS] Code pushed successfully!
    echo ============================================
    echo.
    echo Your repository is now available at:
    echo %repo_url%
    echo.
) else (
    echo.
    echo ============================================
    echo [ERROR] Push failed
    echo ============================================
    echo.
    echo Possible issues:
    echo 1. Authentication required (use GitHub Desktop or Git Credential Manager)
    echo 2. Repository doesn't exist or URL is incorrect
    echo 3. Network connectivity issues
    echo.
    echo To push manually later:
    echo   git push -u origin main
    echo.
    echo For GitHub, you may need to:
    echo 1. Use a Personal Access Token instead of password
    echo 2. Or use GitHub Desktop application
    echo 3. Or configure SSH keys
    echo.
)

pause

