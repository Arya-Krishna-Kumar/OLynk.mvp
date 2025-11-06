// Based on Section 2.2: Alert Thresholds Component

'use client';

import { useState } from 'react';
import { Plus, Edit, Trash2, Bell, AlertTriangle, Clock, Database } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface AlertRule {
  id: string;
  name: string;
  type: 'performance' | 'error_rate' | 'data_quality' | 'custom';
  threshold: Record<string, any>;
  notificationChannels: string[];
  isActive: boolean;
  lastTriggered?: string;
  triggerCount: number;
}

interface AlertThresholdsProps {
  rules: AlertRule[];
  onUpdateRules: (rules: AlertRule[]) => void;
  onCreateRule: () => void;
}

export default function AlertThresholds({ rules, onUpdateRules, onCreateRule }: AlertThresholdsProps) {
  const [editingRule, setEditingRule] = useState<AlertRule | null>(null);

  const getTypeIcon = (type: AlertRule['type']) => {
    switch (type) {
      case 'performance':
        return <Clock className="w-4 h-4" />;
      case 'error_rate':
        return <AlertTriangle className="w-4 h-4" />;
      case 'data_quality':
        return <Database className="w-4 h-4" />;
      case 'custom':
        return <Bell className="w-4 h-4" />;
    }
  };

  const getTypeColor = (type: AlertRule['type']) => {
    switch (type) {
      case 'performance':
        return 'text-warning';
      case 'error_rate':
        return 'text-error';
      case 'data_quality':
        return 'text-primary';
      case 'custom':
        return 'text-muted-foreground';
    }
  };

  const formatThreshold = (threshold: Record<string, any>) => {
    return Object.entries(threshold)
      .map(([key, value]) => `${key}: ${value}`)
      .join(', ');
  };

  const handleToggleRule = (ruleId: string) => {
    onUpdateRules(rules.map(rule => 
      rule.id === ruleId ? { ...rule, isActive: !rule.isActive } : rule
    ));
  };

  const handleDeleteRule = (ruleId: string) => {
    onUpdateRules(rules.filter(rule => rule.id !== ruleId));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Alert Thresholds</h2>
          <p className="text-muted-foreground">
            Configure automated alerts for system monitoring
          </p>
        </div>
        <Button onClick={onCreateRule}>
          <Plus className="w-4 h-4 mr-2" />
          New Alert Rule
        </Button>
      </div>

      {/* Rules Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {rules.map((rule) => (
          <Card key={rule.id} className="relative">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={getTypeColor(rule.type)}>
                    {getTypeIcon(rule.type)}
                  </div>
                  <CardTitle className="text-base">{rule.name}</CardTitle>
                </div>
                <Badge variant="outline" className={rule.isActive ? 'bg-success/10 text-success' : 'bg-muted/10 text-muted-foreground'}>
                  {rule.isActive ? 'Active' : 'Inactive'}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <div className="text-sm text-muted-foreground mb-1">Threshold</div>
                <div className="text-sm font-medium text-foreground">
                  {formatThreshold(rule.threshold)}
                </div>
              </div>

              <div>
                <div className="text-sm text-muted-foreground mb-1">Notifications</div>
                <div className="flex gap-1">
                  {rule.notificationChannels.map((channel) => (
                    <Badge key={channel} variant="outline" className="text-xs">
                      {channel}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between text-sm">
                <div className="text-muted-foreground">
                  Triggered {rule.triggerCount} times
                </div>
                {rule.lastTriggered && (
                  <div className="text-muted-foreground">
                    {new Date(rule.lastTriggered).toLocaleDateString()}
                  </div>
                )}
              </div>

              <div className="flex gap-2 pt-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => handleToggleRule(rule.id)}
                >
                  {rule.isActive ? 'Disable' : 'Enable'}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setEditingRule(rule)}
                >
                  <Edit className="w-4 h-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDeleteRule(rule.id)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Empty State */}
      {rules.length === 0 && (
        <Card className="text-center py-12">
          <CardContent>
            <Bell className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">No Alert Rules</h3>
            <p className="text-muted-foreground mb-4">
              Create your first alert rule to start monitoring your system
            </p>
            <Button onClick={onCreateRule}>
              <Plus className="w-4 h-4 mr-2" />
              Create Alert Rule
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Edit Rule Modal */}
      {editingRule && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <Card className="w-full max-w-lg mx-4">
            <CardHeader>
              <CardTitle>Edit Alert Rule</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="editRuleName">Rule Name</Label>
                <Input 
                  id="editRuleName" 
                  defaultValue={editingRule.name}
                  placeholder="Enter rule name" 
                />
              </div>
              
              <div>
                <Label htmlFor="editRuleType">Rule Type</Label>
                <select 
                  id="editRuleType" 
                  defaultValue={editingRule.type}
                  className="w-full px-3 py-2 border border-border rounded-md bg-background"
                >
                  <option value="performance">Performance</option>
                  <option value="error_rate">Error Rate</option>
                  <option value="data_quality">Data Quality</option>
                  <option value="custom">Custom</option>
                </select>
              </div>

              <div>
                <Label htmlFor="editThreshold">Threshold Configuration</Label>
                <Input 
                  id="editThreshold" 
                  defaultValue={formatThreshold(editingRule.threshold)}
                  placeholder="e.g., cpu_threshold: 85, memory_threshold: 90" 
                />
              </div>

              <div>
                <Label>Notification Channels</Label>
                <div className="flex gap-2 mt-2">
                  {['email', 'slack', 'webhook'].map((channel) => (
                    <label key={channel} className="flex items-center gap-2">
                      <input 
                        type="checkbox" 
                        defaultChecked={editingRule.notificationChannels.includes(channel)}
                        className="rounded border-border"
                      />
                      <span className="text-sm">{channel}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex gap-2">
                <Button className="flex-1">Save Changes</Button>
                <Button variant="outline" onClick={() => setEditingRule(null)} className="flex-1">
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
