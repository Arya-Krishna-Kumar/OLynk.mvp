# 🚀 Quick Start Guide - Get OLynk AI Running in 5 Minutes

## Step 1: Install Backend Dependencies (2 minutes)

Open a terminal in the project root and run:

```bash
cd backend
pip install -r requirements.txt
```

## Step 2: Start the Backend (1 minute)

```bash
python main.py
```

You should see:
```
INFO:     Uvicorn running on http://0.0.0.0:8000
INFO:     Application startup complete.
```

✅ Backend is now running at `http://localhost:8000`

## Step 3: Verify Backend (30 seconds)

Open your browser and visit:
- http://localhost:8000/health (Should return `{"status":"healthy"}`)
- http://localhost:8000/docs (Interactive API documentation)

## Step 4: Start the Frontend (1 minute)

Open a **NEW terminal** and run:

```bash
cd frontend
npm install
npm run dev
```

✅ Frontend is now running at `http://localhost:3000`

## Step 5: Open the Application (30 seconds)

Open your browser and go to:
**http://localhost:3000**

The app should load and redirect to the chat interface!

## 🎉 You're Done!

Your OLynk AI application is now running with:
- ✅ Backend API at `http://localhost:8000`
- ✅ Frontend UI at `http://localhost:3000`
- ✅ All endpoints connected and working

## What to Try

1. **Chat**: Send a message in the chat interface
2. **Dashboard**: Click "Dashboard" in the sidebar
3. **Analytics**: Check the analytics page
4. **API Docs**: Visit `http://localhost:8000/docs` to see all available endpoints

## Troubleshooting

### Backend won't start?
- Check Python version: `python --version` (Need 3.8+)
- Install dependencies: `pip install -r backend/requirements.txt`

### Frontend won't start?
- Install dependencies: `npm install` in the frontend folder
- Check Node version: `node --version` (Need 18+)

### Can't connect to backend?
- Make sure backend is running on port 8000
- Check http://localhost:8000/health
- Verify CORS is enabled (it is by default)

## Next Steps

This is a minimal MVP with mock data. To add real functionality:

1. **Add a Database**: PostgreSQL, MongoDB, or SQLite
2. **Implement Real AI**: Connect to OpenAI, Anthropic, or local LLM
3. **Add Authentication**: User login and session management
4. **File Upload**: Real CSV processing and data storage

## Architecture

```
┌─────────────┐         ┌─────────────┐
│   Frontend  │────────▶│   Backend   │
│  (Next.js)  │◀────────│  (FastAPI)  │
│  Port 3000  │         │  Port 8000  │
└─────────────┘         └─────────────┘
```

## Commands Reference

```bash
# Backend
cd backend
python main.py              # Start backend

# Frontend  
cd frontend
npm install                 # Install dependencies
npm run dev                 # Start development server
npm run build               # Build for production
npm start                   # Start production server
```

---

**Need Help?** Check the API documentation at http://localhost:8000/docs
