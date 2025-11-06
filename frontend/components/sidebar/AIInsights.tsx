// Based on Section 8.3: AI-Generated Insights

'use client';

import { useState, useEffect } from 'react';
import { Lightbulb, TrendingUp, AlertTriangle, Target, X } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface Insight {
  id: string;
  type: 'trend' | 'anomaly' | 'correlation' | 'prediction';
  title: string;
  description: string;
  confidence: number;
  actionable: boolean;
  dismissed?: boolean;
}

export default function AIInsights() {
  const [insights, setInsights] = useState<Insight[]>([
    {
      id: '1',
      type: 'trend',
      title: 'Revenue Growth Accelerating',
      description: 'Q4 revenue is growing 23% faster than Q3, driven by holiday sales',
      confidence: 94,
      actionable: true
    },
    {
      id: '2',
      type: 'anomaly',
      title: 'Unusual Customer Behavior',
      description: 'Customer acquisition cost spiked 40% in the last 3 days',
      confidence: 87,
      actionable: true
    },
    {
      id: '3',
      type: 'correlation',
      title: 'Email Campaign Impact',
      description: 'Email open rates correlate strongly with same-day sales (+0.73)',
      confidence: 91,
      actionable: true
    }
  ]);

  const getInsightIcon = (type: Insight['type']) => {
    switch (type) {
      case 'trend':
        return <TrendingUp className="w-4 h-4 text-success" />;
      case 'anomaly':
        return <AlertTriangle className="w-4 h-4 text-warning" />;
      case 'correlation':
        return <Target className="w-4 h-4 text-primary" />;
      case 'prediction':
        return <Lightbulb className="w-4 h-4 text-primary" />;
    }
  };

  const getInsightColor = (type: Insight['type']) => {
    switch (type) {
      case 'trend':
        return 'border-success/20 bg-success/5';
      case 'anomaly':
        return 'border-warning/20 bg-warning/5';
      case 'correlation':
        return 'border-primary/20 bg-primary/5';
      case 'prediction':
        return 'border-primary/20 bg-primary/5';
    }
  };

  const dismissInsight = (id: string) => {
    setInsights(prev => prev.map(insight => 
      insight.id === id ? { ...insight, dismissed: true } : insight
    ));
  };

  const activeInsights = insights.filter(insight => !insight.dismissed);

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Lightbulb className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium text-foreground">AI Insights</span>
          </div>
          <span className="text-xs text-muted-foreground">
            {activeInsights.length} active
          </span>
        </div>

        <div className="space-y-3">
          {activeInsights.length === 0 ? (
            <div className="text-center py-4">
              <div className="text-2xl mb-2">✨</div>
              <p className="text-xs text-muted-foreground">
                No new insights at the moment
              </p>
            </div>
          ) : (
            activeInsights.slice(0, 3).map((insight) => (
              <div
                key={insight.id}
                className={`p-3 rounded-lg border ${getInsightColor(insight.type)}`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    {getInsightIcon(insight.type)}
                    <span className="text-xs font-medium text-foreground">
                      {insight.title}
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-4 w-4"
                    onClick={() => dismissInsight(insight.id)}
                  >
                    <X className="w-3 h-3" />
                  </Button>
                </div>
                
                <p className="text-xs text-muted-foreground mb-2">
                  {insight.description}
                </p>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <div className="w-2 h-2 bg-primary rounded-full"></div>
                    <span className="text-xs text-muted-foreground">
                      {insight.confidence}% confidence
                    </span>
                  </div>
                  
                  {insight.actionable && (
                    <Button variant="ghost" size="sm" className="h-6 px-2 text-xs">
                      Explore
                    </Button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {activeInsights.length > 3 && (
          <Button variant="ghost" size="sm" className="w-full mt-2 text-xs">
            View All Insights ({activeInsights.length})
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
