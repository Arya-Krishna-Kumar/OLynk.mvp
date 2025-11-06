import React from 'react';
import { Card } from '@/components/ui/card';

interface VisualRendererProps {
  visual: {
    type: string;
    data?: any[];
    columns?: string[];
    [key: string]: any;
  };
}

export function VisualRenderer({ visual }: VisualRendererProps) {
  if (visual.type === 'line_chart' && visual.data) {
    return (
      <div className="my-4 p-4 border rounded-lg bg-card">
        <h4 className="text-sm font-semibold mb-2">Chart Visualization</h4>
        <div className="h-64 flex items-center justify-center border rounded bg-muted/20">
          <p className="text-muted-foreground text-sm">
            Chart rendering implementation
          </p>
          <div className="ml-4 text-xs">
            Data points: {visual.data?.length || 0}
          </div>
        </div>
      </div>
    );
  }
  
  if (visual.type === 'table' && visual.columns && visual.data) {
    return (
      <div className="my-4 overflow-x-auto">
        <Card className="p-4">
          <h4 className="text-sm font-semibold mb-3">Data Table</h4>
          <div className="overflow-x-auto">
            <table className="min-w-full border-collapse border">
              <thead>
                <tr className="bg-muted">
                  {visual.columns.map((col: string) => (
                    <th key={col} className="border p-2 text-left text-xs font-medium">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {visual.data.slice(0, 10).map((row: any, idx: number) => (
                  <tr key={idx}>
                    {visual.columns.map((col: string) => (
                      <td key={col} className="border p-2 text-xs">
                        {String(row[col] ?? '')}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            {visual.data.length > 10 && (
              <p className="text-xs text-muted-foreground mt-2">
                Showing 10 of {visual.data.length} rows
              </p>
            )}
          </div>
        </Card>
      </div>
    );
  }

  if (visual.type === 'kpi_card') {
    return (
      <div className="my-4 bg-primary/10 p-4 rounded-lg border border-primary/20">
        <div className="text-sm text-muted-foreground">{visual.metric}</div>
        <div className="text-2xl font-bold mt-1">
          {visual.value}
        </div>
        {visual.trend !== undefined && (
          <div className={`text-sm mt-1 ${visual.trend > 0 ? 'text-green-500' : 'text-red-500'}`}>
            {visual.trend > 0 ? '↑' : '↓'} {Math.abs(visual.trend)}%
          </div>
        )}
      </div>
    );
  }
  
  return null;
}

