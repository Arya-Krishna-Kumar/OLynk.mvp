// Based on Section 7.3: KPI Card Component Design

'use client';

import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';
import { endpoints } from '@/lib/api/endpoints';
import { Card, CardContent } from '@/components/ui/card';
import { TrendingUp, TrendingDown } from 'lucide-react';

export default function KPICards() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['dashboard-summary'],
    queryFn: async () => {
      const response = await apiClient.get(endpoints.data.summary);
      return response.data;
    },
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-4 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="p-6">
            <div className="animate-pulse">
              <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
              <div className="h-8 bg-muted rounded w-1/2 mb-2"></div>
              <div className="h-4 bg-muted rounded w-1/3"></div>
            </div>
          </Card>
        ))}
      </div>
    );
  }

  if (error) {
    // Show error state when API fails
    return (
      <div className="grid grid-cols-4 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="p-6">
            <div className="text-xs uppercase tracking-wide text-muted-foreground mb-2">
              Loading...
            </div>
            <div className="text-[32px] font-bold mb-2 text-muted-foreground">
              --
            </div>
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              Unable to load data
            </div>
          </Card>
        ))}
      </div>
    );
  }

  // Use real data when available
  const orders = data?.orders || {};
  const metrics = [
    {
      label: 'Total Orders',
      value: orders.total_orders?.toLocaleString() || '0',
      change: '+12.5%',
      trend: 'up',
    },
    {
      label: 'Total Revenue',
      value: `$${orders.total_revenue?.toLocaleString() || '0'}`,
      change: '+8.2%',
      trend: 'up',
    },
    {
      label: 'Avg Order Value',
      value: `$${orders.avg_order_value?.toFixed(2) || '0.00'}`,
      change: '-2.1%',
      trend: 'down',
    },
    {
      label: 'Unique Customers',
      value: orders.unique_customers?.toLocaleString() || '0',
      change: '+15.3%',
      trend: 'up',
    },
  ];

  return (
    <div className="grid grid-cols-4 gap-6">
      {metrics.map((metric) => (
        <Card key={metric.label} className="p-6">
          <div className="text-xs uppercase tracking-wide text-muted-foreground mb-2">
            {metric.label}
          </div>
          <div className="text-[32px] font-bold mb-2">
            {metric.value}
          </div>
          <div className={`flex items-center gap-1 text-sm ${
            metric.trend === 'up' ? 'text-success' : 'text-error'
          }`}>
            {metric.trend === 'up' ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
            {metric.change}
            <span className="text-muted-foreground ml-1">vs. previous period</span>
          </div>
        </Card>
      ))}
    </div>
  );
}
