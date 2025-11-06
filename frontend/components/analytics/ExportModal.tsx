// Based on Section 7.5: Export Modal Component

'use client';

import { useState } from 'react';
import { Download, FileText, FileSpreadsheet, Image, X, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface ExportModalProps {
  onExport: (format: 'pdf' | 'csv' | 'image') => void;
  onClose: () => void;
}

const EXPORT_FORMATS = [
  {
    type: 'pdf' as const,
    label: 'PDF Report',
    description: 'Complete analysis with charts and insights',
    icon: FileText,
    features: ['High-quality charts', 'Executive summary', 'Print-ready format']
  },
  {
    type: 'csv' as const,
    label: 'CSV Data',
    description: 'Raw data for further analysis',
    icon: FileSpreadsheet,
    features: ['All data points', 'Excel compatible', 'Custom date ranges']
  },
  {
    type: 'image' as const,
    label: 'Chart Images',
    description: 'Individual chart images',
    icon: Image,
    features: ['PNG format', 'High resolution', 'Multiple charts']
  }
];

export default function ExportModal({ onExport, onClose }: ExportModalProps) {
  const [selectedFormat, setSelectedFormat] = useState<'pdf' | 'csv' | 'image' | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    if (!selectedFormat) return;
    
    setIsExporting(true);
    
    // Simulate export process
    setTimeout(() => {
      onExport(selectedFormat);
      setIsExporting(false);
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <Card className="w-full max-w-lg mx-4">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Download className="w-5 h-5" />
              Export Analysis
            </CardTitle>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Format Selection */}
          <div>
            <h3 className="text-sm font-medium text-foreground mb-3">Choose Export Format</h3>
            <div className="space-y-3">
              {EXPORT_FORMATS.map((format) => {
                const Icon = format.icon;
                return (
                  <div
                    key={format.type}
                    className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                      selectedFormat === format.type
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:border-primary/50'
                    }`}
                    onClick={() => setSelectedFormat(format.type)}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`p-2 rounded-lg ${
                        selectedFormat === format.type ? 'bg-primary text-primary-foreground' : 'bg-muted'
                      }`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-medium text-foreground">{format.label}</h4>
                          {selectedFormat === format.type && (
                            <Check className="w-4 h-4 text-primary" />
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">{format.description}</p>
                        <div className="flex flex-wrap gap-1">
                          {format.features.map((feature) => (
                            <Badge key={feature} variant="outline" className="text-xs">
                              {feature}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Export Options */}
          {selectedFormat && (
            <div className="p-4 bg-muted/30 rounded-lg">
              <h4 className="font-medium text-foreground mb-2">Export Options</h4>
              <div className="space-y-2 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Check className="w-3 h-3 text-success" />
                  <span>Include current date range</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-3 h-3 text-success" />
                  <span>Include applied filters</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-3 h-3 text-success" />
                  <span>Include AI insights</span>
                </div>
                {selectedFormat === 'pdf' && (
                  <div className="flex items-center gap-2">
                    <Check className="w-3 h-3 text-success" />
                    <span>Include executive summary</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-2">
            <Button 
              className="flex-1" 
              onClick={handleExport}
              disabled={!selectedFormat || isExporting}
            >
              {isExporting ? (
                <>
                  <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-2" />
                  Exporting...
                </>
              ) : (
                <>
                  <Download className="w-4 h-4 mr-2" />
                  Export {selectedFormat?.toUpperCase()}
                </>
              )}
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
