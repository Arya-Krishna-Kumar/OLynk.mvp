// Based on Section 2.2: Workflow Builder - Visual Workflow Creation

'use client';

import { useState } from 'react';
import { Plus, Play, Save, Trash2, ArrowRight, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface WorkflowStep {
  id: string;
  agentName: string;
  displayName: string;
  type: 'agent' | 'condition' | 'delay';
  config: Record<string, any>;
}

interface Workflow {
  id: string;
  name: string;
  description: string;
  steps: WorkflowStep[];
  isActive: boolean;
}

const AVAILABLE_AGENTS = [
  { name: 'data_ingestion', displayName: 'Data Ingestion', category: 'Data Integration' },
  { name: 'data_cleaning', displayName: 'Data Cleaning', category: 'Data Integration' },
  { name: 'data_validation', displayName: 'Data Validation', category: 'Data Integration' },
  { name: 'feature_engineering', displayName: 'Feature Engineering', category: 'Analytics' },
  { name: 'forecasting', displayName: 'Forecasting', category: 'Analytics' },
  { name: 'anomaly_detection', displayName: 'Anomaly Detection', category: 'Analytics' },
  { name: 'strategic_planning', displayName: 'Strategic Planning', category: 'Intelligence' },
];

export default function WorkflowBuilder() {
  const [workflows, setWorkflows] = useState<Workflow[]>([
    {
      id: '1',
      name: 'Data Processing Pipeline',
      description: 'Complete data processing workflow',
      isActive: true,
      steps: [
        { id: '1', agentName: 'data_ingestion', displayName: 'Data Ingestion', type: 'agent', config: {} },
        { id: '2', agentName: 'data_cleaning', displayName: 'Data Cleaning', type: 'agent', config: {} },
        { id: '3', agentName: 'data_validation', displayName: 'Data Validation', type: 'agent', config: {} },
      ]
    }
  ]);
  
  const [selectedWorkflow, setSelectedWorkflow] = useState<Workflow | null>(workflows[0]);
  const [isCreating, setIsCreating] = useState(false);
  const [newWorkflowName, setNewWorkflowName] = useState('');

  const handleCreateWorkflow = () => {
    if (!newWorkflowName.trim()) return;
    
    const newWorkflow: Workflow = {
      id: Date.now().toString(),
      name: newWorkflowName,
      description: 'New workflow',
      steps: [],
      isActive: false
    };
    
    setWorkflows(prev => [...prev, newWorkflow]);
    setSelectedWorkflow(newWorkflow);
    setNewWorkflowName('');
    setIsCreating(false);
  };

  const handleAddStep = (agentName: string) => {
    if (!selectedWorkflow) return;
    
    const agent = AVAILABLE_AGENTS.find(a => a.name === agentName);
    if (!agent) return;
    
    const newStep: WorkflowStep = {
      id: Date.now().toString(),
      agentName: agent.name,
      displayName: agent.displayName,
      type: 'agent',
      config: {}
    };
    
    setWorkflows(prev => prev.map(workflow => 
      workflow.id === selectedWorkflow.id
        ? { ...workflow, steps: [...workflow.steps, newStep] }
        : workflow
    ));
    
    setSelectedWorkflow(prev => prev ? {
      ...prev,
      steps: [...prev.steps, newStep]
    } : null);
  };

  const handleRemoveStep = (stepId: string) => {
    if (!selectedWorkflow) return;
    
    setWorkflows(prev => prev.map(workflow => 
      workflow.id === selectedWorkflow.id
        ? { ...workflow, steps: workflow.steps.filter(step => step.id !== stepId) }
        : workflow
    ));
    
    setSelectedWorkflow(prev => prev ? {
      ...prev,
      steps: prev.steps.filter(step => step.id !== stepId)
    } : null);
  };

  const handleExecuteWorkflow = (workflowId: string) => {
    console.log('Executing workflow:', workflowId);
    // In real implementation, would trigger workflow execution
  };

  const handleSaveWorkflow = () => {
    console.log('Saving workflow:', selectedWorkflow);
    // In real implementation, would save workflow configuration
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5" />
            Workflow Builder
          </CardTitle>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => setIsCreating(true)}>
              <Plus className="w-4 h-4 mr-2" />
              New Workflow
            </Button>
            {selectedWorkflow && (
              <>
                <Button variant="outline" onClick={() => handleSaveWorkflow()}>
                  <Save className="w-4 h-4 mr-2" />
                  Save
                </Button>
                <Button onClick={() => handleExecuteWorkflow(selectedWorkflow.id)}>
                  <Play className="w-4 h-4 mr-2" />
                  Execute
                </Button>
              </>
            )}
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Workflow List */}
          <div className="lg:col-span-1">
            <div className="space-y-2">
              <Label className="text-sm font-medium">Workflows</Label>
              <div className="space-y-1">
                {workflows.map((workflow) => (
                  <button
                    key={workflow.id}
                    onClick={() => setSelectedWorkflow(workflow)}
                    className={`w-full text-left p-3 rounded-lg border transition-colors ${
                      selectedWorkflow?.id === workflow.id
                        ? 'border-primary bg-primary/10'
                        : 'border-border hover:bg-accent'
                    }`}
                  >
                    <div className="font-medium text-foreground">{workflow.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {workflow.steps.length} step{workflow.steps.length !== 1 ? 's' : ''}
                    </div>
                    <div className="flex items-center gap-1 mt-1">
                      <div className={`w-2 h-2 rounded-full ${
                        workflow.isActive ? 'bg-success' : 'bg-muted-foreground'
                      }`} />
                      <span className="text-xs text-muted-foreground">
                        {workflow.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Workflow Canvas */}
          <div className="lg:col-span-2">
            {selectedWorkflow ? (
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold text-foreground">{selectedWorkflow.name}</h3>
                  <p className="text-sm text-muted-foreground">{selectedWorkflow.description}</p>
                </div>

                <div className="space-y-3">
                  {selectedWorkflow.steps.length === 0 ? (
                    <div className="text-center py-8 border-2 border-dashed border-border rounded-lg">
                      <div className="text-4xl mb-4">🔗</div>
                      <h3 className="text-lg font-medium text-foreground mb-2">
                        No steps added
                      </h3>
                      <p className="text-muted-foreground">
                        Add agents from the sidebar to build your workflow
                      </p>
                    </div>
                  ) : (
                    selectedWorkflow.steps.map((step, index) => (
                      <div key={step.id} className="flex items-center gap-3">
                        <div className="flex-1 flex items-center gap-3 p-3 border border-border rounded-lg bg-card">
                          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-medium text-sm">
                            {index + 1}
                          </div>
                          <div className="flex-1">
                            <div className="font-medium text-foreground">{step.displayName}</div>
                            <div className="text-sm text-muted-foreground">{step.agentName}</div>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRemoveStep(step.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                        {index < selectedWorkflow.steps.length - 1 && (
                          <ArrowRight className="w-4 h-4 text-muted-foreground" />
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <div className="text-4xl mb-4">⚙️</div>
                <h3 className="text-lg font-medium text-foreground mb-2">
                  Select a workflow
                </h3>
                <p className="text-muted-foreground">
                  Choose a workflow from the sidebar to view and edit it
                </p>
              </div>
            )}
          </div>

          {/* Agent Library */}
          <div className="lg:col-span-1">
            <div className="space-y-2">
              <Label className="text-sm font-medium">Available Agents</Label>
              <div className="space-y-1">
                {AVAILABLE_AGENTS.map((agent) => (
                  <button
                    key={agent.name}
                    onClick={() => handleAddStep(agent.name)}
                    className="w-full text-left p-2 rounded-lg border border-border hover:bg-accent transition-colors"
                  >
                    <div className="font-medium text-sm text-foreground">{agent.displayName}</div>
                    <div className="text-xs text-muted-foreground">{agent.category}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Create Workflow Modal */}
        {isCreating && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
            <div className="bg-card border border-border rounded-lg p-6 w-full max-w-md">
              <h3 className="text-lg font-semibold text-foreground mb-4">Create New Workflow</h3>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="workflowName">Workflow Name</Label>
                  <Input
                    id="workflowName"
                    value={newWorkflowName}
                    onChange={(e) => setNewWorkflowName(e.target.value)}
                    placeholder="Enter workflow name"
                    className="mt-1"
                  />
                </div>
                <div className="flex gap-2">
                  <Button onClick={handleCreateWorkflow} className="flex-1">
                    Create
                  </Button>
                  <Button variant="outline" onClick={() => setIsCreating(false)} className="flex-1">
                    Cancel
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
