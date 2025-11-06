// Based on Section 6.3: Connection Flow (Step-by-Step)

'use client';

import { useState } from 'react';
import { ArrowLeft, Check, AlertCircle, Loader2, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface Integration {
  id: string;
  name: string;
  category: string;
  description: string;
  logo: string;
  status: 'available' | 'connected' | 'error';
  authType: 'oauth' | 'api_key' | 'database';
}

interface ConnectionWizardProps {
  integration: Integration;
  onBack: () => void;
  onComplete: () => void;
}

type ConnectionStep = 'auth' | 'permissions' | 'configuration' | 'testing' | 'success';

export default function ConnectionWizard({ integration, onBack, onComplete }: ConnectionWizardProps) {
  const [currentStep, setCurrentStep] = useState<ConnectionStep>('auth');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [config, setConfig] = useState({
    connectionName: `${integration.name} Connection`,
    syncFrequency: 'hourly',
    dataScope: 'all',
    notifications: true
  });

  const handleNext = () => {
    setIsLoading(true);
    setError(null);
    
    // Simulate API call
    setTimeout(() => {
      setIsLoading(false);
      switch (currentStep) {
        case 'auth':
          setCurrentStep('permissions');
          break;
        case 'permissions':
          setCurrentStep('configuration');
          break;
        case 'configuration':
          setCurrentStep('testing');
          break;
        case 'testing':
          setCurrentStep('success');
          break;
        case 'success':
          onComplete();
          break;
      }
    }, 1500);
  };

  const handleOAuthConnect = () => {
    setIsLoading(true);
    // In real implementation, redirect to OAuth URL
    setTimeout(() => {
      setIsLoading(false);
      setCurrentStep('permissions');
    }, 1000);
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 'auth':
        return (
          <div className="space-y-6">
            <div className="text-center">
              <div className="text-6xl mb-4">{integration.logo}</div>
              <h3 className="text-xl font-semibold text-foreground mb-2">
                Connect to {integration.name}
              </h3>
              <p className="text-muted-foreground">
                Choose your authentication method
              </p>
            </div>

            {integration.authType === 'oauth' ? (
              <div className="space-y-4">
                <Button 
                  onClick={handleOAuthConnect}
                  disabled={isLoading}
                  className="w-full"
                  size="lg"
                >
                  {isLoading ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <ExternalLink className="w-4 h-4 mr-2" />
                  )}
                  Sign in with {integration.name}
                </Button>
                <p className="text-sm text-muted-foreground text-center">
                  We'll redirect you to {integration.name} to authorize access
                </p>
              </div>
            ) : integration.authType === 'api_key' ? (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="apiKey">API Key</Label>
                  <Input
                    id="apiKey"
                    type="password"
                    placeholder="Enter your API key"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="apiSecret">API Secret (Optional)</Label>
                  <Input
                    id="apiSecret"
                    type="password"
                    placeholder="Enter your API secret"
                    className="mt-1"
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="host">Host</Label>
                  <Input
                    id="host"
                    placeholder="localhost"
                    className="mt-1"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="port">Port</Label>
                    <Input
                      id="port"
                      placeholder="5432"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="database">Database</Label>
                    <Input
                      id="database"
                      placeholder="mydb"
                      className="mt-1"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="username">Username</Label>
                    <Input
                      id="username"
                      placeholder="username"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="password">Password</Label>
                    <Input
                      id="password"
                      type="password"
                      placeholder="password"
                      className="mt-1"
                    />
                  </div>
                </div>
              </div>
            )}

            {error && (
              <div className="flex items-center gap-2 p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
                <AlertCircle className="w-4 h-4 text-destructive" />
                <span className="text-sm text-destructive">{error}</span>
              </div>
            )}
          </div>
        );

      case 'permissions':
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h3 className="text-xl font-semibold text-foreground mb-2">
                Permission Scopes
              </h3>
              <p className="text-muted-foreground">
                Review the permissions {integration.name} is requesting
              </p>
            </div>

            <div className="space-y-3">
              {[
                { name: 'Read data', description: 'Access your business data for analysis', required: true },
                { name: 'Write data', description: 'Update records when needed', required: false },
                { name: 'User management', description: 'Manage user access and permissions', required: false },
                { name: 'Webhook access', description: 'Receive real-time updates', required: false }
              ].map((permission, index) => (
                <div key={index} className="flex items-start gap-3 p-3 border border-border rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-foreground">{permission.name}</span>
                      {permission.required && (
                        <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded">
                          Required
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      {permission.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-muted/30 p-4 rounded-lg">
              <p className="text-sm text-muted-foreground">
                <strong>Privacy Assurance:</strong> We only access the data necessary for your analytics. 
                Your credentials are encrypted and stored securely. You can revoke access at any time.
              </p>
            </div>
          </div>
        );

      case 'configuration':
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h3 className="text-xl font-semibold text-foreground mb-2">
                Configuration
              </h3>
              <p className="text-muted-foreground">
                Set up your {integration.name} connection preferences
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <Label htmlFor="connectionName">Connection Name</Label>
                <Input
                  id="connectionName"
                  value={config.connectionName}
                  onChange={(e) => setConfig(prev => ({ ...prev, connectionName: e.target.value }))}
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="syncFrequency">Sync Frequency</Label>
                <select
                  id="syncFrequency"
                  value={config.syncFrequency}
                  onChange={(e) => setConfig(prev => ({ ...prev, syncFrequency: e.target.value }))}
                  className="mt-1 w-full px-3 py-2 border border-border rounded-md bg-background"
                >
                  <option value="realtime">Real-time</option>
                  <option value="hourly">Hourly</option>
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                </select>
              </div>

              <div>
                <Label htmlFor="dataScope">Data Scope</Label>
                <select
                  id="dataScope"
                  value={config.dataScope}
                  onChange={(e) => setConfig(prev => ({ ...prev, dataScope: e.target.value }))}
                  className="mt-1 w-full px-3 py-2 border border-border rounded-md bg-background"
                >
                  <option value="all">All data</option>
                  <option value="recent">Recent data only</option>
                  <option value="custom">Custom date range</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="notifications"
                  checked={config.notifications}
                  onChange={(e) => setConfig(prev => ({ ...prev, notifications: e.target.checked }))}
                  className="rounded"
                />
                <Label htmlFor="notifications">Enable sync notifications</Label>
              </div>
            </div>
          </div>
        );

      case 'testing':
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h3 className="text-xl font-semibold text-foreground mb-2">
                Testing Connection
              </h3>
              <p className="text-muted-foreground">
                Verifying your {integration.name} connection
              </p>
            </div>

            <div className="space-y-3">
              {[
                { step: 'Authenticating...', completed: true },
                { step: 'Validating credentials...', completed: true },
                { step: 'Testing data access...', completed: true },
                { step: 'Establishing connection...', completed: false }
              ].map((test, index) => (
                <div key={index} className="flex items-center gap-3">
                  {test.completed ? (
                    <Check className="w-5 h-5 text-success" />
                  ) : (
                    <Loader2 className="w-5 h-5 animate-spin text-primary" />
                  )}
                  <span className={`text-sm ${test.completed ? 'text-success' : 'text-foreground'}`}>
                    {test.step}
                  </span>
                </div>
              ))}
            </div>

            <div className="bg-muted/30 p-4 rounded-lg">
              <p className="text-sm text-muted-foreground">
                This may take a few moments. Please don't close this window.
              </p>
            </div>
          </div>
        );

      case 'success':
        return (
          <div className="space-y-6 text-center">
            <div className="flex justify-center">
              <div className="w-16 h-16 bg-success/10 rounded-full flex items-center justify-center">
                <Check className="w-8 h-8 text-success" />
              </div>
            </div>

            <div>
              <h3 className="text-xl font-semibold text-foreground mb-2">
                Connection Successful!
              </h3>
              <p className="text-muted-foreground">
                Your {integration.name} integration is now active
              </p>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Connection Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Source:</span>
                  <span className="font-medium">{integration.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Records Available:</span>
                  <span className="font-medium">1,247</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Date Range:</span>
                  <span className="font-medium">Jan 2024 - Present</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Next Sync:</span>
                  <span className="font-medium">In 45 minutes</span>
                </div>
              </CardContent>
            </Card>
          </div>
        );

      default:
        return null;
    }
  };

  const getStepTitle = () => {
    switch (currentStep) {
      case 'auth': return 'Authentication';
      case 'permissions': return 'Permissions';
      case 'configuration': return 'Configuration';
      case 'testing': return 'Testing';
      case 'success': return 'Success';
      default: return '';
    }
  };

  const canProceed = () => {
    switch (currentStep) {
      case 'auth':
        return integration.authType !== 'oauth' || !isLoading;
      case 'permissions':
        return true;
      case 'configuration':
        return config.connectionName.trim().length > 0;
      case 'testing':
        return false; // Auto-progress
      case 'success':
        return true;
      default:
        return false;
    }
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-6 border-b border-border">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={onBack}>
            <ArrowLeft size={20} />
          </Button>
          <div>
            <h2 className="text-lg font-semibold text-foreground">{getStepTitle()}</h2>
            <p className="text-sm text-muted-foreground">
              Step {['auth', 'permissions', 'configuration', 'testing', 'success'].indexOf(currentStep) + 1} of 5
            </p>
          </div>
        </div>
        <div className="text-2xl">{integration.logo}</div>
      </div>

      {/* Content */}
      <div className="flex-1 p-6 overflow-y-auto">
        {renderStepContent()}
      </div>

      {/* Footer */}
      <div className="p-6 border-t border-border">
        <div className="flex justify-between">
          <Button variant="outline" onClick={onBack}>
            Back
          </Button>
          <Button 
            onClick={handleNext}
            disabled={!canProceed() || isLoading}
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : null}
            {currentStep === 'success' ? 'Start Using in Chat' : 'Continue'}
          </Button>
        </div>
      </div>
    </div>
  );
}
