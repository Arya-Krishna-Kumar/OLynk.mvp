'use client';

import { useState, useEffect } from 'react';
import { Plus, Settings, Trash2, RefreshCw, AlertCircle, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import IntegrationModal from '@/components/integrations/IntegrationModal';
import apiService from '@/lib/api/apiService';
import { useToast } from '@/components/ui/toast';

interface ConnectedIntegration {
  id: string;
  name: string;
  type: string;
  status: 'active' | 'error' | 'syncing';
  lastSync: string;
  recordCount: number;
  logo: string;
}

export default function IntegrationsPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [integrations, setIntegrations] = useState<ConnectedIntegration[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [syncingIds, setSyncingIds] = useState<Set<string>>(new Set());
  const { addToast } = useToast();

  useEffect(() => {
    fetchIntegrations();
  }, []);

  const fetchIntegrations = async () => {
    try {
      setIsLoading(true);
      const integrationsList = await apiService.getIntegrations();
      
      if (integrationsList && integrationsList.length > 0) {
        // Transform backend data to frontend format
        const transformed = integrationsList.map((integration: any) => ({
          id: integration.id,
          name: integration.connection_name || 'Unknown Integration',
          type: integration.integration_type,
          status: (integration.sync_status === 'success' ? 'active' : 'error') as ConnectedIntegration['status'],
          lastSync: integration.last_sync ? new Date(integration.last_sync).toLocaleString() : 'Never',
          recordCount: 0, // TODO: Get from analytics data count
          logo: getLogo(integration.integration_type)
        }));
        
        setIntegrations(transformed);
      }
    } catch (err: any) {
      console.error('Failed to fetch integrations:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const getLogo = (type: string) => {
    const logos: Record<string, string> = {
      shopify: '🛍️',
      salesforce: '🔵',
      stripe: '🟣',
      'google-analytics': '📊'
    };
    return logos[type] || '🔌';
  };

  const getStatusIcon = (status: ConnectedIntegration['status']) => {
    switch (status) {
      case 'active':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'error':
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      case 'syncing':
        return <RefreshCw className="w-4 h-4 text-blue-500 animate-spin" />;
    }
  };

  const getStatusBadge = (status: ConnectedIntegration['status']) => {
    switch (status) {
      case 'active':
        return <Badge variant="secondary" className="bg-green-500/10 text-green-500">Active</Badge>;
      case 'error':
        return <Badge variant="destructive">Error</Badge>;
      case 'syncing':
        return <Badge variant="outline" className="text-blue-500">Syncing</Badge>;
    }
  };

  const handleSync = async (integrationId: string) => {
    try {
      setSyncingIds(prev => new Set(prev).add(integrationId));
      
      addToast({
        type: 'info',
        title: 'Syncing',
        description: 'Syncing integration data...'
      });

      const result = await apiService.syncShopify(integrationId);
      
      if (result.success) {
        addToast({
          type: 'success',
          title: 'Sync Complete',
          description: `Synced ${result.order_count || 0} orders successfully`
        });
        await fetchIntegrations(); // Refresh the list
      } else {
        addToast({
          type: 'error',
          title: 'Sync Failed',
          description: result.error || 'Failed to sync integration'
        });
      }
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Sync Failed',
        description: apiService.handleError(err)
      });
    } finally {
      setSyncingIds(prev => {
        const next = new Set(prev);
        next.delete(integrationId);
        return next;
      });
    }
  };

  const handleDisconnect = (integrationId: string) => {
    // TODO: Implement disconnect
    console.log('Disconnecting integration:', integrationId);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Integrations</h1>
          <p className="text-muted-foreground mt-1">
            Manage your connected data sources and business tools
          </p>
        </div>
        <Button onClick={() => setIsModalOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Add Integration
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Integrations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{integrations.length}</div>
            <p className="text-xs text-muted-foreground">
              Connected sources
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Active Connections
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {integrations.filter(i => i.status === 'active').length}
            </div>
            <p className="text-xs text-muted-foreground">
              {integrations.filter(i => i.status === 'error').length} with issues
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Records
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {integrations.reduce((sum, i) => sum + i.recordCount, 0).toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              Across all sources
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Connected Integrations */}
      <Card>
        <CardHeader>
          <CardTitle>Connected Integrations</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-12">
              <RefreshCw className="w-8 h-8 mx-auto animate-spin text-muted-foreground" />
              <p className="text-muted-foreground mt-4">Loading integrations...</p>
            </div>
          ) : integrations.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-4xl mb-4">🔌</div>
              <h3 className="text-lg font-medium text-foreground mb-2">
                No integrations connected
              </h3>
              <p className="text-muted-foreground mb-4">
                Connect your first data source to start getting insights
              </p>
              <Button onClick={() => setIsModalOpen(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Add Your First Integration
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {integrations.map((integration) => (
                <div
                  key={integration.id}
                  className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-accent/50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="text-2xl">{integration.logo}</div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-medium text-foreground">{integration.name}</h3>
                        {getStatusIcon(integration.status)}
                        {getStatusBadge(integration.status)}
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                        <span>Last sync: {integration.lastSync}</span>
                        <span>{integration.recordCount.toLocaleString()} records</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {integration.type === 'shopify' && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleSync(integration.id)}
                        disabled={syncingIds.has(integration.id)}
                      >
                        <RefreshCw className={`w-4 h-4 mr-2 ${syncingIds.has(integration.id) ? 'animate-spin' : ''}`} />
                        Sync
                      </Button>
                    )}
                    <Button variant="outline" size="sm">
                      <Settings className="w-4 h-4 mr-2" />
                      Configure
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDisconnect(integration.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Integration Modal */}
      <IntegrationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
}
