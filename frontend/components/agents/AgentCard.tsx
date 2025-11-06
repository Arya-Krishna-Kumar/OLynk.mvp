// Based on Section 2.2: Agent Card Component

'use client';

import { Play, Pause, RotateCcw, AlertTriangle, CheckCircle, Clock, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface Agent {
  name: string;
  displayName: string;
  description: string;
  status: 'running' | 'stopped' | 'error' | 'idle';
  lastRun: string;
  nextRun: string;
  priority: 'high' | 'medium' | 'low';
  dependencies: string[];
  layer: number;
  category: string;
}

interface AgentCardProps {
  agent: Agent;
  onAction: (agentName: string, action: 'start' | 'stop' | 'restart') => void;
  onSelect: () => void;
  isSelected: boolean;
  isLoading: boolean;
}

export default function AgentCard({ agent, onAction, onSelect, isSelected, isLoading }: AgentCardProps) {
  const getStatusIcon = (status: Agent['status']) => {
    switch (status) {
      case 'running':
        return <CheckCircle className="w-4 h-4 text-success" />;
      case 'error':
        return <XCircle className="w-4 h-4 text-error" />;
      case 'stopped':
        return <Pause className="w-4 h-4 text-warning" />;
      case 'idle':
        return <Clock className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getStatusColor = (status: Agent['status']) => {
    switch (status) {
      case 'running':
        return 'border-success/20 bg-success/5';
      case 'error':
        return 'border-error/20 bg-error/5';
      case 'stopped':
        return 'border-warning/20 bg-warning/5';
      case 'idle':
        return 'border-muted/20 bg-muted/5';
    }
  };

  const getPriorityColor = (priority: Agent['priority']) => {
    switch (priority) {
      case 'high':
        return 'bg-error/10 text-error';
      case 'medium':
        return 'bg-warning/10 text-warning';
      case 'low':
        return 'bg-muted/10 text-muted-foreground';
    }
  };

  return (
    <Card 
      className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
        isSelected ? 'ring-2 ring-primary' : ''
      }`}
      onClick={onSelect}
    >
      <div className={`p-4 border-l-4 ${getStatusColor(agent.status)}`}>
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            {getStatusIcon(agent.status)}
            <div>
              <h3 className="font-medium text-foreground">{agent.displayName}</h3>
              <p className="text-sm text-muted-foreground">{agent.description}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className={getPriorityColor(agent.priority)}>
              {agent.priority}
            </Badge>
            <Badge variant="outline">
              Layer {agent.layer}
            </Badge>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-3 text-sm">
          <div>
            <span className="text-muted-foreground">Last Run:</span>
            <div className="font-medium">{agent.lastRun}</div>
          </div>
          <div>
            <span className="text-muted-foreground">Next Run:</span>
            <div className="font-medium">{agent.nextRun}</div>
          </div>
        </div>

        {agent.dependencies.length > 0 && (
          <div className="mb-3">
            <span className="text-xs text-muted-foreground">Dependencies:</span>
            <div className="flex flex-wrap gap-1 mt-1">
              {agent.dependencies.map((dep) => (
                <span key={dep} className="text-xs bg-muted px-2 py-1 rounded">
                  {dep}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="flex items-center justify-between">
          <span className="text-xs text-muted-foreground">{agent.category}</span>
          <div className="flex gap-1">
            {agent.status === 'running' ? (
              <Button
                size="sm"
                variant="outline"
                onClick={(e) => {
                  e.stopPropagation();
                  onAction(agent.name, 'stop');
                }}
                disabled={isLoading}
              >
                <Pause className="w-3 h-3" />
              </Button>
            ) : (
              <Button
                size="sm"
                variant="outline"
                onClick={(e) => {
                  e.stopPropagation();
                  onAction(agent.name, 'start');
                }}
                disabled={isLoading}
              >
                <Play className="w-3 h-3" />
              </Button>
            )}
            <Button
              size="sm"
              variant="outline"
              onClick={(e) => {
                e.stopPropagation();
                onAction(agent.name, 'restart');
              }}
              disabled={isLoading}
            >
              <RotateCcw className="w-3 h-3" />
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}
