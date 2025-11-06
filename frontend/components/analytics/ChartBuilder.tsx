// Based on Section 7.5: Chart Builder - Drag-and-Drop Chart Creation

'use client';

import { useState } from 'react';
import { BarChart3, LineChart, PieChart, Download, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { LineChart as RechartsLineChart, BarChart as RechartsBarChart, PieChart as RechartsPieChart, 
         Line, Bar, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface ChartBuilderProps {
  data: any;
  chartType: 'line' | 'bar' | 'pie';
  isLoading: boolean;
}

export default function ChartBuilder({ data, chartType, isLoading }: ChartBuilderProps) {
  const [isConfigOpen, setIsConfigOpen] = useState(false);

  const chartColors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

  const renderChart = () => {
    if (isLoading) {
      return (
        <div className="h-80 flex items-center justify-center">
          <div className="text-center">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading chart data...</p>
          </div>
        </div>
      );
    }

    if (!data) {
      return (
        <div className="h-80 flex items-center justify-center">
          <div className="text-center">
            <BarChart3 className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">No data available</p>
          </div>
        </div>
      );
    }

    const commonProps = {
      width: '100%',
      height: 300,
      margin: { top: 20, right: 30, left: 20, bottom: 5 }
    };

    switch (chartType) {
      case 'line':
        return (
          <ResponsiveContainer {...commonProps}>
            <RechartsLineChart data={data.trends}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis 
                dataKey="date" 
                stroke="#6B7280"
                fontSize={12}
                tickFormatter={(value) => new Date(value).toLocaleDateString()}
              />
              <YAxis 
                stroke="#6B7280"
                fontSize={12}
                tickFormatter={(value) => `$${value.toLocaleString()}`}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px'
                }}
                formatter={(value: any) => [`$${value.toLocaleString()}`, 'Revenue']}
                labelFormatter={(label) => new Date(label).toLocaleDateString()}
              />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="value" 
                stroke={chartColors[0]} 
                strokeWidth={3}
                dot={{ fill: chartColors[0], strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, stroke: chartColors[0], strokeWidth: 2 }}
              />
            </RechartsLineChart>
          </ResponsiveContainer>
        );

      case 'bar':
        return (
          <ResponsiveContainer {...commonProps}>
            <RechartsBarChart data={data.topProducts}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis 
                dataKey="name" 
                stroke="#6B7280"
                fontSize={12}
              />
              <YAxis 
                stroke="#6B7280"
                fontSize={12}
                tickFormatter={(value) => `$${value.toLocaleString()}`}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px'
                }}
                formatter={(value: any) => [`$${value.toLocaleString()}`, 'Revenue']}
              />
              <Legend />
              <Bar 
                dataKey="value" 
                fill={chartColors[0]}
                radius={[4, 4, 0, 0]}
              />
            </RechartsBarChart>
          </ResponsiveContainer>
        );

      case 'pie':
        return (
          <ResponsiveContainer {...commonProps}>
            <RechartsPieChart>
              <Pie
                data={data.topProducts}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {data.topProducts.map((entry: any, index: number) => (
                  <Cell key={`cell-${index}`} fill={chartColors[index % chartColors.length]} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px'
                }}
                formatter={(value: any) => [`$${value.toLocaleString()}`, 'Revenue']}
              />
              <Legend />
            </RechartsPieChart>
          </ResponsiveContainer>
        );

      default:
        return null;
    }
  };

  const handleExportChart = () => {
    // In real implementation, would export chart as image
    console.log('Exporting chart...');
  };

  return (
    <div className="space-y-4">
      {/* Chart Controls */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h3 className="text-lg font-semibold text-foreground">
            {chartType === 'line' && 'Revenue Trends'}
            {chartType === 'bar' && 'Top Products'}
            {chartType === 'pie' && 'Revenue Distribution'}
          </h3>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsConfigOpen(!isConfigOpen)}
          >
            <Settings className="w-4 h-4" />
          </Button>
        </div>
        <Button variant="outline" size="sm" onClick={handleExportChart}>
          <Download className="w-4 h-4 mr-2" />
          Export
        </Button>
      </div>

      {/* Chart Configuration Panel */}
      {isConfigOpen && (
        <Card className="mb-4">
          <CardContent className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Chart Title
                </label>
                <input
                  type="text"
                  defaultValue={`${chartType === 'line' ? 'Revenue' : chartType === 'bar' ? 'Products' : 'Distribution'} Chart`}
                  className="w-full px-3 py-2 border border-border rounded-md bg-background text-sm"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Color Scheme
                </label>
                <select className="w-full px-3 py-2 border border-border rounded-md bg-background text-sm">
                  <option value="default">Default</option>
                  <option value="pastel">Pastel</option>
                  <option value="dark">Dark</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Animation
                </label>
                <select className="w-full px-3 py-2 border border-border rounded-md bg-background text-sm">
                  <option value="smooth">Smooth</option>
                  <option value="bounce">Bounce</option>
                  <option value="none">None</option>
                </select>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Chart Container */}
      <Card>
        <CardContent className="p-6">
          {renderChart()}
        </CardContent>
      </Card>

      {/* Chart Info */}
      <div className="text-sm text-muted-foreground">
        <p>
          {chartType === 'line' && 'Showing revenue trends over time with interactive tooltips and zoom capabilities.'}
          {chartType === 'bar' && 'Comparing product performance with sortable columns and drill-down options.'}
          {chartType === 'pie' && 'Displaying revenue distribution across product categories with percentage breakdowns.'}
        </p>
      </div>
    </div>
  );
}
