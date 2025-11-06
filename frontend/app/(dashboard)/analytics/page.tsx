// Based on Section 7.5: Advanced Analytics & Insights Deep Dive

'use client';

import { useState, useEffect } from 'react';
import { Filter, Download, RefreshCw, BarChart3, TrendingUp, PieChart, LineChart, Calendar, Share2, Plus, Settings, Eye, EyeOff } from 'lucide-react';
import { apiClient } from '@/lib/api/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import FilterPanel from '@/components/analytics/FilterPanel';
import ChartBuilder from '@/components/analytics/ChartBuilder';
import InsightsPanel from '@/components/analytics/InsightsPanel';
import DateRangePicker from '@/components/analytics/DateRangePicker';
import ExportModal from '@/components/analytics/ExportModal';

interface AnalyticsData {
  revenue: number;
  orders: number;
  customers: number;
  conversion: number;
  trends: Array<{ date: string; value: number }>;
  topProducts: Array<{ name: string; value: number; change: number }>;
  correlations: Array<{ metric1: string; metric2: string; correlation: number }>;
}

interface SavedAnalysis {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  lastModified: string;
  isPublic: boolean;
}

const DEFAULT_SAVED_ANALYSES: SavedAnalysis[] = [];

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [filters, setFilters] = useState({
    dateRange: '30d',
    category: 'all',
    status: 'all',
    customDateRange: null as { start: string; end: string } | null
  });
  const [selectedChartType, setSelectedChartType] = useState<'line' | 'bar' | 'pie'>('line');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [savedAnalyses, setSavedAnalyses] = useState<SavedAnalysis[]>(DEFAULT_SAVED_ANALYSES);
  const [selectedDateRange, setSelectedDateRange] = useState('last_30_days');
  const [isRealTimeEnabled, setIsRealTimeEnabled] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  useEffect(() => {
    fetchAnalyticsData();
  }, [filters]);

  // Simulate real-time updates
  useEffect(() => {
    if (isRealTimeEnabled) {
      const interval = setInterval(() => {
        setLastUpdated(new Date());
        // In real implementation, would fetch updated data
        fetchAnalyticsData();
      }, 30000); // Update every 30 seconds

      return () => clearInterval(interval);
    }
  }, [isRealTimeEnabled]);

  const fetchAnalyticsData = async () => {
    setIsLoading(true);
    try {
      const response = await apiClient.get('/api/analytics', { 
        params: { 
          date_range: filters.dateRange,
          category: filters.category 
        } 
      });
      setData(response.data);
    } catch (error) {
      console.error('Error fetching analytics data:', error);
      setData(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleExport = (format: 'pdf' | 'csv' | 'image') => {
    console.log(`Exporting analytics report as ${format}...`);
    setIsExportModalOpen(false);
  };

  const handleShare = () => {
    console.log('Sharing analysis...');
  };

  const handleSaveAnalysis = () => {
    console.log('Saving current analysis...');
  };

  const formatDateRange = (range: string) => {
    const ranges: Record<string, string> = {
      'today': 'Today',
      'yesterday': 'Yesterday',
      'last_7_days': 'Last 7 days',
      'last_30_days': 'Last 30 days',
      'last_90_days': 'Last 90 days',
      'this_month': 'This month',
      'last_month': 'Last month',
      'this_quarter': 'This quarter',
      'last_quarter': 'Last quarter',
      'this_year': 'This year',
      'last_year': 'Last year',
      'custom': 'Custom range'
    };
    return ranges[range] || range;
  };

  const chartTypes = [
    { type: 'line', icon: LineChart, label: 'Line Chart' },
    { type: 'bar', icon: BarChart3, label: 'Bar Chart' },
    { type: 'pie', icon: PieChart, label: 'Pie Chart' }
  ] as const;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Advanced Analytics</h1>
          <p className="text-muted-foreground mt-1">
            Deep dive into your business data with AI-powered insights
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => setIsDatePickerOpen(true)}>
            <Calendar className="w-4 h-4 mr-2" />
            {formatDateRange(selectedDateRange)}
          </Button>
          <Button variant="outline" onClick={() => setIsFilterOpen(true)}>
            <Filter className="w-4 h-4 mr-2" />
            Filters
          </Button>
          <Button variant="outline" onClick={() => setIsRealTimeEnabled(!isRealTimeEnabled)}>
            {isRealTimeEnabled ? <EyeOff className="w-4 h-4 mr-2" /> : <Eye className="w-4 h-4 mr-2" />}
            {isRealTimeEnabled ? 'Pause' : 'Resume'} Live
          </Button>
          <Button variant="outline" onClick={() => setIsExportModalOpen(true)}>
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          <Button variant="outline" onClick={handleShare}>
            <Share2 className="w-4 h-4 mr-2" />
            Share
          </Button>
          <Button onClick={handleSaveAnalysis}>
            <Plus className="w-4 h-4 mr-2" />
            Save Analysis
          </Button>
        </div>
      </div>

      {/* Real-time Status */}
      {isRealTimeEnabled && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <div className="w-2 h-2 bg-success rounded-full animate-pulse" />
          <span>Live data</span>
          <span>•</span>
          <span>Last updated: {lastUpdated.toLocaleTimeString()}</span>
          <Button variant="ghost" size="sm" onClick={() => setLastUpdated(new Date())}>
            <RefreshCw className="w-3 h-3 mr-1" />
            Refresh
          </Button>
        </div>
      )}

      {/* Saved Analyses */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Saved Analyses</span>
            <Button variant="outline" size="sm">
              <Settings className="w-4 h-4 mr-2" />
              Manage
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {savedAnalyses.map((analysis) => (
              <Card key={analysis.id} className="cursor-pointer hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-semibold text-foreground">{analysis.name}</h3>
                    <Badge variant="outline" className={analysis.isPublic ? 'bg-primary/10 text-primary' : 'bg-muted/10 text-muted-foreground'}>
                      {analysis.isPublic ? 'Public' : 'Private'}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mb-3">{analysis.description}</p>
                  <div className="text-xs text-muted-foreground">
                    Modified {new Date(analysis.lastModified).toLocaleDateString()}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Filter Panel */}
        <div className="lg:col-span-1">
          <FilterPanel 
            filters={filters}
            onFiltersChange={setFilters}
          />
        </div>

        {/* Main Analytics Content */}
        <div className="lg:col-span-3 space-y-6">
          {/* Chart Type Selector */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Visualization
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 mb-4">
                <span className="text-sm font-medium text-muted-foreground">Chart Type:</span>
                <div className="flex gap-1">
                  {chartTypes.map(({ type, icon: Icon, label }) => (
                    <Button
                      key={type}
                      variant={selectedChartType === type ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setSelectedChartType(type)}
                    >
                      <Icon className="w-4 h-4 mr-2" />
                      {label}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Chart Builder */}
              <ChartBuilder 
                data={data}
                chartType={selectedChartType}
                isLoading={isLoading}
              />
            </CardContent>
          </Card>

          {/* AI Insights Panel */}
          <InsightsPanel 
            correlations={data?.correlations || []}
            isLoading={isLoading}
          />

          {/* Top Products */}
          <Card>
            <CardHeader>
              <CardTitle>Top Performing Products</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-3">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="flex items-center justify-between">
                      <div className="h-4 bg-muted rounded w-1/3 animate-pulse"></div>
                      <div className="h-4 bg-muted rounded w-16 animate-pulse"></div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-3">
                  {data?.topProducts.map((product, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border border-border rounded-lg">
                      <div>
                        <div className="font-medium text-foreground">{product.name}</div>
                        <div className="text-sm text-muted-foreground">
                          ${product.value.toLocaleString()} revenue
                        </div>
                      </div>
                      <div className="text-right">
                        <div className={`text-sm font-medium ${
                          product.change > 0 ? 'text-success' : 'text-error'
                        }`}>
                          {product.change > 0 ? '+' : ''}{product.change}%
                        </div>
                        <div className="text-xs text-muted-foreground">vs last period</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Date Range Picker Modal */}
      {isDatePickerOpen && (
        <DateRangePicker
          selectedRange={selectedDateRange}
          onRangeChange={setSelectedDateRange}
          onClose={() => setIsDatePickerOpen(false)}
        />
      )}

      {/* Export Modal */}
      {isExportModalOpen && (
        <ExportModal
          onExport={handleExport}
          onClose={() => setIsExportModalOpen(false)}
        />
      )}
    </div>
  );
}
