// Based on Section 6.2: Integration Card Design

'use client';

import { useState } from 'react';
import { Check, ExternalLink, Database, Key, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface Integration {
  id: string;
  name: string;
  category: string;
  description: string;
  logo: string;
  status: 'available' | 'connected' | 'error';
  authType: 'oauth' | 'api_key' | 'database';
}

interface IntegrationGridProps {
  integrations: Integration[];
  onSelect: (integration: Integration) => void;
}

export default function IntegrationGrid({ integrations, onSelect }: IntegrationGridProps) {
  const getStatusIcon = (status: Integration['status']) => {
    switch (status) {
      case 'connected':
        return <Check className="w-4 h-4 text-success" />;
      case 'error':
        return <div className="w-4 h-4 rounded-full bg-error" />;
      default:
        return null;
    }
  };

  const getAuthIcon = (authType: Integration['authType']) => {
    switch (authType) {
      case 'oauth':
        return <Shield className="w-4 h-4 text-muted-foreground" />;
      case 'api_key':
        return <Key className="w-4 h-4 text-muted-foreground" />;
      case 'database':
        return <Database className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getButtonText = (status: Integration['status']) => {
    switch (status) {
      case 'connected':
        return 'Configure';
      case 'error':
        return 'Retry';
      default:
        return 'Connect';
    }
  };

  const getButtonVariant = (status: Integration['status']) => {
    switch (status) {
      case 'connected':
        return 'secondary' as const;
      case 'error':
        return 'destructive' as const;
      default:
        return 'default' as const;
    }
  };

  if (integrations.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-center">
        <div className="text-4xl mb-4">🔍</div>
        <h3 className="text-lg font-medium text-foreground mb-2">No integrations found</h3>
        <p className="text-muted-foreground">
          Try adjusting your search or filter criteria
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {integrations.map((integration) => (
        <Card 
          key={integration.id}
          className="group cursor-pointer transition-all duration-200 hover:shadow-lg hover:scale-[1.02]"
          onClick={() => onSelect(integration)}
        >
          <div className="p-4">
            {/* Logo and Status */}
            <div className="flex items-center justify-between mb-3">
              <div className="text-4xl">{integration.logo}</div>
              <div className="flex items-center gap-2">
                {getStatusIcon(integration.status)}
                {getAuthIcon(integration.authType)}
              </div>
            </div>

            {/* Name and Description */}
            <div className="mb-4">
              <h3 className="font-medium text-foreground mb-1">{integration.name}</h3>
              <p className="text-sm text-muted-foreground line-clamp-2">
                {integration.description}
              </p>
            </div>

            {/* Category Badge */}
            <div className="mb-4">
              <span className="inline-block px-2 py-1 text-xs bg-muted text-muted-foreground rounded-md">
                {integration.category}
              </span>
            </div>

            {/* Connect Button */}
            <Button 
              variant={getButtonVariant(integration.status)}
              className="w-full"
              onClick={(e) => {
                e.stopPropagation();
                onSelect(integration);
              }}
            >
              {getButtonText(integration.status)}
              {integration.status === 'connected' && (
                <ExternalLink className="w-4 h-4 ml-2" />
              )}
            </Button>
          </div>
        </Card>
      ))}
    </div>
  );
}
