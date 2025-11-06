'use client';

import { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, Newspaper, BarChart3, Users, RefreshCw } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import apiService from '@/lib/api/apiService';

interface MarketPulseData {
  industry: string;
  trends: Array<{
    keyword: string;
    trend_score: number;
  }>;
  news: Array<{
    title: string;
    sentiment: number;
  }>;
  competitors: Array<{
    name: string;
    event: string;
  }>;
  last_updated?: string;
  insight?: string;
}

export default function MarketPulseWidget() {
  const [data, setData] = useState<MarketPulseData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchMarketPulse = async () => {
    try {
      setIsLoading(true);
      const pulseData = await apiService.getMarketPulse('organic-food');
      setData(pulseData);
      setLastUpdated(new Date());
    } catch (err) {
      console.error('Market pulse fetch error:', err);
      // Set mock data on error for MVP
      setData({
        industry: 'organic food',
        trends: [
          { keyword: 'organic snacks', trend_score: 82 },
          { keyword: 'clean label', trend_score: 67 },
          { keyword: 'sustainable packaging', trend_score: 54 }
        ],
        news: [
          { title: 'Organic snack demand rises 10%', sentiment: 0.8 },
          { title: 'Supply shortages hit local brands', sentiment: -0.5 },
          { title: 'Consumer shift to healthy options accelerates', sentiment: 0.9 }
        ],
        competitors: [
          { name: 'GreenBite', event: 'launched new product' },
          { name: 'PureSnack', event: 'expanded on Blinkit' },
          { name: 'VitalCrunch', event: 'raised funding' }
        ],
        insight: 'Organic snack searches up 14% this week — aligns with your 8% rise in revenue.'
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMarketPulse();
    // Refresh every 5 minutes
    const interval = setInterval(fetchMarketPulse, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const getSentimentColor = (sentiment: number) => {
    if (sentiment > 0.5) return 'text-green-600';
    if (sentiment < -0.5) return 'text-red-600';
    return 'text-yellow-600';
  };

  const getSentimentEmoji = (sentiment: number) => {
    if (sentiment > 0.5) return '📈';
    if (sentiment < -0.5) return '📉';
    return '➡️';
  };

  const formatTimeAgo = (date: Date | null) => {
    if (!date) return 'Never';
    const minutes = Math.floor((Date.now() - date.getTime()) / 60000);
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    return `${hours}h ago`;
  };

  if (isLoading && !data) {
    return (
      <Card className="h-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Market Pulse
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64 flex items-center justify-center">
            <RefreshCw className="h-8 w-8 text-muted-foreground animate-spin" />
          </div>
        </CardContent>
      </Card>
    );
  }

  const trendsChartData = data?.trends.map(t => ({
    keyword: t.keyword.length > 15 ? t.keyword.substring(0, 15) + '...' : t.keyword,
    score: t.trend_score
  })) || [];

  return (
    <Card className="h-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg">
            <TrendingUp className="h-5 w-5 text-blue-600" />
            Market Pulse
          </CardTitle>
          <button
            onClick={fetchMarketPulse}
            className="text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            <RefreshCw className="h-3 w-3 inline mr-1" />
            Refresh
          </button>
        </div>
        <CardDescription className="text-xs">
          Last updated: {formatTimeAgo(lastUpdated)}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="news" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-4">
            <TabsTrigger value="news" className="text-xs">
              <Newspaper className="h-3 w-3 mr-1" />
              News
            </TabsTrigger>
            <TabsTrigger value="trends" className="text-xs">
              <BarChart3 className="h-3 w-3 mr-1" />
              Trends
            </TabsTrigger>
            <TabsTrigger value="competitors" className="text-xs">
              <Users className="h-3 w-3 mr-1" />
              Competitors
            </TabsTrigger>
          </TabsList>

          <TabsContent value="news" className="space-y-3 mt-0">
            {data?.news && data.news.length > 0 ? (
              <ul className="space-y-2">
                {data.news.slice(0, 3).map((item, index) => (
                  <li key={index} className="p-2 border rounded-lg hover:bg-muted/50 transition-colors">
                    <div className="flex items-start gap-2">
                      <span className="text-lg mt-0.5">{getSentimentEmoji(item.sentiment)}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium leading-tight">{item.title}</p>
                        <Badge 
                          variant="outline" 
                          className={`text-xs mt-1 ${getSentimentColor(item.sentiment)}`}
                        >
                          {item.sentiment > 0 ? 'Positive' : item.sentiment < 0 ? 'Negative' : 'Neutral'}
                        </Badge>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="h-32 flex items-center justify-center text-muted-foreground text-sm">
                No news available
              </div>
            )}
          </TabsContent>

          <TabsContent value="trends" className="mt-0">
            {data?.trends && data.trends.length > 0 ? (
              <div className="space-y-3">
                <div className="h-40">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={trendsChartData} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" opacity={0.3} />
                      <XAxis 
                        dataKey="keyword" 
                        tick={{ fill: '#9ca3af', fontSize: 10 }}
                        angle={-15}
                        textAnchor="end"
                        height={50}
                      />
                      <YAxis 
                        tick={{ fill: '#9ca3af', fontSize: 10 }}
                        domain={[0, 100]}
                      />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: '#1f2937', 
                          border: '1px solid #374151',
                          borderRadius: '8px',
                          color: '#f3f4f6',
                          fontSize: '12px'
                        }}
                        formatter={(value: any) => [`${value}%`, 'Trend Score']}
                      />
                      <Bar dataKey="score" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-1">
                  {data.trends.map((trend, index) => (
                    <div key={index} className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">{trend.keyword}</span>
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-2 bg-muted rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-blue-600 rounded-full transition-all"
                            style={{ width: `${trend.trend_score}%` }}
                          />
                        </div>
                        <span className="font-medium w-8 text-right">{trend.trend_score}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="h-32 flex items-center justify-center text-muted-foreground text-sm">
                No trend data available
              </div>
            )}
          </TabsContent>

          <TabsContent value="competitors" className="mt-0">
            {data?.competitors && data.competitors.length > 0 ? (
              <ul className="space-y-2">
                {data.competitors.slice(0, 3).map((competitor, index) => (
                  <li key={index} className="p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                    <div className="flex items-start gap-2">
                      <Users className="h-4 w-4 text-purple-600 mt-0.5" />
                      <div className="flex-1">
                        <p className="text-sm font-medium">{competitor.name}</p>
                        <p className="text-xs text-muted-foreground mt-1">{competitor.event}</p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="h-32 flex items-center justify-center text-muted-foreground text-sm">
                No competitor data available
              </div>
            )}
          </TabsContent>
        </Tabs>

        {data?.insight && (
          <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg">
            <p className="text-xs text-blue-900 dark:text-blue-100 leading-relaxed">
              💡 <strong>Insight:</strong> {data.insight}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

