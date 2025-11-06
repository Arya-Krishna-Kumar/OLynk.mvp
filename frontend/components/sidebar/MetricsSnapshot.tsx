// Based on Section 8.3: Key Metrics Snapshot

'use client';

import { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

interface Metric {
  label: string;
  value: string;
  change: number;
  trend: 'up' | 'down' | 'flat';
  sparkline?: number[];
}

interface MetricsSnapshotProps {
  context?: 'dashboard' | 'chat' | 'analytics';
}

export default function MetricsSnapshot({ context = 'dashboard' }: MetricsSnapshotProps) {
  const [metrics, setMetrics] = useState<Metric[]>([]);

  useEffect(() => {
    // Context-aware metrics based on current page
    const contextMetrics: Record<string, Metric[]> = {
      dashboard: [
        { label: 'Revenue', value: '$45.6K', change: 8.2, trend: 'up', sparkline: [12000, 15000, 18000, 16000, 22000, 25000] },
        { label: 'Orders', value: '1,247', change: 12.5, trend: 'up', sparkline: [200, 250, 300, 280, 350, 400] },
        { label: 'Customers', value: '342', change: -2.1, trend: 'down', sparkline: [50, 60, 70, 65, 80, 75] },
        { label: 'Conversion', value: '3.2%', change: 0.5, trend: 'flat', sparkline: [2.8, 3.0, 3.1, 2.9, 3.2, 3.2] }
      ],
      chat: [
        { label: 'Active Chats', value: '12', change: 15.3, trend: 'up' },
        { label: 'Avg Response', value: '2.3s', change: -8.1, trend: 'down' },
        { label: 'Satisfaction', value: '4.8/5', change: 2.1, trend: 'up' },
        { label: 'Resolved', value: '89%', change: 5.2, trend: 'up' }
      ],
      analytics: [
        { label: 'Queries Run', value: '156', change: 22.1, trend: 'up' },
        { label: 'Data Points', value: '2.4M', change: 18.7, trend: 'up' },
        { label: 'Insights', value: '23', change: 12.3, trend: 'up' },
        { label: 'Accuracy', value: '94.2%', change: 1.8, trend: 'up' }
      ]
    };

    setMetrics(contextMetrics[context] || contextMetrics.dashboard);
  }, [context]);

  const getTrendIcon = (trend: Metric['trend']) => {
    switch (trend) {
      case 'up':
        return <TrendingUp className="w-3 h-3 text-success" />;
      case 'down':
        return <TrendingDown className="w-3 h-3 text-error" />;
      case 'flat':
        return <Minus className="w-3 h-3 text-muted-foreground" />;
    }
  };

  const getTrendColor = (trend: Metric['trend']) => {
    switch (trend) {
      case 'up':
        return 'text-success';
      case 'down':
        return 'text-error';
      case 'flat':
        return 'text-muted-foreground';
    }
  };

  return (
    <Card>
      <CardContent className="p-4">
        <div className="mb-3">
          <h3 className="text-sm font-medium text-foreground">Key Metrics</h3>
          <p className="text-xs text-muted-foreground">
            {context === 'dashboard' && 'Business overview'}
            {context === 'chat' && 'Conversation metrics'}
            {context === 'analytics' && 'Analysis performance'}
          </p>
        </div>

        <div className="space-y-3">
          {metrics.map((metric, index) => (
            <div key={index} className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">{metric.label}</span>
                <div className="flex items-center gap-1">
                  {getTrendIcon(metric.trend)}
                  <span className={`text-xs ${getTrendColor(metric.trend)}`}>
                    {metric.change > 0 ? '+' : ''}{metric.change}%
                  </span>
                </div>
              </div>
              <div className="text-sm font-semibold text-foreground">
                {metric.value}
              </div>
              
              {/* Mini Sparkline */}
              {metric.sparkline && (
                <div className="flex items-end gap-0.5 h-4">
                  {metric.sparkline.map((value, i) => {
                    const max = Math.max(...metric.sparkline!);
                    const height = (value / max) * 100;
                    return (
                      <div
                        key={i}
                        className="bg-primary/30 rounded-sm"
                        style={{ 
                          width: '3px', 
                          height: `${height}%`,
                          minHeight: '2px'
                        }}
                      />
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
