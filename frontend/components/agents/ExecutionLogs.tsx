// Based on Section 2.2: Execution Logs Component

'use client';

import { useState, useEffect } from 'react';
import { CheckCircle, XCircle, Clock, RefreshCw, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface LogEntry {
  id: string;
  timestamp: string;
  status: 'success' | 'error' | 'warning' | 'info';
  message: string;
  duration?: number;
  details?: string;
}

interface ExecutionLogsProps {
  agentName: string;
}

export default function ExecutionLogs({ agentName }: ExecutionLogsProps) {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'success' | 'error' | 'warning'>('all');

  useEffect(() => {
    fetchLogs();
  }, [agentName]);

  const fetchLogs = async () => {
    setIsLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      const mockLogs: LogEntry[] = [
        {
          id: '1',
          timestamp: '2024-01-15T10:30:00Z',
          status: 'success',
          message: 'Data ingestion completed successfully',
          duration: 2.3,
          details: 'Processed 1,247 records from 3 data sources'
        },
        {
          id: '2',
          timestamp: '2024-01-15T10:28:00Z',
          status: 'success',
          message: 'Data cleaning completed successfully',
          duration: 1.8,
          details: 'Cleaned and normalized 1,247 records'
        },
        {
          id: '3',
          timestamp: '2024-01-15T10:25:00Z',
          status: 'error',
          message: 'Data validation failed',
          duration: 0.5,
          details: 'Schema validation error: Missing required field "customer_id"'
        },
        {
          id: '4',
          timestamp: '2024-01-15T10:20:00Z',
          status: 'warning',
          message: 'Slow performance detected',
          duration: 5.2,
          details: 'Execution time exceeded normal threshold by 2.1 seconds'
        },
        {
          id: '5',
          timestamp: '2024-01-15T10:15:00Z',
          status: 'success',
          message: 'Feature engineering completed',
          duration: 3.1,
          details: 'Generated 15 new features from raw data'
        }
      ];
      
      setLogs(mockLogs);
      setIsLoading(false);
    }, 1000);
  };

  const getStatusIcon = (status: LogEntry['status']) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="w-4 h-4 text-success" />;
      case 'error':
        return <XCircle className="w-4 h-4 text-error" />;
      case 'warning':
        return <Clock className="w-4 h-4 text-warning" />;
      case 'info':
        return <Clock className="w-4 h-4 text-primary" />;
    }
  };

  const getStatusColor = (status: LogEntry['status']) => {
    switch (status) {
      case 'success':
        return 'text-success';
      case 'error':
        return 'text-error';
      case 'warning':
        return 'text-warning';
      case 'info':
        return 'text-primary';
    }
  };

  const filteredLogs = logs.filter(log => 
    filter === 'all' || log.status === filter
  );

  const handleExport = () => {
    // In real implementation, would export logs
    console.log('Exporting logs...');
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Clock className="w-5 h-5" />
            Execution Logs - {agentName}
          </CardTitle>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={fetchLogs} disabled={isLoading}>
              <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Button variant="outline" size="sm" onClick={handleExport}>
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </div>
        </div>
        
        {/* Filter Buttons */}
        <div className="flex gap-2">
          {(['all', 'success', 'error', 'warning'] as const).map((status) => (
            <Button
              key={status}
              variant={filter === status ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilter(status)}
            >
              {status === 'all' ? 'All' : status.charAt(0).toUpperCase() + status.slice(1)}
            </Button>
          ))}
        </div>
      </CardHeader>
      
      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center gap-3 p-3 border border-border rounded-lg">
                <div className="w-4 h-4 bg-muted rounded animate-pulse"></div>
                <div className="flex-1">
                  <div className="h-4 bg-muted rounded w-3/4 mb-2 animate-pulse"></div>
                  <div className="h-3 bg-muted rounded w-1/2 animate-pulse"></div>
                </div>
                <div className="h-6 bg-muted rounded w-16 animate-pulse"></div>
              </div>
            ))}
          </div>
        ) : filteredLogs.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-4xl mb-4">📋</div>
            <h3 className="text-lg font-medium text-foreground mb-2">
              No logs found
            </h3>
            <p className="text-muted-foreground">
              No execution logs match your current filter
            </p>
          </div>
        ) : (
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {filteredLogs.map((log) => (
              <div key={log.id} className="flex items-start gap-3 p-3 border border-border rounded-lg hover:bg-accent/50 transition-colors">
                {getStatusIcon(log.status)}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-sm font-medium ${getStatusColor(log.status)}`}>
                      {log.message}
                    </span>
                    {log.duration && (
                      <span className="text-xs text-muted-foreground">
                        ({log.duration}s)
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-muted-foreground mb-1">
                    {new Date(log.timestamp).toLocaleString()}
                  </div>
                  {log.details && (
                    <div className="text-xs text-muted-foreground">
                      {log.details}
                    </div>
                  )}
                </div>
                <Badge variant="outline" className={getStatusColor(log.status)}>
                  {log.status}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
