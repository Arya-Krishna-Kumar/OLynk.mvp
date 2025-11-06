# 📦 Git Repository Setup - Quick Reference

## ✅ FILES TO ADD TO GIT

### Root Level
```
✅ .gitignore                    (NEW - just created)
✅ README.md
✅ QUICK_START.md
✅ HOW_TO_START.md
✅ WORKING_STATUS.md
✅ GIT_REPO_SETUP.md            (this file)
✅ start-all.bat
✅ start-backend.bat
✅ start-frontend.bat
✅ *.sql                         (all SQL migration files)
```

### Backend (`backend/`)
```
✅ All .py files:
   - main.py
   - database.py
   - forecasting_service.py
   - schema_detector.py
   - test_connection.py
   - integrations/*.py

✅ Configuration:
   - requirements.txt
   - Dockerfile
   - package.json
   - package-lock.json
   - .gitignore
   - env.template              (template, no secrets)
   - README.md

✅ SQL Files:
   - supabase_schema.sql
   - add_csv_data_table.sql
   - add_delete_policies.sql
   - fix_delete_policies.sql
   - fix_messages_policies.sql
```

### Frontend (`frontend/`)
```
✅ Source Code Directories:
   - app/                       (all .tsx files)
   - components/               (all components)
   - lib/                       (all utilities)
   - public/                    (static assets)
   - types/                     (TypeScript types)

✅ Configuration Files:
   - package.json
   - package-lock.json
   - tsconfig.json
   - next.config.js
   - tailwind.config.js
   - postcss.config.js
   - components.json
   - middleware.ts
   - next-env.d.ts

✅ Docker:
   - Dockerfile
   - Dockerfile.dev
   - .dockerignore

✅ Documentation:
   - README.md
   - env.example                (template, no secrets)
   - SPECIFICATION_COMPLIANCE.md
   - .gitignore
```

## ❌ FILES TO IGNORE (Already in .gitignore)

### Never Commit These:
```
❌ .env                         (contains secrets!)
❌ .env.local
❌ .env.*.local
❌ node_modules/               (can reinstall)
❌ .venv/                      (Python virtual env)
❌ venv/
❌ __pycache__/                (Python cache)
❌ .next/                      (Next.js build)
❌ dist/
❌ build/
❌ *.log                       (log files)
❌ .vscode/                    (IDE settings)
❌ .idea/
❌ .DS_Store                   (macOS)
❌ Thumbs.db                   (Windows)
❌ .cursor/                    (Cursor IDE)
```

## 🚀 Quick Setup (Safe Method - Recommended)

### Step-by-Step Safe Setup:

```bash
# Step 1: Initialize git (if not done)
git init

# Step 2: Clean up markdown files (optional)
cleanup-markdown.bat

# Step 3: Use safe add script (with verification)
safe-git-add.bat

# Step 4: Review what will be committed
git status

# Step 5: Verify no .env files
git status | findstr ".env"
# Should show NOTHING

# Step 6: Commit (only after verification)
git commit -m "Initial commit: OLynk MVP v2.0"
```

### Alternative: Manual Setup

```bash
# 1. Initialize
git init

# 2. Add files selectively (see GIT_INITIALIZATION_GUIDE.md)
git add .gitignore
git add backend/*.py
git add frontend/app/
# ... (see full guide)

# 3. Verify before commit
git status

# 4. Commit
git commit -m "Initial commit: OLynk MVP v2.0"
```

**⚠️ IMPORTANT:** Always review `git status` before committing!

## ⚠️ CRITICAL: Before First Commit

### Security Check:
```bash
# Verify NO .env files are staged
git status | grep -E "\.env$|\.env\.local$"

# Should show NOTHING. If it shows files, remove them:
git reset HEAD backend/.env frontend/.env.local
```

### Verify .gitignore Works:
```bash
# Try to add a test .env (should be ignored)
echo "TEST=123" > test.env
git add test.env
git status | grep test.env

# Should show NOTHING (file is ignored)
rm test.env
```

## 📋 File Count Summary

Expected files to commit:
- **Backend**: ~15-20 Python files + configs
- **Frontend**: ~100+ React components + configs
- **Root**: ~10 documentation/script files
- **Total**: ~150-200 files

## 🎯 Repository Structure After Setup

```
OLYNK_MVP_V02/
├── .gitignore                 ✅
├── README.md                  ✅
├── GIT_REPO_SETUP.md          ✅
├── start-*.bat                ✅
├── *.sql                      ✅
│
├── backend/
│   ├── *.py                   ✅
│   ├── requirements.txt       ✅
│   ├── Dockerfile             ✅
│   ├── *.sql                  ✅
│   └── .gitignore             ✅
│
└── frontend/
    ├── app/                   ✅
    ├── components/            ✅
    ├── lib/                   ✅
    ├── package.json           ✅
    ├── Dockerfile             ✅
    └── .gitignore             ✅
```

## 🔒 Security Reminders

1. ✅ **NEVER** commit `.env` files
2. ✅ **ALWAYS** use `env.template` or `env.example` as templates
3. ✅ **VERIFY** no API keys in committed code
4. ✅ **CHECK** `.gitignore` is working before commit

## 📝 After Cloning Repository

When someone clones your repo, they need to:

1. **Create .env files locally:**
   ```bash
   cp backend/env.template backend/.env
   cp frontend/env.example frontend/.env.local
   ```

2. **Fill in actual values** in `.env` files

3. **Install dependencies:**
   ```bash
   # Backend
   cd backend
   pip install -r requirements.txt
   
   # Frontend
   cd frontend
   npm install
   ```

4. **Run the application:**
   ```bash
   # Use startup scripts
   start-all.bat
   ```

## 📄 Markdown Files Cleanup

**IMPORTANT:** Before committing, clean up redundant markdown files!

### Quick Cleanup:
```bash
# Run the cleanup script (Windows)
cleanup-markdown.bat

# Or manually keep only these essential files:
# - README.md
# - QUICK_START.md
# - HOW_TO_START.md
# - GIT_REPO_SETUP.md
# - WORKING_STATUS.md (or STATUS.md)
```

### What to Remove:
- All `*_STATUS.md`, `*_FIX*.md`, `*_ERROR*.md` files
- All temporary development documentation
- All redundant status/fix summaries

See `MARKDOWN_FILES_GUIDE.md` for complete details.

---

**Ready to commit!** 🚀

1. **Clean up markdown files:** Run `cleanup-markdown.bat`
2. **Add files to git:** Run `git-add-commands.bat` (Windows)
3. **Verify no .env files:** Check `git status`
4. **Commit:** `git commit -m "Initial commit: OLynk MVP v2.0"`
