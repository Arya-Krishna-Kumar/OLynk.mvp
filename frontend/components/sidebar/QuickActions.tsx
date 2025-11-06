// Based on Section 8.3: Quick Actions

'use client';

import { useState } from 'react';
import { FileText, Download, Bell, MessageSquare, BarChart3, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

interface QuickActionsProps {
  context?: 'dashboard' | 'chat' | 'analytics';
}

export default function QuickActions({ context = 'dashboard' }: QuickActionsProps) {
  const [isGenerating, setIsGenerating] = useState(false);

  const getContextualActions = () => {
    switch (context) {
      case 'dashboard':
        return [
          { icon: FileText, label: 'Generate Report', action: 'report' },
          { icon: Download, label: 'Export Data', action: 'export' },
          { icon: Bell, label: 'Schedule Alert', action: 'alert' },
          { icon: MessageSquare, label: 'Ask AI about metrics', action: 'chat' }
        ];
      case 'chat':
        return [
          { icon: BarChart3, label: 'Analyze conversation', action: 'analyze' },
          { icon: FileText, label: 'Export transcript', action: 'export' },
          { icon: Settings, label: 'Chat settings', action: 'settings' },
          { icon: MessageSquare, label: 'New conversation', action: 'new-chat' }
        ];
      case 'analytics':
        return [
          { icon: BarChart3, label: 'Create visualization', action: 'chart' },
          { icon: Download, label: 'Export analysis', action: 'export' },
          { icon: FileText, label: 'Generate insights', action: 'insights' },
          { icon: Settings, label: 'Filter settings', action: 'filters' }
        ];
      default:
        return [];
    }
  };

  const handleAction = async (action: string) => {
    setIsGenerating(true);
    
    // Simulate action execution
    setTimeout(() => {
      setIsGenerating(false);
      console.log(`Executed action: ${action}`);
    }, 1000);
  };

  const actions = getContextualActions();

  return (
    <Card>
      <CardContent className="p-4">
        <div className="mb-3">
          <h3 className="text-sm font-medium text-foreground">Quick Actions</h3>
          <p className="text-xs text-muted-foreground">
            Context-aware shortcuts
          </p>
        </div>

        <div className="space-y-2">
          {actions.map((action, index) => {
            const Icon = action.icon;
            return (
              <Button
                key={index}
                variant="outline"
                size="sm"
                className="w-full justify-start h-8"
                onClick={() => handleAction(action.action)}
                disabled={isGenerating}
              >
                <Icon className="w-3 h-3 mr-2" />
                <span className="text-xs">{action.label}</span>
              </Button>
            );
          })}
        </div>

        {isGenerating && (
          <div className="mt-3 text-center">
            <div className="text-xs text-muted-foreground animate-pulse">
              Processing...
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}