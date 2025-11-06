// Based on Section 2.2: Background Agents Management Interface

'use client';

import { useState, useEffect } from 'react';
import { Play, Pause, Settings, Clock, CheckCircle, XCircle, AlertTriangle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import AgentCard from '@/components/agents/AgentCard';
import ExecutionLogs from '@/components/agents/ExecutionLogs';
import WorkflowBuilder from '@/components/agents/WorkflowBuilder';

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

const AGENTS: Agent[] = [
  // Layer 1: Data Integration
  {
    name: 'data_ingestion',
    displayName: 'Data Ingestion Agent',
    description: 'Ingests data from various sources and prepares it for processing',
    status: 'running',
    lastRun: '2 minutes ago',
    nextRun: 'In 4 minutes',
    priority: 'high',
    dependencies: [],
    layer: 1,
    category: 'Data Integration'
  },
  {
    name: 'data_cleaning',
    displayName: 'Data Cleaning Agent',
    description: 'Cleans and normalizes incoming data',
    status: 'running',
    lastRun: '1 minute ago',
    nextRun: 'In 3 minutes',
    priority: 'high',
    dependencies: ['data_ingestion'],
    layer: 1,
    category: 'Data Integration'
  },
  {
    name: 'data_validation',
    displayName: 'Data Validation Agent',
    description: 'Validates data quality and schema compliance',
    status: 'idle',
    lastRun: '5 minutes ago',
    nextRun: 'In 1 minute',
    priority: 'high',
    dependencies: ['data_cleaning'],
    layer: 1,
    category: 'Data Integration'
  },

  // Layer 2: Analytics Features
  {
    name: 'feature_engineering',
    displayName: 'Feature Engineering Agent',
    description: 'Creates derived features and metrics from raw data',
    status: 'running',
    lastRun: '3 minutes ago',
    nextRun: 'In 2 minutes',
    priority: 'medium',
    dependencies: ['data_validation'],
    layer: 2,
    category: 'Analytics'
  },
  {
    name: 'forecasting',
    displayName: 'Forecasting Agent',
    description: 'Generates predictive models and forecasts',
    status: 'running',
    lastRun: '4 minutes ago',
    nextRun: 'In 1 minute',
    priority: 'medium',
    dependencies: ['feature_engineering'],
    layer: 2,
    category: 'Analytics'
  },
  {
    name: 'anomaly_detection',
    displayName: 'Anomaly Detection Agent',
    description: 'Identifies unusual patterns and anomalies in data',
    status: 'error',
    lastRun: '10 minutes ago',
    nextRun: 'In 5 minutes',
    priority: 'high',
    dependencies: ['feature_engineering'],
    layer: 2,
    category: 'Analytics'
  },

  // Layer 3: Intelligence & Strategy
  {
    name: 'strategic_planning',
    displayName: 'Strategic Planning Agent',
    description: 'Provides strategic insights and recommendations',
    status: 'idle',
    lastRun: '1 hour ago',
    nextRun: 'In 30 minutes',
    priority: 'medium',
    dependencies: ['forecasting', 'anomaly_detection'],
    layer: 3,
    category: 'Intelligence'
  },
  {
    name: 'competitive_analysis',
    displayName: 'Competitive Analysis Agent',
    description: 'Analyzes competitive landscape and market trends',
    status: 'stopped',
    lastRun: '2 hours ago',
    nextRun: 'Manual',
    priority: 'low',
    dependencies: [],
    layer: 3,
    category: 'Intelligence'
  },
  {
    name: 'market_intelligence',
    displayName: 'Market Intelligence Agent',
    description: 'Gathers and analyzes market intelligence data',
    status: 'idle',
    lastRun: '3 hours ago',
    nextRun: 'In 1 hour',
    priority: 'low',
    dependencies: [],
    layer: 3,
    category: 'Intelligence'
  }
];

export default function AgentsPage() {
  const [agents, setAgents] = useState<Agent[]>(AGENTS);
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'logs' | 'workflows'>('overview');
  const [isLoading, setIsLoading] = useState(false);

  const handleAgentAction = async (agentName: string, action: 'start' | 'stop' | 'restart') => {
    setIsLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      setAgents(prev => prev.map(agent => {
        if (agent.name === agentName) {
          switch (action) {
            case 'start':
              return { ...agent, status: 'running' as const };
            case 'stop':
              return { ...agent, status: 'stopped' as const };
            case 'restart':
              return { ...agent, status: 'running' as const, lastRun: 'Just now' };
            default:
              return agent;
          }
        }
        return agent;
      }));
      setIsLoading(false);
    }, 1000);
  };

  const getStatusCounts = () => {
    return agents.reduce((acc, agent) => {
      acc[agent.status] = (acc[agent.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
  };

  const statusCounts = getStatusCounts();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Agent Management</h1>
          <p className="text-muted-foreground mt-1">
            Monitor and control your background AI agents
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => window.location.reload()}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh All
          </Button>
          <Button>
            <Settings className="w-4 h-4 mr-2" />
            Configure
          </Button>
        </div>
      </div>

      {/* Status Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-success" />
              <span className="text-sm font-medium text-foreground">Running</span>
            </div>
            <div className="text-2xl font-bold text-success mt-1">
              {statusCounts.running || 0}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-muted-foreground" />
              <span className="text-sm font-medium text-foreground">Idle</span>
            </div>
            <div className="text-2xl font-bold text-muted-foreground mt-1">
              {statusCounts.idle || 0}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <XCircle className="w-5 h-5 text-error" />
              <span className="text-sm font-medium text-foreground">Error</span>
            </div>
            <div className="text-2xl font-bold text-error mt-1">
              {statusCounts.error || 0}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Pause className="w-5 h-5 text-warning" />
              <span className="text-sm font-medium text-foreground">Stopped</span>
            </div>
            <div className="text-2xl font-bold text-warning mt-1">
              {statusCounts.stopped || 0}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Agents List */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Agent Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {agents.map((agent) => (
                  <AgentCard
                    key={agent.name}
                    agent={agent}
                    onAction={handleAgentAction}
                    onSelect={() => setSelectedAgent(agent)}
                    isSelected={selectedAgent?.name === agent.name}
                    isLoading={isLoading}
                  />
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Agent Details */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Agent Details</CardTitle>
            </CardHeader>
            <CardContent>
              {selectedAgent ? (
                <div className="space-y-4">
                  <div>
                    <h3 className="font-medium text-foreground">{selectedAgent.displayName}</h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      {selectedAgent.description}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Status:</span>
                      <Badge variant={
                        selectedAgent.status === 'running' ? 'secondary' :
                        selectedAgent.status === 'error' ? 'destructive' :
                        selectedAgent.status === 'stopped' ? 'outline' : 'default'
                      }>
                        {selectedAgent.status}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Priority:</span>
                      <span className="text-sm font-medium">{selectedAgent.priority}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Layer:</span>
                      <span className="text-sm font-medium">{selectedAgent.layer}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Last Run:</span>
                      <span className="text-sm font-medium">{selectedAgent.lastRun}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Next Run:</span>
                      <span className="text-sm font-medium">{selectedAgent.nextRun}</span>
                    </div>
                  </div>

                  {selectedAgent.dependencies.length > 0 && (
                    <div>
                      <span className="text-sm text-muted-foreground">Dependencies:</span>
                      <div className="mt-1 space-y-1">
                        {selectedAgent.dependencies.map((dep) => (
                          <div key={dep} className="text-xs bg-muted px-2 py-1 rounded">
                            {dep}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" className="flex-1">
                      <Settings className="w-3 h-3 mr-1" />
                      Configure
                    </Button>
                    <Button size="sm" variant="outline" className="flex-1">
                      <Clock className="w-3 h-3 mr-1" />
                      Schedule
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="text-4xl mb-4">🤖</div>
                  <p className="text-muted-foreground">
                    Select an agent to view details
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Execution Logs */}
      {selectedAgent && (
        <ExecutionLogs agentName={selectedAgent.name} />
      )}

      {/* Workflow Builder */}
      <WorkflowBuilder />
    </div>
  );
}
