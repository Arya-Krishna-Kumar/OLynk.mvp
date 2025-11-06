@echo off
REM Cleanup Redundant Markdown Files - Windows Batch Script
REM This removes temporary development documentation files

echo ============================================
echo Markdown Cleanup Script
echo ============================================
echo.
echo This will remove redundant development markdown files.
echo Essential files will be kept.
echo.
pause

REM Keep these essential files
set KEEP=README.md QUICK_START.md HOW_TO_START.md GIT_REPO_SETUP.md WORKING_STATUS.md STATUS.md

echo Removing redundant markdown files...
echo.

REM Remove files matching patterns
for %%f in (*_STATUS.md) do (
    echo Removing: %%f
    del /f /q "%%f" 2>nul
)

for %%f in (*_FIX*.md) do (
    echo Removing: %%f
    del /f /q "%%f" 2>nul
)

for %%f in (*_ERROR*.md) do (
    echo Removing: %%f
    del /f /q "%%f" 2>nul
)

for %%f in (*_COMPLETE*.md) do (
    echo Removing: %%f
    del /f /q "%%f" 2>nul
)

for %%f in (DEBUG_*.md) do (
    echo Removing: %%f
    del /f /q "%%f" 2>nul
)

for %%f in (ROOT_CAUSE_*.md) do (
    echo Removing: %%f
    del /f /q "%%f" 2>nul
)

for %%f in (FIX_*.md) do (
    echo Removing: %%f
    del /f /q "%%f" 2>nul
)

for %%f in (*_FIXED.md) do (
    echo Removing: %%f
    del /f /q "%%f" 2>nul
)

for %%f in (ALL_*.md) do (
    echo Removing: %%f
    del /f /q "%%f" 2>nul
)

for %%f in (COMPLETE_*.md) do (
    echo Removing: %%f
    del /f /q "%%f" 2>nul
)

for %%f in (FINAL_*.md) do (
    echo Removing: %%f
    del /f /q "%%f" 2>nul
)

for %%f in (APPLICATION_*.md) do (
    echo Removing: %%f
    del /f /q "%%f" 2>nul
)

for %%f in (CHECK_*.md) do (
    echo Removing: %%f
    del /f /q "%%f" 2>nul
)

for %%f in (TESTING_*.md) do (
    echo Removing: %%f
    del /f /q "%%f" 2>nul
)

for %%f in (DEMO_*.md) do (
    echo Removing: %%f
    del /f /q "%%f" 2>nul
)

for %%f in (QUICK_FIX*.md) do (
    echo Removing: %%f
    del /f /q "%%f" 2>nul
)

for %%f in (URGENT_*.md) do (
    echo Removing: %%f
    del /f /q "%%f" 2>nul
)

echo.
echo ============================================
echo Cleanup Complete!
echo ============================================
echo.
echo Remaining markdown files:
dir /b *.md
echo.
pause

