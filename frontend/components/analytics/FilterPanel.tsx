// Based on Section 7.5: Filter Panel Design

'use client';

import { useState } from 'react';
import { Calendar, Filter, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface FilterState {
  dateRange: string;
  category: string;
  status: string;
  customDateRange: { start: string; end: string } | null;
}

interface FilterPanelProps {
  filters: FilterState;
  onFiltersChange: (filters: FilterState) => void;
}

export default function FilterPanel({ filters, onFiltersChange }: FilterPanelProps) {
  const [isCustomDateOpen, setIsCustomDateOpen] = useState(false);

  const dateRangeOptions = [
    { value: '7d', label: 'Last 7 days' },
    { value: '30d', label: 'Last 30 days' },
    { value: '90d', label: 'Last 90 days' },
    { value: '1y', label: 'Last year' },
    { value: 'custom', label: 'Custom range' }
  ];

  const categoryOptions = [
    { value: 'all', label: 'All Categories' },
    { value: 'electronics', label: 'Electronics' },
    { value: 'clothing', label: 'Clothing' },
    { value: 'books', label: 'Books' },
    { value: 'home', label: 'Home & Garden' }
  ];

  const statusOptions = [
    { value: 'all', label: 'All Status' },
    { value: 'completed', label: 'Completed' },
    { value: 'pending', label: 'Pending' },
    { value: 'cancelled', label: 'Cancelled' }
  ];

  const handleFilterChange = (key: keyof FilterState, value: any) => {
    onFiltersChange({ ...filters, [key]: value });
  };

  const handleCustomDateRange = (start: string, end: string) => {
    handleFilterChange('customDateRange', { start, end });
    handleFilterChange('dateRange', 'custom');
  };

  const clearFilters = () => {
    onFiltersChange({
      dateRange: '30d',
      category: 'all',
      status: 'all',
      customDateRange: null
    });
  };

  const activeFiltersCount = Object.values(filters).filter(value => 
    value !== 'all' && value !== '30d' && value !== null
  ).length;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Filter className="w-4 h-4" />
            Filters
          </CardTitle>
          {activeFiltersCount > 0 && (
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              <X className="w-3 h-3" />
            </Button>
          )}
        </div>
        {activeFiltersCount > 0 && (
          <p className="text-xs text-muted-foreground">
            {activeFiltersCount} filter{activeFiltersCount !== 1 ? 's' : ''} active
          </p>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Date Range */}
        <div>
          <Label className="text-sm font-medium">Date Range</Label>
          <div className="mt-2 space-y-2">
            {dateRangeOptions.map((option) => (
              <label key={option.value} className="flex items-center space-x-2">
                <input
                  type="radio"
                  name="dateRange"
                  value={option.value}
                  checked={filters.dateRange === option.value}
                  onChange={(e) => {
                    if (e.target.value === 'custom') {
                      setIsCustomDateOpen(true);
                    } else {
                      handleFilterChange('dateRange', e.target.value);
                      handleFilterChange('customDateRange', null);
                    }
                  }}
                  className="rounded"
                />
                <span className="text-sm text-foreground">{option.label}</span>
              </label>
            ))}
          </div>

          {/* Custom Date Range */}
          {isCustomDateOpen && (
            <div className="mt-3 p-3 border border-border rounded-lg bg-muted/30">
              <div className="space-y-2">
                <div>
                  <Label htmlFor="startDate" className="text-xs">Start Date</Label>
                  <Input
                    id="startDate"
                    type="date"
                    value={filters.customDateRange?.start || ''}
                    onChange={(e) => {
                      const start = e.target.value;
                      const end = filters.customDateRange?.end || '';
                      if (start && end) {
                        handleCustomDateRange(start, end);
                      }
                    }}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="endDate" className="text-xs">End Date</Label>
                  <Input
                    id="endDate"
                    type="date"
                    value={filters.customDateRange?.end || ''}
                    onChange={(e) => {
                      const end = e.target.value;
                      const start = filters.customDateRange?.start || '';
                      if (start && end) {
                        handleCustomDateRange(start, end);
                      }
                    }}
                    className="mt-1"
                  />
                </div>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => setIsCustomDateOpen(false)}
                  className="w-full"
                >
                  Close
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Category Filter */}
        <div>
          <Label className="text-sm font-medium">Category</Label>
          <select
            value={filters.category}
            onChange={(e) => handleFilterChange('category', e.target.value)}
            className="mt-2 w-full px-3 py-2 border border-border rounded-md bg-background text-sm"
          >
            {categoryOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {/* Status Filter */}
        <div>
          <Label className="text-sm font-medium">Status</Label>
          <select
            value={filters.status}
            onChange={(e) => handleFilterChange('status', e.target.value)}
            className="mt-2 w-full px-3 py-2 border border-border rounded-md bg-background text-sm"
          >
            {statusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {/* Quick Filters */}
        <div>
          <Label className="text-sm font-medium">Quick Filters</Label>
          <div className="mt-2 space-y-1">
            <Button
              variant="outline"
              size="sm"
              className="w-full justify-start text-xs"
              onClick={() => handleFilterChange('dateRange', '7d')}
            >
              <Calendar className="w-3 h-3 mr-2" />
              This Week
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="w-full justify-start text-xs"
              onClick={() => handleFilterChange('dateRange', '30d')}
            >
              <Calendar className="w-3 h-3 mr-2" />
              This Month
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="w-full justify-start text-xs"
              onClick={() => {
                handleFilterChange('status', 'completed');
                handleFilterChange('dateRange', '30d');
              }}
            >
              <Calendar className="w-3 h-3 mr-2" />
              Completed Orders
            </Button>
          </div>
        </div>

        {/* Filter Summary */}
        {activeFiltersCount > 0 && (
          <div className="pt-4 border-t border-border">
            <div className="text-xs text-muted-foreground mb-2">Active Filters:</div>
            <div className="space-y-1">
              {filters.dateRange !== '30d' && (
                <div className="text-xs bg-primary/10 text-primary px-2 py-1 rounded">
                  Date: {dateRangeOptions.find(opt => opt.value === filters.dateRange)?.label}
                </div>
              )}
              {filters.category !== 'all' && (
                <div className="text-xs bg-primary/10 text-primary px-2 py-1 rounded">
                  Category: {categoryOptions.find(opt => opt.value === filters.category)?.label}
                </div>
              )}
              {filters.status !== 'all' && (
                <div className="text-xs bg-primary/10 text-primary px-2 py-1 rounded">
                  Status: {statusOptions.find(opt => opt.value === filters.status)?.label}
                </div>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
