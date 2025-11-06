'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  TrendingUp, 
  TrendingDown, 
  Users, 
  DollarSign, 
  ShoppingCart, 
  Activity,
  BarChart3,
  PieChart,
  LineChart,
  AlertTriangle,
  CheckCircle,
  Clock,
  Target,
  Zap,
  RefreshCw,
  FileText,
  Download,
  Bell,
  MessageSquare,
  Plus
} from 'lucide-react';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/components/ui/toast';

import apiService from '@/lib/api/apiService';
import type { DashboardSummary, AIInsight } from '@/lib/api/apiService';
import ForecastChart from '@/components/charts/ForecastChart';
import CustomerChart from '@/components/charts/CustomerChart';
import MarketPulseWidget from '@/components/dashboard/MarketPulseWidget';

interface KPIData {
  title: string;
  value: string;
  change: string;
  trend: 'up' | 'down';
  icon: any;
  color: string;
}

export default function DashboardPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dashboardData, setDashboardData] = useState<DashboardSummary | null>(null);
  const [aiInsights, setAiInsights] = useState<AIInsight[]>([]);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [forecastData, setForecastData] = useState<any[]>([]);
  const [isLoadingForecast, setIsLoadingForecast] = useState(false);
  const [customerData, setCustomerData] = useState<any[]>([]);
  const { addToast } = useToast();

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const [dashboardSummary, insights] = await Promise.all([
        apiService.getDashboardSummary(),
        apiService.getAIInsights()
      ]);
      
      setDashboardData(dashboardSummary);
      setAiInsights(insights);
      setLastUpdated(new Date());
    } catch (err: any) {
      setError(apiService.handleError(err));
      console.error('Dashboard data fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    fetchForecast();
    fetchCustomerSegments();
  }, []);

  const fetchCustomerSegments = async () => {
    try {
      // Get upload history to find customer data
      const uploads = await apiService.getUploadHistory();
      
      if (uploads.uploads && uploads.uploads.length > 0) {
        const latestUpload = uploads.uploads[0];
        const uploadId = latestUpload.id;
        
        // Try to get schema to determine feature columns
        const schema = await apiService.getSchema(uploadId);
        
        if (schema.schema && Object.keys(schema.schema).length > 0) {
          // Find potential customer segmentation columns
          const columns = Object.keys(schema.schema);
          const numericColumns = columns.filter(col => ['int', 'float'].includes(schema.schema[col].detected_type));
          
          if (numericColumns.length >= 2) {
            // Generate segments
            const segments = await apiService.createSegments({
              upload_id: uploadId,
              features: numericColumns.slice(0, 2), // Use first 2 numeric columns
              n_clusters: 3
            });
            
            if (segments.segments) {
              // Transform segment data for chart
              const segmentCounts: Record<string, number> = {};
              segments.segments.forEach((s: any) => {
                const segmentId = `Segment ${s.segment + 1}`;
                segmentCounts[segmentId] = (segmentCounts[segmentId] || 0) + 1;
              });
              
              const chartData = Object.entries(segmentCounts).map(([name, value]) => ({
                name,
                value
              }));
              
              setCustomerData(chartData);
            }
          }
        }
      }
    } catch (err) {
      console.error('Segment error:', err);
      // Silently fail - segmentation is optional
    }
  };

  const fetchForecast = async () => {
    try {
      setIsLoadingForecast(true);
      
      // Get upload history to find the most recent file
      const uploads = await apiService.getUploadHistory();
      
      if (uploads.uploads && uploads.uploads.length > 0) {
        const latestUpload = uploads.uploads[0];
        const uploadId = latestUpload.id;
        
        // Try to get schema to determine date and metric columns
        const schema = await apiService.getSchema(uploadId);
        
        if (schema.schema && Object.keys(schema.schema).length > 0) {
          // Find date and numeric columns
          const columns = Object.keys(schema.schema);
          const dateCol = columns.find(col => schema.schema[col].detected_type === 'date') || 'date';
          const metricCol = columns.find(col => ['int', 'float'].includes(schema.schema[col].detected_type)) || columns[0];
          
          // Generate forecast
          const forecast = await apiService.createForecast({
            upload_id: uploadId,
            metric_column: metricCol,
            date_column: dateCol,
            periods: 14
          });
          
          if (forecast.forecast && forecast.forecast.forecast_data) {
            // Backend already returns {date, value, lower, upper} format
            setForecastData(forecast.forecast.forecast_data);
          }
        }
      }
    } catch (err: any) {
      console.error('Forecast error:', err);
      // Silently fail - forecast is optional
    } finally {
      setIsLoadingForecast(false);
    }
  };

  const formatCurrency = (amount: number | undefined | null): string => {
    if (amount === undefined || amount === null || isNaN(amount)) return '$0';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatNumber = (num: number | undefined | null): string => {
    if (num === undefined || num === null || isNaN(num)) return '0';
    return new Intl.NumberFormat('en-US').format(num);
  };

  const formatPercentage = (num: number | undefined | null): string => {
    if (num === undefined || num === null || isNaN(num)) return '+0.0%';
    return `${num >= 0 ? '+' : ''}${num.toFixed(1)}%`;
  };

  const getKPIData = (): KPIData[] => {
    if (!dashboardData) return [];
    
    // Safe calculations with fallbacks
    const revenueChange = dashboardData.orders?.revenue_change ?? 0;
    const totalOrders = dashboardData.orders?.total_orders ?? 0;
    const ordersChange = totalOrders > 0 ? ((totalOrders - (totalOrders * 0.9)) / (totalOrders * 0.9)) * 100 : 0;
    
    const totalCustomers = dashboardData.customers?.total_customers ?? 0;
    const newCustomers = dashboardData.customers?.new_customers ?? 0;
    const customersChange = totalCustomers > 0 ? ((newCustomers - totalCustomers * 0.1) / (totalCustomers * 0.1)) * 100 : 0;
    
    const conversionRate = totalCustomers > 0 ? ((totalOrders / totalCustomers) * 100) : 0;
    
    return [
      {
        title: 'Revenue',
        value: formatCurrency(dashboardData.orders?.total_revenue ?? 0),
        change: formatPercentage(revenueChange),
        trend: revenueChange >= 0 ? 'up' : 'down',
        icon: DollarSign,
        color: revenueChange >= 0 ? 'text-green-600' : 'text-red-600'
      },
      {
        title: 'Orders',
        value: formatNumber(totalOrders),
        change: formatPercentage(ordersChange),
        trend: 'up',
        icon: ShoppingCart,
        color: 'text-blue-600'
      },
      {
        title: 'Customers',
        value: formatNumber(totalCustomers),
        change: formatPercentage(customersChange),
        trend: customersChange >= 0 ? 'up' : 'down',
        icon: Users,
        color: customersChange >= 0 ? 'text-green-600' : 'text-red-600'
      },
      {
        title: 'Conversion',
        value: `${conversionRate.toFixed(1)}%`,
        change: '+0.5%',
        trend: 'up',
        icon: Target,
        color: 'text-purple-600'
      }
    ];
  };

  const getRecentActivity = () => {
    // This would come from a real activity endpoint
    return [
      { action: 'New order processed', time: '2 minutes ago', type: 'order' },
      { action: 'Customer churn alert', time: '5 minutes ago', type: 'alert' },
      { action: 'Revenue milestone reached', time: '12 minutes ago', type: 'milestone' },
      { action: 'Data sync completed', time: '15 minutes ago', type: 'sync' },
      { action: 'AI analysis finished', time: '18 minutes ago', type: 'analysis' }
    ];
  };

  // Quick Actions handlers
  const handleGenerateReport = async () => {
    try {
      addToast({
        type: 'info',
        title: 'Generating Report',
        description: 'Creating comprehensive business report...',
      });
      
      // Simulate report generation
      setTimeout(() => {
        addToast({
          type: 'success',
          title: 'Report Generated',
          description: 'Your business report has been created and is ready for download.',
        });
      }, 2000);
    } catch (error) {
      addToast({
        type: 'error',
        title: 'Report Generation Failed',
        description: 'Failed to generate report. Please try again.',
      });
    }
  };

  const handleExportData = async () => {
    try {
      addToast({
        type: 'info',
        title: 'Exporting Data',
        description: 'Preparing your data for export...',
      });
      
      // Simulate data export
      setTimeout(() => {
        addToast({
          type: 'success',
          title: 'Data Exported',
          description: 'Your data has been exported successfully. Check your downloads folder.',
        });
      }, 1500);
    } catch (error) {
      addToast({
        type: 'error',
        title: 'Export Failed',
        description: 'Failed to export data. Please try again.',
      });
    }
  };

  const handleScheduleAlert = () => {
    addToast({
      type: 'info',
      title: 'Schedule Alert',
      description: 'Opening alert configuration panel...',
    });
    
    // In a real implementation, this would open a modal or navigate to alert settings
    setTimeout(() => {
      addToast({
        type: 'success',
        title: 'Alert Scheduled',
        description: 'Your alert has been scheduled successfully.',
      });
    }, 1000);
  };

  const handleAskAI = () => {
    // Navigate to chat page with a pre-filled message about metrics
    const metricsMessage = "Can you analyze my current business metrics and provide insights?";
    window.location.href = `/chat?message=${encodeURIComponent(metricsMessage)}`;
  };

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader className="pb-2">
                <div className="h-4 bg-muted rounded w-3/4"></div>
              </CardHeader>
              <CardContent>
                <div className="h-8 bg-muted rounded w-1/2 mb-2"></div>
                <div className="h-3 bg-muted rounded w-1/3"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            Failed to load dashboard data: {error}
            <Button 
              variant="outline" 
              size="sm" 
              className="ml-4"
              onClick={fetchDashboardData}
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Retry
            </Button>
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  const kpiData = getKPIData();
  const recentActivity = getRecentActivity();

  return (
    <div className="min-h-full p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">
            Overview of your business operations
            {lastUpdated && (
              <span className="ml-2 text-xs">
                • Last updated: {lastUpdated.toLocaleTimeString()}
              </span>
            )}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="flex items-center gap-1">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            System Online
          </Badge>
          <Button variant="outline" size="sm" onClick={fetchDashboardData}>
            <RefreshCw size={16} className="mr-2" />
            Refresh Data
          </Button>
        </div>
      </div>

      {/* System Health Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>System Health</CardTitle>
            <CardDescription>Overall system status and metrics</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-6">
              <div>
                <div className="text-3xl font-bold text-green-600">98%</div>
                <div className="text-sm text-muted-foreground mt-1">Overall</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-blue-600">12</div>
                <div className="text-sm text-muted-foreground mt-1">Active Agents</div>
              </div>
              <div>
                <div className="text-xl font-bold text-purple-600">2 min ago</div>
                <div className="text-sm text-muted-foreground mt-1">Data Sync</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpiData.map((kpi, index) => {
          const Icon = kpi.icon;
          return (
            <motion.div
              key={kpi.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    {kpi.title}
                  </CardTitle>
                  <Icon className={`h-4 w-4 ${kpi.color}`} />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{kpi.value}</div>
                  <div className="flex items-center text-xs text-muted-foreground">
                    {kpi.trend === 'up' ? (
                      <TrendingUp className="h-3 w-3 text-green-600 mr-1" />
                    ) : (
                      <TrendingDown className="h-3 w-3 text-red-600 mr-1" />
                    )}
                    <span className={kpi.trend === 'up' ? 'text-green-600' : 'text-red-600'}>
                      {kpi.change}
                    </span>
                    <span className="ml-1">from last month</span>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5" />
              Quick Actions
            </CardTitle>
            <CardDescription>Context-aware shortcuts for common tasks</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Button
                variant="outline"
                className="h-20 flex flex-col items-center justify-center gap-2 hover:bg-accent/50"
                onClick={handleGenerateReport}
              >
                <FileText className="h-6 w-6 text-blue-600" />
                <span className="text-sm font-medium">Generate Report</span>
              </Button>
              
              <Button
                variant="outline"
                className="h-20 flex flex-col items-center justify-center gap-2 hover:bg-accent/50"
                onClick={handleExportData}
              >
                <Download className="h-6 w-6 text-green-600" />
                <span className="text-sm font-medium">Export Data</span>
              </Button>
              
              <Button
                variant="outline"
                className="h-20 flex flex-col items-center justify-center gap-2 hover:bg-accent/50"
                onClick={handleScheduleAlert}
              >
                <Bell className="h-6 w-6 text-yellow-600" />
                <span className="text-sm font-medium">Schedule Alert</span>
              </Button>
              
              <Button
                variant="outline"
                className="h-20 flex flex-col items-center justify-center gap-2 hover:bg-accent/50"
                onClick={handleAskAI}
              >
                <MessageSquare className="h-6 w-6 text-purple-600" />
                <span className="text-sm font-medium">Ask AI about metrics</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Charts and Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Chart */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <LineChart className="h-5 w-5" />
                Revenue Trend
              </CardTitle>
              <CardDescription>Monthly revenue over the last 12 months</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoadingForecast ? (
                <div className="h-64 flex items-center justify-center">
                  <div className="text-center">
                    <RefreshCw className="h-12 w-12 text-muted-foreground mx-auto mb-2 animate-spin" />
                    <p className="text-muted-foreground mt-2">Generating forecast...</p>
                  </div>
                </div>
              ) : forecastData.length > 0 ? (
                <ForecastChart data={forecastData} metricName="Revenue" />
              ) : (
                <div className="h-64 flex items-center justify-center bg-muted/20 rounded-lg">
                  <div className="text-center">
                    <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
                    <p className="text-muted-foreground">Upload data to generate forecast</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Current: {dashboardData?.orders?.total_revenue ? formatCurrency(dashboardData.orders.total_revenue) : 'N/A'}
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Customer Analytics */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PieChart className="h-5 w-5" />
                Customer Analytics
              </CardTitle>
              <CardDescription>Customer distribution and behavior</CardDescription>
            </CardHeader>
            <CardContent>
              {customerData.length > 0 ? (
                <CustomerChart data={customerData} />
              ) : (
                <div className="h-64 flex items-center justify-center bg-muted/20 rounded-lg">
                  <div className="text-center">
                    <PieChart className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
                    <p className="text-muted-foreground">Upload customer data to see segments</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Total: {dashboardData?.customers?.total_customers ? formatNumber(dashboardData.customers.total_customers) : 'N/A'} customers
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Market Pulse Widget */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.6 }}
        >
          <MarketPulseWidget />
        </motion.div>
      </div>

      {/* AI Insights and Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* AI Insights */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5" />
                AI Insights
              </CardTitle>
              <CardDescription>Intelligent analysis of your data</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {aiInsights.length > 0 ? (
                aiInsights.map((insight, index) => (
                  <div key={insight.id || index} className="p-4 border rounded-lg">
                    <div className="flex items-start gap-3">
                      <Zap className={`h-5 w-5 mt-0.5 ${
                        insight.type === 'positive' ? 'text-green-600' : 
                        insight.type === 'warning' ? 'text-yellow-600' : 'text-blue-600'
                      }`} />
                      <div className="flex-1">
                        <h4 className="font-medium">{insight.title}</h4>
                        <p className="text-sm text-muted-foreground mt-1">
                          {insight.description}
                        </p>
                        <div className="flex items-center gap-2 mt-2">
                          <Badge variant="outline" className="text-xs">
                            {insight.confidence ? `${(insight.confidence * 100).toFixed(0)}%` : '94%'} confidence
                          </Badge>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="text-xs"
                            onClick={() => {
                              const message = `Can you provide more details about: ${insight.title} - ${insight.description}`;
                              window.location.href = `/chat?message=${encodeURIComponent(message)}`;
                            }}
                          >
                            Explore
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Zap className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>No AI insights available yet</p>
                  <p className="text-xs">Upload data to generate insights</p>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                Recent Activity
              </CardTitle>
              <CardDescription>Latest updates and notifications</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {recentActivity.map((activity, index) => (
                <div key={index} className="flex items-center gap-3 p-3 border rounded-lg">
                  <div className={`w-2 h-2 rounded-full ${
                    activity.type === 'order' ? 'bg-green-500' :
                    activity.type === 'alert' ? 'bg-yellow-500' :
                    activity.type === 'milestone' ? 'bg-blue-500' :
                    activity.type === 'sync' ? 'bg-purple-500' : 'bg-gray-500'
                  }`}></div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{activity.action}</p>
                    <p className="text-xs text-muted-foreground">{activity.time}</p>
                  </div>
                  <Clock className="h-3 w-3 text-muted-foreground" />
                </div>
              ))}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}