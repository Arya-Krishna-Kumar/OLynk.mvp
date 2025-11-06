// Based on Section 7.5: Date Range Picker Component

'use client';

import { useState } from 'react';
import { Calendar, X, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface DateRangePickerProps {
  selectedRange: string;
  onRangeChange: (range: string) => void;
  onClose: () => void;
}

const QUICK_PICKS = [
  { value: 'today', label: 'Today' },
  { value: 'yesterday', label: 'Yesterday' },
  { value: 'last_7_days', label: 'Last 7 days' },
  { value: 'last_30_days', label: 'Last 30 days' },
  { value: 'last_90_days', label: 'Last 90 days' },
  { value: 'this_month', label: 'This month' },
  { value: 'last_month', label: 'Last month' },
  { value: 'this_quarter', label: 'This quarter' },
  { value: 'last_quarter', label: 'Last quarter' },
  { value: 'this_year', label: 'This year' },
  { value: 'last_year', label: 'Last year' },
  { value: 'custom', label: 'Custom range' }
];

export default function DateRangePicker({ selectedRange, onRangeChange, onClose }: DateRangePickerProps) {
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  const [isCustomMode, setIsCustomMode] = useState(false);

  const handleRangeSelect = (range: string) => {
    if (range === 'custom') {
      setIsCustomMode(true);
    } else {
      setIsCustomMode(false);
      onRangeChange(range);
    }
  };

  const handleCustomRangeApply = () => {
    if (customStartDate && customEndDate) {
      onRangeChange(`custom:${customStartDate}:${customEndDate}`);
    }
  };

  const formatDateRange = (range: string) => {
    const ranges: Record<string, string> = {
      'today': 'Today',
      'yesterday': 'Yesterday',
      'last_7_days': 'Last 7 days',
      'last_30_days': 'Last 30 days',
      'last_90_days': 'Last 90 days',
      'this_month': 'This month',
      'last_month': 'Last month',
      'this_quarter': 'This quarter',
      'last_quarter': 'Last quarter',
      'this_year': 'This year',
      'last_year': 'Last year',
      'custom': 'Custom range'
    };
    return ranges[range] || range;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <Card className="w-full max-w-md mx-4">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              Select Date Range
            </CardTitle>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Quick Picks */}
          <div>
            <h3 className="text-sm font-medium text-foreground mb-3">Quick Picks</h3>
            <div className="grid grid-cols-2 gap-2">
              {QUICK_PICKS.map((pick) => (
                <Button
                  key={pick.value}
                  variant={selectedRange === pick.value ? 'default' : 'outline'}
                  size="sm"
                  className="justify-start"
                  onClick={() => handleRangeSelect(pick.value)}
                >
                  {selectedRange === pick.value && <Check className="w-3 h-3 mr-2" />}
                  {pick.label}
                </Button>
              ))}
            </div>
          </div>

          {/* Custom Range */}
          {isCustomMode && (
            <div className="space-y-3">
              <h3 className="text-sm font-medium text-foreground">Custom Range</h3>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Start Date</label>
                  <input
                    type="date"
                    value={customStartDate}
                    onChange={(e) => setCustomStartDate(e.target.value)}
                    className="w-full px-3 py-2 border border-border rounded-md bg-background text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">End Date</label>
                  <input
                    type="date"
                    value={customEndDate}
                    onChange={(e) => setCustomEndDate(e.target.value)}
                    className="w-full px-3 py-2 border border-border rounded-md bg-background text-sm"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <Button size="sm" onClick={handleCustomRangeApply} disabled={!customStartDate || !customEndDate}>
                  Apply Custom Range
                </Button>
                <Button variant="outline" size="sm" onClick={() => setIsCustomMode(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          )}

          {/* Current Selection */}
          <div className="pt-3 border-t border-border">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Selected:</span>
              <Badge variant="outline">{formatDateRange(selectedRange)}</Badge>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-3">
            <Button className="flex-1" onClick={onClose}>
              Apply
            </Button>
            <Button variant="outline" className="flex-1" onClick={onClose}>
              Cancel
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
