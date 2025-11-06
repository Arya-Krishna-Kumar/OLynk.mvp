// API Service Layer for OLynk AI Frontend
// This file provides a centralized API client for all backend interactions

import axios, { AxiosInstance, AxiosResponse } from 'axios';

// Types - Auth types removed for MVP
export interface DashboardSummary {
  orders: {
    total_orders: number;
    total_revenue: number;
    avg_order_value: number;
    unique_customers: number;
    previous_revenue: number;
    revenue_change: number;
  };
  customers: {
    total_customers: number;
    active_customers: number;
    avg_customer_value: number;
    repeat_customers: number;
    new_customers: number;
  };
  marketing: {
    total_campaigns: number;
    total_spend: number;
    avg_roas: number;
    customers_acquired: number;
  };
  inventory: {
    total_products: number;
    low_stock_alerts: number;
    stockout_alerts: number;
    total_inventory_value: number;
  };
}

export interface AIInsight {
  id: string;
  title: string;
  description: string;
  confidence: number;
  type: 'positive' | 'warning' | 'neutral';
  category: string;
  created_at: string;
}

export interface Message {
  id: string;
  content: string;
  sender: 'user' | 'ai';
  timestamp: string;
  attachments?: Array<{
    name: string;
    type: string;
    size: number;
    url?: string;
  }>;
  richContent?: {
    type: 'chart' | 'table' | 'code' | 'image';
    data: any;
  };
  visuals?: Array<{
    type: 'table' | 'line_chart' | 'bar_chart' | 'pie_chart';
    title?: string;
    data: any;
    columns?: string[];
    x_axis?: string;
    lines?: string[];
    bars?: string[];
    data_key?: string;
    name_key?: string;
  }>;
  sources?: string[];
}

export interface ChatResponse {
  message: string;
  conversation_id?: string;
  timestamp: string;
  context?: {
    account_id: number;
    user_id: number;
  };
  insights?: AIInsight[];
  charts?: any[];
  tables?: any[];
  visuals?: Array<{
    type: 'table' | 'line_chart' | 'bar_chart' | 'pie_chart';
    title?: string;
    data: any;
    columns?: string[];
    x_axis?: string;
    lines?: string[];
    bars?: string[];
    data_key?: string;
    name_key?: string;
  }>;
  sources?: string[];
}

export interface Integration {
  id: string;
  name: string;
  category: string;
  authType: string;
  status: 'available' | 'connected' | 'error';
  last_sync?: string;
}

export interface Agent {
  name: string;
  description: string;
  status: 'active' | 'inactive' | 'error';
  last_run?: string;
}

class APIService {
  private api: AxiosInstance;
  private baseURL: string;

  constructor() {
    this.baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    this.api = axios.create({
      baseURL: this.baseURL,
      timeout: 60000, // Increased to 60 seconds for AI responses
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    // Add request interceptor to include auth token
    this.api.interceptors.request.use(
      (config) => {
        // Only send token if we're in production mode
        const isProduction = process.env.NODE_ENV === 'production';
        if (isProduction) {
          const token = localStorage.getItem('access_token');
          if (token) {
            config.headers.Authorization = `Bearer ${token}`;
          }
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Add response interceptor for error handling
    this.api.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          // No authentication needed for MVP - just log the error
          console.log('API request failed:', error.response?.data);
        } else if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
          // Network error - backend not running (use warn instead of error - this is often expected)
          console.warn('Backend server not available. Start it using: start-backend.bat');
          error.message = 'Backend server is not running. Please start it using start-backend.bat';
        } else if (error.code === 'ECONNREFUSED') {
          // Connection refused
          console.warn('Connection refused - Backend server not accessible on port 8000');
          error.message = 'Cannot connect to backend server on port 8000';
        }
        return Promise.reject(error);
      }
    );
  }

  // Authentication Methods - Basic profile management
  async updateProfile(profileData: { first_name: string; last_name: string; email: string }): Promise<any> {
    const response = await this.api.put('/api/profile', profileData);
    return response.data;
  }

  // Dashboard Methods
  async getDashboardSummary(): Promise<DashboardSummary> {
    const response = await this.api.get('/api/dashboard-summary');
    return response.data;
  }

  async getDataSummary(): Promise<any> {
    try {
      const response = await this.api.get('/data-summary');
      return response.data;
    } catch (error) {
      // Return empty data structure if endpoint fails
      console.warn('Data summary endpoint failed, returning empty data');
      return {
        tables: [],
        total_records: 0,
        last_updated: null
      };
    }
  }

  // Data Management Methods
  async deleteDataByType(dataType: string): Promise<any> {
    const response = await this.api.delete(`/api/delete-data/${dataType}`);
    return response.data;
  }

  async deleteFileById(fileId: string): Promise<any> {
    const response = await this.api.delete(`/api/delete-file/${fileId}`);
    return response.data;
  }

  async exportTableData(tableName: string, format: string = 'csv'): Promise<any> {
    const response = await this.api.post(`/api/export-data/${tableName}`, null, {
      params: { format }
    });
    return response.data;
  }

  async clearAllData(): Promise<any> {
    const response = await this.api.post('/clear-data');
    return response.data;
  }

  async getKPIForecasts(): Promise<any> {
    const response = await this.api.get('/api/kpi-forecasts');
    return response.data;
  }

  async getPredictiveAlerts(): Promise<any> {
    const response = await this.api.get('/api/predictive-alerts');
    return response.data;
  }

  async getAIRecommendations(): Promise<any> {
    const response = await this.api.get('/api/ai-recommendations');
    return response.data;
  }

  async getAIInsights(): Promise<AIInsight[]> {
    const response = await this.api.get('/insights');
    return response.data.insights || [];
  }

  // Chat Methods
  async sendMessage(message: string, conversationId?: string, context?: string): Promise<ChatResponse> {
    const formData = new FormData();
    formData.append('message', message);
    
    if (conversationId) {
      formData.append('conversation_id', conversationId);
    }
    
    if (context) {
      formData.append('context', context);
    }

    const response = await this.api.post('/api/ai-chat', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      timeout: 90000, // 90 seconds specifically for AI chat
    });
    return response.data;
  }

  /**
   * Stream AI chat responses using Server-Sent Events (SSE)
   * @param message User message
   * @param onToken Callback for each token received
   * @param onComplete Callback when streaming completes
   * @param conversationId Optional conversation ID
   * @param context Optional context string
   */
  async streamMessage(
    message: string,
    onToken: (token: string) => void,
    onComplete: (data: { conversation_id: string; sources: string[] }) => void,
    conversationId?: string,
    context?: string
  ): Promise<void> {
    const params = new URLSearchParams({
      message,
      ...(conversationId && { conversation_id: conversationId }),
      ...(context && { context: context })
    });

    const token = localStorage.getItem('access_token');
    const headers: HeadersInit = {};
    if (token && process.env.NODE_ENV === 'production') {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const eventSource = new EventSource(
      `${this.baseURL}/api/ai-chat/stream?${params.toString()}`
    );

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        
        if (data.error) {
          console.error('Streaming error:', data.error);
          eventSource.close();
          return;
        }
        
        if (data.done) {
          eventSource.close();
          onComplete({
            conversation_id: data.conversation_id || '',
            sources: data.sources || []
          });
        } else if (data.token) {
          onToken(data.token);
        }
      } catch (error) {
        console.error('Error parsing SSE data:', error);
      }
    };

    eventSource.onerror = (error) => {
      console.error('SSE connection error:', error);
      eventSource.close();
      // Fallback to regular sendMessage
      this.sendMessage(message, conversationId, context)
        .then((response) => {
          // Send all tokens at once as fallback
          response.message.split(' ').forEach(word => onToken(word + ' '));
          onComplete({
            conversation_id: response.conversation_id || '',
            sources: []
          });
        })
        .catch(err => console.error('Fallback sendMessage failed:', err));
    };
  }

  async getCurrentConversation(): Promise<{
    conversation_id: string | null;
    messages: Message[];
    title?: string;
    created_at?: string;
  }> {
    const response = await this.api.get('/api/conversation/current');
    return response.data;
  }

  async getAllConversations(): Promise<any> {
    const response = await this.api.get('/api/conversations');
    return response.data;
  }

  async deleteConversation(conversationId: string): Promise<any> {
    const response = await this.api.delete(`/api/conversation/${conversationId}`);
    return response.data;
  }

  // Forecasting & Analytics Methods
  async createForecast(request: {
    upload_id: string;
    metric_column: string;
    date_column?: string;
    periods?: number;
  }): Promise<any> {
    const response = await this.api.post('/api/forecast', request);
    return response.data;
  }

  async getForecast(forecastId: string): Promise<any> {
    const response = await this.api.get(`/api/forecast/${forecastId}`);
    return response.data;
  }

  async createSegments(request: {
    upload_id: string;
    features: string[];
    n_clusters?: number;
  }): Promise<any> {
    const response = await this.api.post('/api/segment/customers', request);
    return response.data;
  }

  async getSchema(uploadId: string): Promise<any> {
    const response = await this.api.get(`/api/schema/${uploadId}`);
    return response.data;
  }

  // Data Upload Methods
  async uploadCSV(files: File[], uploadType: string = 'auto'): Promise<any> {
    const formData = new FormData();
    // Use the multiple file upload endpoint
    files.forEach((file) => {
      formData.append('files', file);
    });
    formData.append('upload_type', uploadType);

    const response = await this.api.post('/upload-multiple-csv', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  }

  async getUploadHistory(): Promise<any> {
    const response = await this.api.get('/api/upload-history');
    return response.data;
  }

  // Schema Registry Methods (Unified Pipeline)
  async getSchemaRegistry(): Promise<any> {
    const response = await this.api.get('/api/schema-registry');
    return response.data;
  }

  async detectSchemaType(headers: string[]): Promise<any> {
    const response = await this.api.post('/api/schema-registry/detect', {
      headers
    });
    return response.data;
  }

  async getPipelineStatus(): Promise<any> {
    const response = await this.api.get('/api/pipeline-status');
    return response.data;
  }

  // Integration Methods
  async getIntegrations(): Promise<Integration[]> {
    const response = await this.api.get('/api/integrations');
    return response.data.integrations || [];
  }

  async connectIntegration(integrationData: any): Promise<any> {
    const response = await this.api.post('/api/integrations/connect', integrationData);
    return response.data;
  }

  async disconnectIntegration(integrationId: string): Promise<any> {
    const response = await this.api.delete(`/api/integrations/${integrationId}`);
    return response.data;
  }

  async connectShopify(shopName: string): Promise<any> {
    const response = await this.api.post('/api/integrations/shopify/authorize', {
      shop_name: shopName
    });
    return response.data;
  }

  async syncShopify(integrationId: string): Promise<any> {
    const response = await this.api.post('/api/integrations/shopify/sync', {
      integration_id: integrationId
    });
    return response.data;
  }

  // Agent Methods
  async getAgents(): Promise<Agent[]> {
    const response = await this.api.get('/api/agents');
    return response.data.agents || [];
  }

  async executeAgent(agentName: string, context: any): Promise<any> {
    const response = await this.api.post(`/api/agents/${agentName}/execute`, context);
    return response.data;
  }

  async getWorkflows(): Promise<any> {
    const response = await this.api.get('/api/workflows');
    return response.data;
  }

  async executeWorkflow(workflowName: string, context: any): Promise<any> {
    const response = await this.api.post(`/api/workflows/${workflowName}`, context);
    return response.data;
  }

  // System Methods
  async getSystemStatus(): Promise<any> {
    const response = await this.api.get('/api/system-status');
    return response.data;
  }

  async getHealthCheck(): Promise<any> {
    const response = await this.api.get('/health');
    return response.data;
  }

  async getAPIInfo(): Promise<any> {
    const response = await this.api.get('/api/info');
    return response.data;
  }

  // Analytics Methods
  async getStreamingAnalytics(): Promise<any> {
    const response = await this.api.get('/api/streaming/analytics');
    return response.data;
  }

  async getContextualMetrics(context: string = 'dashboard'): Promise<any> {
    const response = await this.api.get(`/api/metrics/contextual?context=${context}`);
    return response.data;
  }

  // Market Data Methods
  async getMarketPulse(industry: string = 'organic-food'): Promise<any> {
    const response = await this.api.get(`/api/market/pulse`, {
      params: { industry }
    });
    return response.data;
  }

  // Utility Methods
  async testConnection(): Promise<boolean> {
    try {
      await this.getHealthCheck();
      console.log('✅ Backend connected successfully');
      return true;
    } catch (error) {
      console.warn('⚠️ Backend not available - some features may be limited');
      return false;
    }
  }

  // Error handling helper
  handleError(error: any): string {
    if (error.response?.data?.detail) {
      return error.response.data.detail;
    }
    if (error.message) {
      return error.message;
    }
    return 'An unexpected error occurred';
  }
}

// Create singleton instance
const apiService = new APIService();

export default apiService;
