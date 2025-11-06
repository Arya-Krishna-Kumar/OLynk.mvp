'use client';

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

interface ForecastDataPoint {
  date: string;
  value: number;
  lower: number;
  upper: number;
}

interface ForecastChartProps {
  data: ForecastDataPoint[];
  metricName?: string;
}

export default function ForecastChart({ data, metricName = 'Metric' }: ForecastChartProps) {
  if (!data || data.length === 0) {
    return (
      <div className="w-full h-64 flex items-center justify-center bg-muted/20 rounded-lg">
        <p className="text-muted-foreground">No forecast data available</p>
      </div>
    );
  }

  // Format data for Recharts
  const chartData = data.map(point => ({
    date: new Date(point.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    forecast: point.value,
    lower: point.lower,
    upper: point.upper
  }));

  return (
    <div className="w-full">
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" opacity={0.3} />
          <XAxis 
            dataKey="date" 
            tick={{ fill: '#9ca3af', fontSize: 12 }}
            stroke="#6b7280"
          />
          <YAxis 
            tick={{ fill: '#9ca3af', fontSize: 12 }}
            stroke="#6b7280"
            tickFormatter={(value) => `$${value.toLocaleString()}`}
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: '#1f2937', 
              border: '1px solid #374151',
              borderRadius: '8px',
              color: '#f3f4f6'
            }}
            formatter={(value: any, name: string) => [
              `$${Number(value).toLocaleString()}`,
              name === 'forecast' ? 'Forecast' : name === 'lower' ? 'Lower Bound' : 'Upper Bound'
            ]}
          />
          <Legend 
            wrapperStyle={{ color: '#9ca3af' }}
            formatter={(value) => value === 'forecast' ? 'Forecast' : value === 'lower' ? 'Lower' : 'Upper'}
          />
          {/* Confidence interval area */}
          <Line 
            type="monotone" 
            dataKey="upper" 
            stroke="#8b5cf6" 
            dot={false} 
            strokeDasharray="5 5"
            strokeWidth={1.5}
            opacity={0.5}
          />
          <Line 
            type="monotone" 
            dataKey="lower" 
            stroke="#8b5cf6" 
            dot={false} 
            strokeDasharray="5 5"
            strokeWidth={1.5}
            opacity={0.5}
          />
          {/* Main forecast line */}
          <Line 
            type="monotone" 
            dataKey="forecast" 
            stroke="#3b82f6" 
            dot={false}
            strokeWidth={2}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

