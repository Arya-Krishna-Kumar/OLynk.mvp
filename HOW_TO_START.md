# 🚀 How to Start the Application

## ✅ Current Status

Both services are already running!
- ✅ **Backend**: http://localhost:8000
- ✅ **Frontend**: http://localhost:3000

## 🎯 Quick Start Options

### Option 1: Use Batch Scripts (Easiest)

**Windows:**
Double-click `start-all.bat` - This starts both services in separate windows

**Or manually:**
- Double-click `start-backend.bat` (Terminal 1)
- Double-click `start-frontend.bat` (Terminal 2)

### Option 2: Manual Start (Terminal)

**Terminal 1 - Backend:**
```bash
cd backend
python main.py
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

### Option 3: Check Status

Visit:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000/docs

## 🔧 Troubleshooting

### Frontend Not Starting?

1. Reinstall dependencies:
```bash
cd frontend
rm -rf node_modules
npm install
```

2. Try again:
```bash
npm run dev
```

### Backend Not Starting?

1. Install dependencies:
```bash
cd backend
pip install -r requirements.txt
```

2. Try again:
```bash
python main.py
```

### Port Already in Use?

If you get "port already in use" errors:

**Kill processes on ports:**
```bash
# Kill port 8000 (backend)
netstat -ano | findstr :8000
taskkill /PID <PID> /F

# Kill port 3000 (frontend)
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

## 📋 What to Expect

1. **Backend starts** → You'll see "Uvicorn running on http://0.0.0.0:8000"
2. **Frontend starts** → You'll see "Ready on http://localhost:3000"
3. **Open browser** → http://localhost:3000 should show the app
4. **API docs** → http://localhost:8000/docs shows all endpoints

## 🎉 You're Good to Go!

Once both are running, just open:
**http://localhost:3000**

The application will be fully functional with chat, dashboard, analytics, and more!
