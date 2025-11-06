'use client';

import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';
import { endpoints } from '@/lib/api/endpoints';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { LoadingCard, LoadingSkeleton } from '@/components/ui/loading';
import { AlertCircle } from 'lucide-react';

export default function RevenueChart() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['revenue-trend'],
    queryFn: async () => {
      const response = await apiClient.get(endpoints.data.revenueTrend);
      return response.data;
    },
  });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Revenue Trend</CardTitle>
        </CardHeader>
        <CardContent>
          <LoadingCard 
            title="Loading revenue data..."
            description="Fetching your revenue trends"
            className="h-[300px]"
          />
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Revenue Trend</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] flex flex-col items-center justify-center text-center">
            <AlertCircle className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-2">Unable to load revenue data</h3>
            <p className="text-sm text-muted-foreground">
              There was an error loading your revenue trends. Please try again later.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Use real data from API, show empty state if error
  const chartData = data || [];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Revenue Trend</CardTitle>
        {!data || data.length === 0 ? (
          <p className="text-sm text-muted-foreground">No revenue data available</p>
        ) : null}
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis dataKey="date" stroke="#9CA3AF" />
            <YAxis stroke="#9CA3AF" />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: '#1F2937', 
                border: '1px solid #374151',
                borderRadius: '6px'
              }} 
            />
            <Line 
              type="monotone" 
              dataKey="revenue" 
              stroke="#3B82F6" 
              strokeWidth={2}
              dot={{ fill: '#3B82F6', strokeWidth: 2, r: 4 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
