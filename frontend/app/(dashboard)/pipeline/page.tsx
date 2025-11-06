'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import apiService from '@/lib/api/apiService';
import { Database, Activity, CheckCircle } from 'lucide-react';

interface PipelineStatus {
  total_embeddings: number;
  recent_embeddings_24h: number;
  source_breakdown: Array<{source: string; count: number}>;
  worker_status: string;
  last_sync: string;
}

export default function PipelinePage() {
  const [status, setStatus] = useState<PipelineStatus | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadStatus();
    const interval = setInterval(loadStatus, 10000); // Refresh every 10s
    return () => clearInterval(interval);
  }, []);

  const loadStatus = async () => {
    try {
      const response = await apiService.getPipelineStatus();
      setStatus(response);
    } catch (error) {
      console.error('Failed to load pipeline status:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Data Pipeline Status</h1>
        <p className="text-muted-foreground">
          Real-time monitoring of embeddings, memory sync, and worker status
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Embeddings</CardTitle>
            <Database className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{status?.total_embeddings || 0}</div>
            <p className="text-xs text-muted-foreground">Across all sources</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Last 24 Hours</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{status?.recent_embeddings_24h || 0}</div>
            <p className="text-xs text-muted-foreground">New vectors generated</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Worker Status</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Badge variant={status?.worker_status === 'active' ? 'default' : 'secondary'}>
                {status?.worker_status || 'unknown'}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Last sync: {status?.last_sync ? new Date(status.last_sync).toLocaleTimeString() : 'N/A'}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Source Breakdown</CardTitle>
          <CardDescription>Embeddings by data source</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">
              Loading pipeline status...
            </div>
          ) : status?.source_breakdown && status.source_breakdown.length > 0 ? (
            <div className="space-y-4">
              {status.source_breakdown.map((source) => (
                <div key={source.source} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">{source.source}</span>
                    <span className="text-muted-foreground">{source.count} vectors</span>
                  </div>
                  <Progress 
                    value={(source.count / (status.total_embeddings || 1)) * 100} 
                    className="h-2"
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              No embeddings generated yet. Upload data to start generating vectors.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

