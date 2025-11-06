# OLynk AI Backend

Simple FastAPI backend for the OLynk AI platform.

## Quick Start

### 1. Install Dependencies
```bash
cd backend
pip install -r requirements.txt
```

### 2. Run the Server
```bash
python main.py
```

Or with uvicorn:
```bash
uvicorn main:app --reload
```

The server will start at `http://localhost:8000`

### 3. View API Documentation
Once running, visit:
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## API Endpoints

### Health & System
- `GET /health` - Health check
- `GET /api/info` - System information

### AI Chat
- `POST /api/ai-chat` - Send chat message
- `GET /api/conversation/current` - Get current conversation
- `POST /api/guest-session` - Create guest session

### Dashboard
- `GET /api/dashboard-summary` - Dashboard summary
- `GET /dashboard/daily` - Daily dashboard
- `GET /dashboard/weekly` - Weekly dashboard
- `GET /dashboard/monthly` - Monthly dashboard
- `GET /api/revenue-trend` - Revenue trends
- `GET /api/top-products` - Top products

### Data Upload
- `POST /upload-csv` - Upload CSV file
- `GET /api/upload-history` - Upload history
- `POST /api/csv-preview` - Preview CSV

### Workflows
- `GET /api/workflows` - List workflows
- `POST /api/workflows/{name}` - Execute workflow

### Agents
- `GET /api/agents` - List agents

## Development

This is a minimal MVP backend with mock data. To add real functionality:
1. Add database connection (PostgreSQL, MongoDB, etc.)
2. Implement real AI chat integration
3. Add authentication
4. Connect to external data sources

## Docker

To run with Docker:
```bash
docker build -t olynk-backend .
docker run -p 8000:8000 olynk-backend
```
