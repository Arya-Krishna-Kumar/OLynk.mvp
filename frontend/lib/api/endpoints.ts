// API endpoints for backend
// TODO: Update these when the new backend is implemented
export const endpoints = {
  // Authentication - REMOVED FOR MVP
  // auth endpoints removed to create no-login MVP
  
  // Dashboard & Data
  data: {
    summary: '/api/dashboard-summary',
    dataSummary: '/data-summary',
    insights: '/insights',
    uploadCsv: '/upload-csv',
    uploadHistory: '/api/upload-history',
    csvPreview: '/api/csv-preview',
    detectCsvType: '/detect-csv-type',
    uploadMultiple: '/upload-multiple-csv',
    dailyDashboard: '/dashboard/daily',
    weeklyDashboard: '/dashboard/weekly',
    monthlyDashboard: '/dashboard/monthly',
    revenueTrend: '/api/revenue-trend',
    topProducts: '/api/top-products',
  },
  
  // AI & Chat
  ai: {
    chat: '/api/ai-chat',
    recommendations: '/api/ai-recommendations',
    guestSession: '/api/guest-session',
    currentConversation: '/api/conversation/current',
  },
  
  // Workflows
  workflows: {
    list: '/api/workflows',
    execute: (name: string) => `/api/workflows/${name}`,
    status: (id: string) => `/api/workflows/${id}/status`,
    results: (id: string) => `/api/workflows/${id}/results`,
  },
  
  // Data Infrastructure
  infrastructure: {
    dataLakeStatus: '/api/data-lake/status',
    dataQualityValidate: '/api/data-quality/validate',
    connectorsStatus: '/api/connectors/status',
    connectorsSync: '/api/connectors/sync',
    streamingAnalytics: '/api/streaming/analytics',
  },
  
  // Predictive Analytics
  analytics: {
    predictiveAlerts: '/api/predictive-alerts',
    kpiForecasts: '/api/kpi-forecasts',
    predictiveTrends: '/api/predictive-trends',
  },
  
  // System
  system: {
    health: '/health',
    info: '/api/info',
    metrics: '/metrics',
  },
  
  // Actions
  actions: {
    execute: '/api/execute-action',
    clearWorkspace: '/api/clear-workspace',
  },
};
