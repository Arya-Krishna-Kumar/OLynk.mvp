// Based on Section 7.3: Enhanced KPI Cards with Micro Visualizations

'use client';

import { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, Minus, MoreHorizontal, Download, Share2, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface KPIData {
  label: string;
  value: string;
  change: number;
  trend: 'up' | 'down' | 'flat';
  sparkline?: number[];
  format?: 'currency' | 'number' | 'percentage';
  lastUpdated?: Date;
}

interface EnhancedKPICardProps {
  data: KPIData;
  onExport?: () => void;
  onShare?: () => void;
  onRefresh?: () => void;
  isRealTime?: boolean;
}

export default function EnhancedKPICard({ 
  data, 
  onExport, 
  onShare, 
  onRefresh, 
  isRealTime = false 
}: EnhancedKPICardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(data.lastUpdated || new Date());

  // Simulate real-time updates
  useEffect(() => {
    if (isRealTime) {
      const interval = setInterval(() => {
        setLastUpdated(new Date());
      }, 30000); // Update every 30 seconds

      return () => clearInterval(interval);
    }
  }, [isRealTime]);

  const getTrendIcon = (trend: KPIData['trend']) => {
    switch (trend) {
      case 'up':
        return <TrendingUp className="w-4 h-4 text-success" />;
      case 'down':
        return <TrendingDown className="w-4 h-4 text-error" />;
      case 'flat':
        return <Minus className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getTrendColor = (trend: KPIData['trend']) => {
    switch (trend) {
      case 'up':
        return 'text-success';
      case 'down':
        return 'text-error';
      case 'flat':
        return 'text-muted-foreground';
    }
  };

  const renderSparkline = () => {
    if (!data.sparkline || data.sparkline.length === 0) return null;

    const max = Math.max(...data.sparkline);
    const min = Math.min(...data.sparkline);
    const range = max - min;

    return (
      <div className="h-12 w-full mt-2">
        <svg width="100%" height="100%" className="overflow-visible">
          <polyline
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            points={data.sparkline.map((value, index) => {
              const x = (index / (data.sparkline!.length - 1)) * 100;
              const y = 100 - ((value - min) / range) * 80;
              return `${x},${y}`;
            }).join(' ')}
            className={`${getTrendColor(data.trend)} opacity-60`}
          />
        </svg>
      </div>
    );
  };

  return (
    <Card 
      className={`transition-all duration-200 hover:shadow-md ${
        isHovered ? 'shadow-lg' : ''
      }`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
            {data.label}
          </CardTitle>
          <div className="flex items-center gap-1">
            {isRealTime && (
              <div className="w-2 h-2 bg-success rounded-full animate-pulse" />
            )}
            <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
              <MoreHorizontal className="w-3 h-3" />
            </Button>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-3">
        {/* Primary Value */}
        <div className="text-3xl font-bold text-foreground">
          {data.value}
        </div>

        {/* Trend Indicator */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1">
            {getTrendIcon(data.trend)}
            <span className={`text-sm font-medium ${getTrendColor(data.trend)}`}>
              {Math.abs(data.change)}%
            </span>
          </div>
          <span className="text-xs text-muted-foreground">vs. previous period</span>
        </div>

        {/* Micro Visualization (Sparkline) */}
        {renderSparkline()}

        {/* Last Updated */}
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>Last updated: {lastUpdated.toLocaleTimeString()}</span>
          {isRealTime && (
            <Badge variant="outline" className="text-xs">
              Live
            </Badge>
          )}
        </div>

        {/* Action Buttons (appear on hover) */}
        {isHovered && (
          <div className="flex items-center gap-2 pt-2 border-t border-border">
            {onRefresh && (
              <Button variant="ghost" size="sm" onClick={onRefresh}>
                <RefreshCw className="w-3 h-3 mr-1" />
                Refresh
              </Button>
            )}
            {onExport && (
              <Button variant="ghost" size="sm" onClick={onExport}>
                <Download className="w-3 h-3 mr-1" />
                Export
              </Button>
            )}
            {onShare && (
              <Button variant="ghost" size="sm" onClick={onShare}>
                <Share2 className="w-3 h-3 mr-1" />
                Share
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
