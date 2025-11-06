// Based on Section 7.5: AI Insights Panel - Correlation Discoveries

'use client';

import { useState } from 'react';
import { TrendingUp, AlertTriangle, Target, Lightbulb, ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface Correlation {
  metric1: string;
  metric2: string;
  correlation: number;
}

interface InsightsPanelProps {
  correlations: Correlation[];
  isLoading: boolean;
}

export default function InsightsPanel({ correlations, isLoading }: InsightsPanelProps) {
  const [expandedInsight, setExpandedInsight] = useState<string | null>(null);

  const getCorrelationStrength = (correlation: number) => {
    const abs = Math.abs(correlation);
    if (abs >= 0.8) return { strength: 'Strong', color: 'text-success' };
    if (abs >= 0.6) return { strength: 'Moderate', color: 'text-warning' };
    if (abs >= 0.4) return { strength: 'Weak', color: 'text-muted-foreground' };
    return { strength: 'Very Weak', color: 'text-muted-foreground' };
  };

  const getCorrelationIcon = (correlation: number) => {
    if (correlation > 0.6) return <TrendingUp className="w-4 h-4 text-success" />;
    if (correlation < -0.6) return <AlertTriangle className="w-4 h-4 text-warning" />;
    return <Target className="w-4 h-4 text-muted-foreground" />;
  };

  const generateInsight = (correlation: Correlation) => {
    const { metric1, metric2, correlation: value } = correlation;
    const strength = getCorrelationStrength(value);
    
    if (value > 0.7) {
      return {
        title: `Strong Positive Correlation`,
        description: `${metric1} and ${metric2} are strongly correlated (${(value * 100).toFixed(1)}%). When one increases, the other tends to increase as well.`,
        recommendation: `Consider optimizing both metrics together for maximum impact.`,
        actionable: true
      };
    } else if (value < -0.7) {
      return {
        title: `Strong Negative Correlation`,
        description: `${metric1} and ${metric2} are inversely correlated (${(value * 100).toFixed(1)}%). When one increases, the other tends to decrease.`,
        recommendation: `Balance these metrics carefully to avoid unintended consequences.`,
        actionable: true
      };
    } else if (Math.abs(value) > 0.4) {
      return {
        title: `Moderate Correlation`,
        description: `${metric1} and ${metric2} show a moderate correlation (${(value * 100).toFixed(1)}%).`,
        recommendation: `Monitor both metrics to understand their relationship better.`,
        actionable: false
      };
    } else {
      return {
        title: `Weak Correlation`,
        description: `${metric1} and ${metric2} have a weak correlation (${(value * 100).toFixed(1)}%).`,
        recommendation: `These metrics appear to be largely independent.`,
        actionable: false
      };
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="w-5 h-5" />
            AI Insights
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="p-3 border border-border rounded-lg">
                <div className="h-4 bg-muted rounded w-3/4 mb-2 animate-pulse"></div>
                <div className="h-3 bg-muted rounded w-full mb-1 animate-pulse"></div>
                <div className="h-3 bg-muted rounded w-2/3 animate-pulse"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Lightbulb className="w-5 h-5" />
          AI Insights
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Discovered correlations and patterns in your data
        </p>
      </CardHeader>
      <CardContent>
        {correlations.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-4xl mb-4">🔍</div>
            <h3 className="text-lg font-medium text-foreground mb-2">
              No correlations found
            </h3>
            <p className="text-muted-foreground">
              Try adjusting your filters or adding more data to discover insights
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {correlations.map((correlation, index) => {
              const insight = generateInsight(correlation);
              const strength = getCorrelationStrength(correlation.correlation);
              const isExpanded = expandedInsight === `insight-${index}`;
              
              return (
                <div
                  key={index}
                  className={`p-4 border border-border rounded-lg transition-all duration-200 ${
                    isExpanded ? 'bg-muted/30' : 'hover:bg-muted/20'
                  }`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      {getCorrelationIcon(correlation.correlation)}
                      <div>
                        <h4 className="font-medium text-foreground">{insight.title}</h4>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-sm text-muted-foreground">
                            {correlation.metric1} ↔ {correlation.metric2}
                          </span>
                          <span className={`text-xs px-2 py-1 rounded ${strength.color} bg-muted/30`}>
                            {strength.strength}
                          </span>
                        </div>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setExpandedInsight(
                        isExpanded ? null : `insight-${index}`
                      )}
                    >
                      <ArrowUpRight className={`w-4 h-4 transition-transform ${
                        isExpanded ? 'rotate-180' : ''
                      }`} />
                    </Button>
                  </div>

                  <p className="text-sm text-muted-foreground mb-3">
                    {insight.description}
                  </p>

                  {isExpanded && (
                    <div className="mt-4 pt-4 border-t border-border">
                      <div className="space-y-3">
                        <div>
                          <h5 className="text-sm font-medium text-foreground mb-1">
                            Recommendation
                          </h5>
                          <p className="text-sm text-muted-foreground">
                            {insight.recommendation}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <div className="flex-1">
                            <div className="text-xs text-muted-foreground mb-1">
                              Correlation Strength
                            </div>
                            <div className="w-full bg-muted rounded-full h-2">
                              <div
                                className={`h-2 rounded-full transition-all duration-300 ${
                                  Math.abs(correlation.correlation) > 0.7 ? 'bg-success' :
                                  Math.abs(correlation.correlation) > 0.4 ? 'bg-warning' : 'bg-muted-foreground'
                                }`}
                                style={{ 
                                  width: `${Math.abs(correlation.correlation) * 100}%` 
                                }}
                              />
                            </div>
                          </div>
                          <div className="text-sm font-medium text-foreground">
                            {(correlation.correlation * 100).toFixed(1)}%
                          </div>
                        </div>

                        {insight.actionable && (
                          <div className="flex gap-2">
                            <Button size="sm" variant="outline">
                              Create Alert
                            </Button>
                            <Button size="sm" variant="outline">
                              Add to Dashboard
                            </Button>
                            <Button size="sm" variant="outline">
                              Export Analysis
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {correlations.length > 0 && (
          <div className="mt-6 pt-4 border-t border-border">
            <div className="flex items-center justify-between">
              <div className="text-sm text-muted-foreground">
                Found {correlations.length} correlation{correlations.length !== 1 ? 's' : ''}
              </div>
              <Button variant="outline" size="sm">
                View All Insights
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
