# OLynk AI - Enterprise Intelligence Platform

A modern AI-powered enterprise intelligence platform with conversational AI, analytics, and data management capabilities.

## 🚀 Quick Start (5 Minutes)

See **[QUICK_START.md](QUICK_START.md)** for detailed instructions.

### Super Quick Version:

```bash
# Terminal 1: Start Backend
cd backend
python main.py

# Terminal 2: Start Frontend  
cd frontend
npm install && npm run dev

# Open browser: http://localhost:3000
```

## 📁 Project Structure

```
OLYNK_MVP_V02/
├── backend/              # FastAPI backend
│   ├── main.py          # Main application
│   ├── requirements.txt  # Python dependencies
│   └── Dockerfile       # Docker config
├── frontend/            # Next.js frontend
│   ├── app/             # App router pages
│   ├── components/      # React components
│   ├── lib/             # Utilities & API
│   └── package.json     # Node dependencies
└── QUICK_START.md       # Quick start guide
```

## 🎯 Features

- 🤖 **AI Chat** - Conversational AI interface
- 📊 **Analytics Dashboard** - Interactive data visualization
- 🔗 **Data Management** - Upload and manage data files
- 🤖 **AI Agents** - Autonomous agent workflows
- 📈 **Pipeline Monitoring** - Data pipeline status
- ⚙️ **Settings** - User profile management

## 🛠️ Tech Stack

### Frontend
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS + shadcn/ui
- **State**: Zustand
- **Data**: TanStack Query

### Backend
- **Framework**: FastAPI
- **Language**: Python 3.11+
- **Server**: Uvicorn
- **API Docs**: Auto-generated Swagger/ReDoc

## 📝 Available Endpoints

### System
- `GET /health` - Health check
- `GET /api/info` - System information

### AI & Chat
- `POST /api/ai-chat` - Send chat message
- `GET /api/conversation/current` - Get conversation
- `POST /api/guest-session` - Create guest session

### Dashboard
- `GET /api/dashboard-summary` - Dashboard summary
- `GET /dashboard/daily` - Daily metrics
- `GET /dashboard/weekly` - Weekly metrics
- `GET /dashboard/monthly` - Monthly metrics

### Data & Analytics
- `POST /upload-csv` - Upload CSV
- `GET /api/upload-history` - Upload history
- `GET /api/revenue-trend` - Revenue trends
- `GET /api/top-products` - Top products

### Workflows & Agents
- `GET /api/workflows` - List workflows
- `POST /api/workflows/{name}` - Execute workflow
- `GET /api/agents` - List agents

📖 **Full API Documentation**: http://localhost:8000/docs (when backend is running)

## 🚦 Development

### Backend
```bash
cd backend
pip install -r requirements.txt
python main.py
# Server runs at http://localhost:8000
```

### Frontend
```bash
cd frontend
npm install
npm run dev
# App runs at http://localhost:3000
```

## 🐳 Docker

### Backend
```bash
cd backend
docker build -t olynk-backend .
docker run -p 8000:8000 olynk-backend
```

### Frontend
```bash
cd frontend
docker build -f Dockerfile -t olynk-frontend .
docker run -p 3000:3000 olynk-frontend
```

## 📚 Documentation

- **[QUICK_START.md](QUICK_START.md)** - Get running in 5 minutes
- **[BACKEND_TODO.md](BACKEND_TODO.md)** - Backend implementation details
- **[frontend/README.md](frontend/README.md)** - Frontend documentation
- **[backend/README.md](backend/README.md)** - Backend documentation

## 🎨 Screenshots

Visit http://localhost:3000/docs to see the interactive API documentation with Swagger UI.

## 📝 Notes

This is an **MVP (Minimum Viable Product)** with:
- ✅ Working frontend and backend
- ✅ Mock data for testing
- ✅ Basic authentication flow
- ⚠️ No real database (uses in-memory data)
- ⚠️ Mock AI responses (not real AI)

## 🔄 Next Steps

To make this production-ready:
1. Add database (PostgreSQL/MongoDB)
2. Integrate real AI (OpenAI/Anthropic)
3. Add user authentication
4. Implement real data processing
5. Add comprehensive testing

## 📄 License

Copyright © 2025 OLynk AI. All rights reserved.

---

**Need Help?** Check the [Quick Start Guide](QUICK_START.md) or the API docs at http://localhost:8000/docs
