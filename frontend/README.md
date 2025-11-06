# OLyNK AI Frontend

Next.js-based frontend for the OLynk AI Enterprise Intelligence Platform.

## Features

- 🤖 **Conversational AI Chat** - Interactive chat interface with AI capabilities
- 📊 **Analytics Dashboard** - Executive analytics and reporting
- 🔗 **Data Integrations** - Connect and manage data sources
- 🤖 **AI Agents** - Create and manage autonomous agents
- 📈 **Pipeline Management** - Monitor data pipeline status
- 🔍 **Schema Registry** - Manage data schemas
- ⚙️ **Settings** - User profile and application settings

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS with shadcn/ui components
- **State Management**: Zustand
- **Data Fetching**: TanStack Query (React Query)
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **UI Components**: Radix UI + custom shadcn/ui components

## Prerequisites

- Node.js 18+ 
- npm or yarn

## Installation

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp env.example .env.local
```

4. Update `.env.local` with your configuration:
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_APP_NAME=OLynk AI
NEXT_PUBLIC_APP_VERSION=1.0.0
```

## Development

Run the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Build

Create a production build:
```bash
npm run build
```

Start the production server:
```bash
npm start
```

## Docker

### Development
```bash
docker-compose up frontend-dev
```

### Production
```bash
docker build -f Dockerfile -t olynk-frontend .
docker run -p 3000:3000 olynk-frontend
```

## Project Structure

```
frontend/
├── app/                    # Next.js app directory
│   ├── (dashboard)/        # Dashboard routes
│   ├── api/                # API routes
│   └── globals.css         # Global styles
├── components/            # React components
│   ├── ui/                 # shadcn/ui components
│   ├── layout/             # Layout components
│   ├── chat/               # Chat components
│   ├── analytics/          # Analytics components
│   └── ...
├── lib/                    # Utilities and helpers
│   ├── api/                # API client
│   ├── hooks/              # Custom hooks
│   └── store/              # Zustand stores
├── public/                 # Static assets
└── docker/                 # Docker configuration
```

## Configuration

### Next.js Configuration
See `next.config.js` for:
- API rewrites to backend
- Environment variables
- Performance optimizations

### Tailwind Configuration
See `tailwind.config.js` for:
- Theme customization
- Color variables
- Custom animations

### TypeScript Configuration
See `tsconfig.json` for:
- Path aliases
- Compiler options

## Features Overview

### Chat Interface
- Real-time AI chat with message history
- File upload support
- Smart suggestions and auto-complete
- Visual data rendering

### Analytics Dashboard
- KPI cards with key metrics
- Interactive charts (Revenue, Products, etc.)
- Date range filtering
- Export capabilities

### Data Management
- Data source connections
- Pipeline status monitoring
- Schema registry management
- Data upload and processing

### AI Agents
- Agent creation and configuration
- Workflow builder
- Execution logs
- Performance monitoring

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NEXT_PUBLIC_API_URL` | Backend API URL | `http://localhost:8000` |
| `NEXT_PUBLIC_APP_NAME` | Application name | `OLynk AI` |
| `NEXT_PUBLIC_APP_VERSION` | Application version | `1.0.0` |
| `NEXT_PUBLIC_ENABLE_ANALYTICS` | Enable analytics | `true` |
| `NEXT_PUBLIC_ENABLE_CHAT` | Enable chat | `true` |
| `NEXT_PUBLIC_ENABLE_UPLOADS` | Enable file uploads | `true` |

## License

Copyright © 2025 OLynk AI. All rights reserved.
