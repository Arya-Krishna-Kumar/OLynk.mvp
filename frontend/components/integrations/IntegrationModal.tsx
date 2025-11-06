// Based on Section 6: Integration Modal Experience

'use client';

import { useState, useEffect } from 'react';
import { X, Search, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import IntegrationGrid from './IntegrationGrid';
import ConnectionWizard from './ConnectionWizard';

interface IntegrationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface Integration {
  id: string;
  name: string;
  category: string;
  description: string;
  logo: string;
  status: 'available' | 'connected' | 'error';
  authType: 'oauth' | 'api_key' | 'database';
}

const INTEGRATIONS: Integration[] = [
  // CRM & Sales
  { id: 'salesforce', name: 'Salesforce', category: 'CRM & Sales', description: 'Customer relationship management', logo: '🔵', status: 'available', authType: 'oauth' },
  { id: 'hubspot', name: 'HubSpot', category: 'CRM & Sales', description: 'Inbound marketing and sales platform', logo: '🟠', status: 'available', authType: 'oauth' },
  { id: 'pipedrive', name: 'Pipedrive', category: 'CRM & Sales', description: 'Sales pipeline management', logo: '🔴', status: 'available', authType: 'oauth' },
  
  // Marketing
  { id: 'google-ads', name: 'Google Ads', category: 'Marketing', description: 'Online advertising platform', logo: '🔵', status: 'available', authType: 'oauth' },
  { id: 'meta-ads', name: 'Meta Ads', category: 'Marketing', description: 'Facebook and Instagram advertising', logo: '🔵', status: 'available', authType: 'oauth' },
  { id: 'mailchimp', name: 'Mailchimp', category: 'Marketing', description: 'Email marketing platform', logo: '🟡', status: 'available', authType: 'oauth' },
  
  // Analytics
  { id: 'google-analytics', name: 'Google Analytics', category: 'Analytics', description: 'Web analytics service', logo: '🔵', status: 'available', authType: 'oauth' },
  { id: 'mixpanel', name: 'Mixpanel', category: 'Analytics', description: 'Product analytics platform', logo: '🟣', status: 'available', authType: 'api_key' },
  { id: 'amplitude', name: 'Amplitude', category: 'Analytics', description: 'Digital analytics platform', logo: '🟢', status: 'available', authType: 'api_key' },
  
  // Finance
  { id: 'quickbooks', name: 'QuickBooks', category: 'Finance', description: 'Accounting software', logo: '🔵', status: 'available', authType: 'oauth' },
  { id: 'stripe', name: 'Stripe', category: 'Finance', description: 'Payment processing platform', logo: '🟣', status: 'available', authType: 'api_key' },
  { id: 'xero', name: 'Xero', category: 'Finance', description: 'Cloud-based accounting', logo: '🔵', status: 'available', authType: 'oauth' },
  
  // Communication
  { id: 'slack', name: 'Slack', category: 'Communication', description: 'Team collaboration platform', logo: '🟣', status: 'available', authType: 'oauth' },
  { id: 'teams', name: 'Microsoft Teams', category: 'Communication', description: 'Business communication platform', logo: '🔵', status: 'available', authType: 'oauth' },
  
  // Databases
  { id: 'postgresql', name: 'PostgreSQL', category: 'Databases', description: 'Open source database', logo: '🔵', status: 'available', authType: 'database' },
  { id: 'mysql', name: 'MySQL', category: 'Databases', description: 'Open source database', logo: '🟠', status: 'available', authType: 'database' },
  { id: 'mongodb', name: 'MongoDB', category: 'Databases', description: 'NoSQL database', logo: '🟢', status: 'available', authType: 'database' },
  
  // Cloud Storage
  { id: 'google-drive', name: 'Google Drive', category: 'Cloud Storage', description: 'Cloud file storage', logo: '🔵', status: 'available', authType: 'oauth' },
  { id: 'dropbox', name: 'Dropbox', category: 'Cloud Storage', description: 'Cloud file hosting', logo: '🔵', status: 'available', authType: 'oauth' },
  { id: 'onedrive', name: 'OneDrive', category: 'Cloud Storage', description: 'Microsoft cloud storage', logo: '🔵', status: 'available', authType: 'oauth' },
];

const CATEGORIES = [
  'All',
  'CRM & Sales',
  'Marketing', 
  'Analytics',
  'Finance',
  'Communication',
  'Databases',
  'Cloud Storage',
  'Custom APIs'
];

export default function IntegrationModal({ isOpen, onClose }: IntegrationModalProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedIntegration, setSelectedIntegration] = useState<Integration | null>(null);
  const [filterStatus, setFilterStatus] = useState<'All' | 'Connected' | 'Available'>('All');

  const filteredIntegrations = INTEGRATIONS.filter(integration => {
    const matchesSearch = integration.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         integration.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || integration.category === selectedCategory;
    const matchesStatus = filterStatus === 'All' || 
                         (filterStatus === 'Connected' && integration.status === 'connected') ||
                         (filterStatus === 'Available' && integration.status === 'available');
    
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const handleIntegrationSelect = (integration: Integration) => {
    setSelectedIntegration(integration);
  };

  const handleBackToGrid = () => {
    setSelectedIntegration(null);
  };

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal Container */}
      <div className="relative bg-card border border-border rounded-2xl shadow-2xl w-full max-w-6xl h-[680px] mx-4 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Connect Data Sources</h2>
            <p className="text-muted-foreground mt-1">
              Integrate your business tools to unlock powerful insights
            </p>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X size={24} />
          </Button>
        </div>

        {selectedIntegration ? (
          <ConnectionWizard 
            integration={selectedIntegration}
            onBack={handleBackToGrid}
            onComplete={onClose}
          />
        ) : (
          <div className="flex h-full">
            {/* Left Panel - Categories */}
            <div className="w-80 bg-muted/30 border-r border-border p-4">
              {/* Search */}
              <div className="relative mb-4">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" size={16} />
                <Input
                  placeholder="Search integrations..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>

              {/* Categories */}
              <div className="space-y-1 mb-6">
                <h3 className="text-sm font-medium text-foreground mb-2">Categories</h3>
                {CATEGORIES.map((category) => (
                  <button
                    key={category}
                    onClick={() => setSelectedCategory(category)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                      selectedCategory === category
                        ? 'bg-primary/10 text-primary'
                        : 'text-muted-foreground hover:bg-accent'
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>

              {/* Status Filter */}
              <div className="space-y-1">
                <h3 className="text-sm font-medium text-foreground mb-2">Status</h3>
                {(['All', 'Connected', 'Available'] as const).map((status) => (
                  <button
                    key={status}
                    onClick={() => setFilterStatus(status)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                      filterStatus === status
                        ? 'bg-primary/10 text-primary'
                        : 'text-muted-foreground hover:bg-accent'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>

            {/* Right Panel - Integration Grid */}
            <div className="flex-1 p-6 overflow-y-auto">
              <IntegrationGrid 
                integrations={filteredIntegrations}
                onSelect={handleIntegrationSelect}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
