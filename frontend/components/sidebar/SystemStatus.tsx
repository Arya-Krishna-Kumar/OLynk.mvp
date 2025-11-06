// Based on Section 8.3: System Status (Always Present)

'use client';

import { useState, useEffect } from 'react';
import { Activity, CheckCircle, AlertTriangle, XCircle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

interface SystemHealth {
  overall: 'healthy' | 'warning' | 'critical';
  percentage: number;
  activeAgents: number;
  lastSync: string;
  dataSyncStatus: 'synced' | 'syncing' | 'error';
}

export default function SystemStatus() {
  const [health, setHealth] = useState<SystemHealth>({
    overall: 'healthy',
    percentage: 98,
    activeAgents: 12,
    lastSync: '2 minutes ago',
    dataSyncStatus: 'synced'
  });

  const getHealthIcon = (status: SystemHealth['overall']) => {
    switch (status) {
      case 'healthy':
        return <CheckCircle className="w-5 h-5 text-success" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-warning" />;
      case 'critical':
        return <XCircle className="w-5 h-5 text-error" />;
    }
  };

  const getHealthColor = (status: SystemHealth['overall']) => {
    switch (status) {
      case 'healthy':
        return 'text-success';
      case 'warning':
        return 'text-warning';
      case 'critical':
        return 'text-error';
    }
  };

  const getSyncIcon = (status: SystemHealth['dataSyncStatus']) => {
    switch (status) {
      case 'synced':
        return <CheckCircle className="w-4 h-4 text-success" />;
      case 'syncing':
        return <Activity className="w-4 h-4 text-primary animate-pulse" />;
      case 'error':
        return <XCircle className="w-4 h-4 text-error" />;
    }
  };

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm font-medium text-foreground">System Health</span>
          </div>
          {getHealthIcon(health.overall)}
        </div>

        <div className="space-y-3">
          {/* Overall Health */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-muted-foreground">Overall</span>
              <span className={`text-sm font-medium ${getHealthColor(health.overall)}`}>
                {health.percentage}%
              </span>
            </div>
            <div className="w-full bg-muted rounded-full h-2">
              <div 
                className={`h-2 rounded-full transition-all duration-300 ${
                  health.overall === 'healthy' ? 'bg-success' :
                  health.overall === 'warning' ? 'bg-warning' : 'bg-error'
                }`}
                style={{ width: `${health.percentage}%` }}
              />
            </div>
          </div>

          {/* Active Agents */}
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">Active Agents</span>
            <span className="text-sm font-medium text-foreground">
              {health.activeAgents}
            </span>
          </div>

          {/* Data Sync Status */}
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">Data Sync</span>
            <div className="flex items-center gap-1">
              {getSyncIcon(health.dataSyncStatus)}
              <span className="text-xs text-muted-foreground">
                {health.lastSync}
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
