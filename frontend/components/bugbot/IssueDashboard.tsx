// Based on Section 2.2: Issue Dashboard Component

'use client';

import { useState } from 'react';
import { AlertTriangle, Clock, Database, Settings, CheckCircle, XCircle, User, Filter, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';

interface Issue {
  id: string;
  type: 'performance' | 'error' | 'data_quality' | 'security';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  detectedAt: string;
  status: 'open' | 'investigating' | 'resolved' | 'false_positive';
  assignedTo?: string;
  resolution?: string;
}

interface IssueDashboardProps {
  issues: Issue[];
  onUpdateIssues: (issues: Issue[]) => void;
  onResolveIssue: (issueId: string) => void;
}

export default function IssueDashboard({ issues, onUpdateIssues, onResolveIssue }: IssueDashboardProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<Issue['status'] | 'all'>('all');
  const [severityFilter, setSeverityFilter] = useState<Issue['severity'] | 'all'>('all');
  const [typeFilter, setTypeFilter] = useState<Issue['type'] | 'all'>('all');

  const getSeverityColor = (severity: Issue['severity']) => {
    switch (severity) {
      case 'critical':
        return 'bg-error/10 text-error border-error/20';
      case 'high':
        return 'bg-warning/10 text-warning border-warning/20';
      case 'medium':
        return 'bg-primary/10 text-primary border-primary/20';
      case 'low':
        return 'bg-muted/10 text-muted-foreground border-muted/20';
    }
  };

  const getStatusColor = (status: Issue['status']) => {
    switch (status) {
      case 'resolved':
        return 'bg-success/10 text-success';
      case 'investigating':
        return 'bg-warning/10 text-warning';
      case 'open':
        return 'bg-error/10 text-error';
      case 'false_positive':
        return 'bg-muted/10 text-muted-foreground';
    }
  };

  const getTypeIcon = (type: Issue['type']) => {
    switch (type) {
      case 'performance':
        return <Clock className="w-4 h-4" />;
      case 'error':
        return <XCircle className="w-4 h-4" />;
      case 'data_quality':
        return <Database className="w-4 h-4" />;
      case 'security':
        return <Settings className="w-4 h-4" />;
    }
  };

  const filteredIssues = issues.filter(issue => {
    const matchesSearch = issue.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         issue.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || issue.status === statusFilter;
    const matchesSeverity = severityFilter === 'all' || issue.severity === severityFilter;
    const matchesType = typeFilter === 'all' || issue.type === typeFilter;
    
    return matchesSearch && matchesStatus && matchesSeverity && matchesType;
  });

  const handleStatusChange = (issueId: string, newStatus: Issue['status']) => {
    onUpdateIssues(issues.map(issue => 
      issue.id === issueId ? { ...issue, status: newStatus } : issue
    ));
  };

  const handleAssignIssue = (issueId: string, assignee: string) => {
    onUpdateIssues(issues.map(issue => 
      issue.id === issueId ? { ...issue, assignedTo: assignee } : issue
    ));
  };

  const stats = {
    total: issues.length,
    open: issues.filter(i => i.status === 'open').length,
    investigating: issues.filter(i => i.status === 'investigating').length,
    resolved: issues.filter(i => i.status === 'resolved').length,
    critical: issues.filter(i => i.severity === 'critical').length
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Issue Dashboard</h2>
          <p className="text-muted-foreground">
            Monitor and manage system issues and alerts
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline">
            <Filter className="w-4 h-4 mr-2" />
            Export
          </Button>
          <Button>
            <CheckCircle className="w-4 h-4 mr-2" />
            Resolve All
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-foreground">Total Issues</span>
            </div>
            <div className="text-2xl font-bold text-foreground">{stats.total}</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <XCircle className="w-4 h-4 text-error" />
              <span className="text-sm font-medium text-foreground">Open</span>
            </div>
            <div className="text-2xl font-bold text-error">{stats.open}</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="w-4 h-4 text-warning" />
              <span className="text-sm font-medium text-foreground">Investigating</span>
            </div>
            <div className="text-2xl font-bold text-warning">{stats.investigating}</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle className="w-4 h-4 text-success" />
              <span className="text-sm font-medium text-foreground">Resolved</span>
            </div>
            <div className="text-2xl font-bold text-success">{stats.resolved}</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="w-4 h-4 text-error" />
              <span className="text-sm font-medium text-foreground">Critical</span>
            </div>
            <div className="text-2xl font-bold text-error">{stats.critical}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" size={16} />
                <Input 
                  placeholder="Search issues..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            
            <div className="flex gap-2">
              <select 
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as Issue['status'] | 'all')}
                className="px-3 py-2 border border-border rounded-md bg-background"
              >
                <option value="all">All Status</option>
                <option value="open">Open</option>
                <option value="investigating">Investigating</option>
                <option value="resolved">Resolved</option>
                <option value="false_positive">False Positive</option>
              </select>

              <select 
                value={severityFilter}
                onChange={(e) => setSeverityFilter(e.target.value as Issue['severity'] | 'all')}
                className="px-3 py-2 border border-border rounded-md bg-background"
              >
                <option value="all">All Severity</option>
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>

              <select 
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value as Issue['type'] | 'all')}
                className="px-3 py-2 border border-border rounded-md bg-background"
              >
                <option value="all">All Types</option>
                <option value="performance">Performance</option>
                <option value="error">Error</option>
                <option value="data_quality">Data Quality</option>
                <option value="security">Security</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Issues List */}
      <div className="space-y-4">
        {filteredIssues.map((issue) => (
          <Card key={issue.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="flex items-center gap-2">
                      {getTypeIcon(issue.type)}
                      <h3 className="font-semibold text-foreground">{issue.title}</h3>
                    </div>
                    <Badge variant="outline" className={getSeverityColor(issue.severity)}>
                      {issue.severity}
                    </Badge>
                    <Badge variant="outline" className={getStatusColor(issue.status)}>
                      {issue.status}
                    </Badge>
                  </div>
                  
                  <p className="text-muted-foreground mb-3">{issue.description}</p>
                  
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {new Date(issue.detectedAt).toLocaleString()}
                    </div>
                    {issue.assignedTo && (
                      <div className="flex items-center gap-1">
                        <User className="w-4 h-4" />
                        {issue.assignedTo}
                      </div>
                    )}
                  </div>

                  {issue.resolution && (
                    <div className="mt-3 p-3 bg-success/10 border border-success/20 rounded-lg">
                      <div className="text-sm font-medium text-success mb-1">Resolution:</div>
                      <div className="text-sm text-success">{issue.resolution}</div>
                    </div>
                  )}
                </div>

                <div className="flex flex-col gap-2 ml-4">
                  {issue.status === 'open' && (
                    <Button
                      size="sm"
                      onClick={() => handleStatusChange(issue.id, 'investigating')}
                    >
                      Investigate
                    </Button>
                  )}
                  
                  {issue.status === 'investigating' && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onResolveIssue(issue.id)}
                    >
                      Resolve
                    </Button>
                  )}

                  <select 
                    value={issue.assignedTo || ''}
                    onChange={(e) => handleAssignIssue(issue.id, e.target.value)}
                    className="px-2 py-1 text-xs border border-border rounded bg-background"
                  >
                    <option value="">Assign to...</option>
                    <option value="System Admin">System Admin</option>
                    <option value="Dev Team">Dev Team</option>
                    <option value="Data Team">Data Team</option>
                  </select>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Empty State */}
      {filteredIssues.length === 0 && (
        <Card className="text-center py-12">
          <CardContent>
            <AlertTriangle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">No Issues Found</h3>
            <p className="text-muted-foreground">
              {searchTerm || statusFilter !== 'all' || severityFilter !== 'all' || typeFilter !== 'all'
                ? 'Try adjusting your filters to see more issues'
                : 'No issues have been detected yet'
              }
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
