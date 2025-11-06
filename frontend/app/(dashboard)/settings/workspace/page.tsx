'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { 
  Building2,
  Users,
  Globe,
  Save,
  Trash2,
  AlertCircle,
  Check
} from 'lucide-react';
import { useToast } from '@/components/ui/toast';

export default function WorkspaceSettingsPage() {
  const { addToast } = useToast();
  const [workspaceName, setWorkspaceName] = useState('OLynk Workspace');
  const [workspaceUrl, setWorkspaceUrl] = useState('olynk-workspace');
  const [isPublic, setIsPublic] = useState(false);
  const [allowInvites, setAllowInvites] = useState(true);
  const [autoApprove, setAutoApprove] = useState(false);

  const handleSaveWorkspace = () => {
    // Save workspace settings
    addToast({
      type: 'success',
      title: 'Workspace updated',
      description: 'Your workspace settings have been saved successfully.',
    });
  };

  const handleDeleteWorkspace = () => {
    // Delete workspace logic
    if (confirm('Are you sure you want to delete this workspace? This action cannot be undone.')) {
      addToast({
        type: 'error',
        title: 'Workspace deletion',
        description: 'Workspace deletion is not available in the current version.',
      });
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Building2 size={24} className="text-primary" />
          <div>
            <h1 className="text-2xl font-bold">Workspace Settings</h1>
            <p className="text-sm text-muted-foreground">
              Manage your workspace configuration and team settings
            </p>
          </div>
        </div>
        <Badge variant="secondary">Active</Badge>
      </div>

      {/* Workspace Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 size={20} />
            Workspace Information
          </CardTitle>
          <CardDescription>
            Update your workspace name and URL
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="workspace-name">Workspace Name</Label>
            <Input
              id="workspace-name"
              value={workspaceName}
              onChange={(e) => setWorkspaceName(e.target.value)}
              placeholder="Enter workspace name"
            />
            <p className="text-xs text-muted-foreground">
              This is how your workspace will appear to team members
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="workspace-url">Workspace URL</Label>
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">olynk.ai/</span>
              <Input
                id="workspace-url"
                value={workspaceUrl}
                onChange={(e) => setWorkspaceUrl(e.target.value)}
                placeholder="workspace-url"
                className="flex-1"
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Choose a unique URL for your workspace
            </p>
          </div>

          <div className="flex items-center justify-between pt-4">
            <Button onClick={handleSaveWorkspace}>
              <Save size={16} className="mr-2" />
              Save Changes
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Team & Access Control */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users size={20} />
            Team & Access Control
          </CardTitle>
          <CardDescription>
            Manage team member access and permissions
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Public Workspace</Label>
              <p className="text-sm text-muted-foreground">
                Make this workspace visible to everyone
              </p>
            </div>
            <Switch
              checked={isPublic}
              onCheckedChange={setIsPublic}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Allow Team Invites</Label>
              <p className="text-sm text-muted-foreground">
                Let team members invite others to the workspace
              </p>
            </div>
            <Switch
              checked={allowInvites}
              onCheckedChange={setAllowInvites}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Auto-approve Join Requests</Label>
              <p className="text-sm text-muted-foreground">
                Automatically approve requests to join this workspace
              </p>
            </div>
            <Switch
              checked={autoApprove}
              onCheckedChange={setAutoApprove}
            />
          </div>
        </CardContent>
      </Card>

      {/* Workspace Members */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users size={20} />
            Workspace Members
          </CardTitle>
          <CardDescription>
            Current members and their roles
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {/* Owner */}
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <Users size={20} className="text-primary" />
                </div>
                <div>
                  <div className="font-medium">You (Owner)</div>
                  <div className="text-sm text-muted-foreground">admin@olynk.ai</div>
                </div>
              </div>
              <Badge variant="default">Owner</Badge>
            </div>

            {/* Add member button */}
            <Button variant="outline" className="w-full">
              <Users size={16} className="mr-2" />
              Invite Team Members
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Data & Privacy */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe size={20} />
            Data & Privacy
          </CardTitle>
          <CardDescription>
            Manage workspace data and privacy settings
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
            <Check size={20} className="text-success" />
            <div className="flex-1">
              <div className="text-sm font-medium">Data encrypted at rest</div>
              <div className="text-xs text-muted-foreground">
                All workspace data is encrypted using AES-256
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
            <Check size={20} className="text-success" />
            <div className="flex-1">
              <div className="text-sm font-medium">Secure data transfer</div>
              <div className="text-xs text-muted-foreground">
                All API communications use TLS 1.3 encryption
              </div>
            </div>
          </div>

          <Button variant="outline" className="w-full">
            <Globe size={16} className="mr-2" />
            Export Workspace Data
          </Button>
        </CardContent>
      </Card>

      {/* Danger Zone */}
      <Card className="border-destructive">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-destructive">
            <AlertCircle size={20} />
            Danger Zone
          </CardTitle>
          <CardDescription>
            Irreversible actions that will affect your workspace
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="p-4 border border-destructive/50 rounded-lg space-y-3">
            <div>
              <div className="font-medium">Delete Workspace</div>
              <div className="text-sm text-muted-foreground">
                Permanently delete this workspace and all its data. This action cannot be undone.
              </div>
            </div>
            <Button 
              variant="destructive" 
              onClick={handleDeleteWorkspace}
            >
              <Trash2 size={16} className="mr-2" />
              Delete Workspace
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

