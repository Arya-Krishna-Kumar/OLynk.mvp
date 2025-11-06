// Based on Section 2.2: Notification Channels Component

'use client';

import { useState } from 'react';
import { Mail, MessageSquare, Webhook, Plus, Edit, Trash2, TestTube } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface NotificationChannel {
  id: string;
  name: string;
  type: 'email' | 'slack' | 'webhook' | 'sms';
  config: Record<string, any>;
  isActive: boolean;
  lastTested?: string;
  testStatus?: 'success' | 'failed' | 'pending';
}

const MOCK_CHANNELS: NotificationChannel[] = [
  {
    id: '1',
    name: 'Admin Email',
    type: 'email',
    config: { 
      email: 'admin@company.com',
      subject_template: 'Alert: {rule_name}',
      body_template: 'Alert triggered at {timestamp}'
    },
    isActive: true,
    lastTested: '2024-01-15T10:00:00Z',
    testStatus: 'success'
  },
  {
    id: '2',
    name: 'Dev Team Slack',
    type: 'slack',
    config: { 
      webhook_url: 'https://hooks.slack.com/services/...',
      channel: '#alerts',
      username: 'Bugbot'
    },
    isActive: true,
    lastTested: '2024-01-15T09:30:00Z',
    testStatus: 'success'
  },
  {
    id: '3',
    name: 'Webhook Endpoint',
    type: 'webhook',
    config: { 
      url: 'https://api.company.com/webhooks/alerts',
      method: 'POST',
      headers: { 'Authorization': 'Bearer token' }
    },
    isActive: false,
    lastTested: '2024-01-14T15:20:00Z',
    testStatus: 'failed'
  }
];

export default function NotificationChannels() {
  const [channels, setChannels] = useState<NotificationChannel[]>(MOCK_CHANNELS);
  const [isCreating, setIsCreating] = useState(false);
  const [editingChannel, setEditingChannel] = useState<NotificationChannel | null>(null);
  const [testingChannel, setTestingChannel] = useState<string | null>(null);

  const getTypeIcon = (type: NotificationChannel['type']) => {
    switch (type) {
      case 'email':
        return <Mail className="w-4 h-4" />;
      case 'slack':
        return <MessageSquare className="w-4 h-4" />;
      case 'webhook':
        return <Webhook className="w-4 h-4" />;
      case 'sms':
        return <MessageSquare className="w-4 h-4" />;
    }
  };

  const getTypeColor = (type: NotificationChannel['type']) => {
    switch (type) {
      case 'email':
        return 'text-primary';
      case 'slack':
        return 'text-warning';
      case 'webhook':
        return 'text-success';
      case 'sms':
        return 'text-error';
    }
  };

  const getTestStatusColor = (status?: NotificationChannel['testStatus']) => {
    switch (status) {
      case 'success':
        return 'text-success';
      case 'failed':
        return 'text-error';
      case 'pending':
        return 'text-warning';
      default:
        return 'text-muted-foreground';
    }
  };

  const handleToggleChannel = (channelId: string) => {
    setChannels(prev => prev.map(channel => 
      channel.id === channelId ? { ...channel, isActive: !channel.isActive } : channel
    ));
  };

  const handleDeleteChannel = (channelId: string) => {
    setChannels(prev => prev.filter(channel => channel.id !== channelId));
  };

  const handleTestChannel = async (channelId: string) => {
    setTestingChannel(channelId);
    
    // Simulate API call
    setTimeout(() => {
      setChannels(prev => prev.map(channel => 
        channel.id === channelId 
          ? { 
              ...channel, 
              lastTested: new Date().toISOString(),
              testStatus: Math.random() > 0.5 ? 'success' : 'failed'
            }
          : channel
      ));
      setTestingChannel(null);
    }, 2000);
  };

  const renderChannelConfig = (channel: NotificationChannel) => {
    switch (channel.type) {
      case 'email':
        return (
          <div className="space-y-2">
            <div>
              <span className="text-sm text-muted-foreground">Email:</span>
              <div className="text-sm font-medium">{channel.config.email}</div>
            </div>
            <div>
              <span className="text-sm text-muted-foreground">Subject:</span>
              <div className="text-sm font-medium">{channel.config.subject_template}</div>
            </div>
          </div>
        );
      
      case 'slack':
        return (
          <div className="space-y-2">
            <div>
              <span className="text-sm text-muted-foreground">Channel:</span>
              <div className="text-sm font-medium">{channel.config.channel}</div>
            </div>
            <div>
              <span className="text-sm text-muted-foreground">Username:</span>
              <div className="text-sm font-medium">{channel.config.username}</div>
            </div>
          </div>
        );
      
      case 'webhook':
        return (
          <div className="space-y-2">
            <div>
              <span className="text-sm text-muted-foreground">URL:</span>
              <div className="text-sm font-medium truncate">{channel.config.url}</div>
            </div>
            <div>
              <span className="text-sm text-muted-foreground">Method:</span>
              <div className="text-sm font-medium">{channel.config.method}</div>
            </div>
          </div>
        );
      
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Notification Channels</h2>
          <p className="text-muted-foreground">
            Configure how alerts are delivered to your team
          </p>
        </div>
        <Button onClick={() => setIsCreating(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Add Channel
        </Button>
      </div>

      {/* Channels Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {channels.map((channel) => (
          <Card key={channel.id} className="relative">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={getTypeColor(channel.type)}>
                    {getTypeIcon(channel.type)}
                  </div>
                  <CardTitle className="text-base">{channel.name}</CardTitle>
                </div>
                <Badge variant="outline" className={channel.isActive ? 'bg-success/10 text-success' : 'bg-muted/10 text-muted-foreground'}>
                  {channel.isActive ? 'Active' : 'Inactive'}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {renderChannelConfig(channel)}

              <div className="flex items-center justify-between text-sm">
                <div className="text-muted-foreground">
                  Last tested: {channel.lastTested ? new Date(channel.lastTested).toLocaleDateString() : 'Never'}
                </div>
                {channel.testStatus && (
                  <Badge variant="outline" className={getTestStatusColor(channel.testStatus)}>
                    {channel.testStatus}
                  </Badge>
                )}
              </div>

              <div className="flex gap-2 pt-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => handleToggleChannel(channel.id)}
                >
                  {channel.isActive ? 'Disable' : 'Enable'}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleTestChannel(channel.id)}
                  disabled={testingChannel === channel.id}
                >
                  <TestTube className="w-4 h-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setEditingChannel(channel)}
                >
                  <Edit className="w-4 h-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDeleteChannel(channel.id)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Empty State */}
      {channels.length === 0 && (
        <Card className="text-center py-12">
          <CardContent>
            <Mail className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">No Notification Channels</h3>
            <p className="text-muted-foreground mb-4">
              Add notification channels to receive alerts
            </p>
            <Button onClick={() => setIsCreating(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Add Channel
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Create Channel Modal */}
      {isCreating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <Card className="w-full max-w-lg mx-4">
            <CardHeader>
              <CardTitle>Add Notification Channel</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="channelName">Channel Name</Label>
                <Input id="channelName" placeholder="Enter channel name" />
              </div>
              
              <div>
                <Label htmlFor="channelType">Channel Type</Label>
                <select 
                  id="channelType" 
                  className="w-full px-3 py-2 border border-border rounded-md bg-background"
                >
                  <option value="email">Email</option>
                  <option value="slack">Slack</option>
                  <option value="webhook">Webhook</option>
                  <option value="sms">SMS</option>
                </select>
              </div>

              <div>
                <Label htmlFor="channelConfig">Configuration</Label>
                <textarea 
                  id="channelConfig" 
                  placeholder="Enter configuration (JSON format)"
                  className="w-full px-3 py-2 border border-border rounded-md bg-background min-h-[100px]"
                />
              </div>

              <div className="flex gap-2">
                <Button className="flex-1">Create Channel</Button>
                <Button variant="outline" onClick={() => setIsCreating(false)} className="flex-1">
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Edit Channel Modal */}
      {editingChannel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <Card className="w-full max-w-lg mx-4">
            <CardHeader>
              <CardTitle>Edit Notification Channel</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="editChannelName">Channel Name</Label>
                <Input 
                  id="editChannelName" 
                  defaultValue={editingChannel.name}
                  placeholder="Enter channel name" 
                />
              </div>
              
              <div>
                <Label htmlFor="editChannelType">Channel Type</Label>
                <select 
                  id="editChannelType" 
                  defaultValue={editingChannel.type}
                  className="w-full px-3 py-2 border border-border rounded-md bg-background"
                >
                  <option value="email">Email</option>
                  <option value="slack">Slack</option>
                  <option value="webhook">Webhook</option>
                  <option value="sms">SMS</option>
                </select>
              </div>

              <div>
                <Label htmlFor="editChannelConfig">Configuration</Label>
                <textarea 
                  id="editChannelConfig" 
                  defaultValue={JSON.stringify(editingChannel.config, null, 2)}
                  placeholder="Enter configuration (JSON format)"
                  className="w-full px-3 py-2 border border-border rounded-md bg-background min-h-[100px]"
                />
              </div>

              <div className="flex gap-2">
                <Button className="flex-1">Save Changes</Button>
                <Button variant="outline" onClick={() => setEditingChannel(null)} className="flex-1">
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
