// Based on Section 19: Data Visualization Enhancements

'use client';

import { useState, useRef } from 'react';
import { BarChart3, LineChart, PieChart, Download, ZoomIn, ZoomOut, RotateCcw, Settings, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface ChartData {
  name: string;
  value: number;
  color?: string;
}

interface InteractiveChartProps {
  data: ChartData[];
  type: 'line' | 'bar' | 'pie';
  title: string;
  height?: number;
  showTooltip?: boolean;
  showLegend?: boolean;
  enableZoom?: boolean;
  enableExport?: boolean;
}

export default function InteractiveChart({
  data,
  type,
  title,
  height = 300,
  showTooltip = true,
  showLegend = true,
  enableZoom = true,
  enableExport = true
}: InteractiveChartProps) {
  const [isZoomed, setIsZoomed] = useState(false);
  const [selectedData, setSelectedData] = useState<ChartData | null>(null);
  const [hoveredData, setHoveredData] = useState<ChartData | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const chartRef = useRef<HTMLDivElement>(null);

  const handleDataPointClick = (dataPoint: ChartData) => {
    setSelectedData(selectedData?.name === dataPoint.name ? null : dataPoint);
  };

  const handleDataPointHover = (dataPoint: ChartData | null) => {
    setHoveredData(dataPoint);
  };

  const handleZoom = () => {
    setIsZoomed(!isZoomed);
  };

  const handleReset = () => {
    setIsZoomed(false);
    setSelectedData(null);
  };

  const handleExport = () => {
    // In real implementation, would export chart as image
    console.log('Exporting chart as image...');
  };

  const renderChart = () => {
    switch (type) {
      case 'line':
        return (
          <div className="relative">
            <svg width="100%" height={height} className="overflow-visible">
              {/* Grid lines */}
              <defs>
                <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="0.5" opacity="0.1"/>
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />
              
              {/* Line chart */}
              <polyline
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeDasharray="none"
                points={data.map((point, index) => {
                  const x = (index / (data.length - 1)) * 100;
                  const y = 100 - (point.value / Math.max(...data.map(d => d.value))) * 80;
                  return `${x},${y}`;
                }).join(' ')}
                className="text-primary"
              />
              
              {/* Data points */}
              {data.map((point, index) => {
                const x = (index / (data.length - 1)) * 100;
                const y = 100 - (point.value / Math.max(...data.map(d => d.value))) * 80;
                const isSelected = selectedData?.name === point.name;
                const isHovered = hoveredData?.name === point.name;
                
                return (
                  <circle
                    key={point.name}
                    cx={x}
                    cy={y}
                    r={isSelected ? 6 : isHovered ? 5 : 4}
                    fill="currentColor"
                    className={`cursor-pointer transition-all ${
                      isSelected ? 'text-primary' : isHovered ? 'text-primary/80' : 'text-primary'
                    }`}
                    onClick={() => handleDataPointClick(point)}
                    onMouseEnter={() => handleDataPointHover(point)}
                    onMouseLeave={() => handleDataPointHover(null)}
                  />
                );
              })}
            </svg>
            
            {/* Tooltip */}
            {showTooltip && hoveredData && (
              <div className="absolute bg-card border border-border rounded-lg p-3 shadow-lg pointer-events-none z-10">
                <div className="text-sm font-medium text-foreground">{hoveredData.name}</div>
                <div className="text-sm text-muted-foreground">Value: {hoveredData.value}</div>
              </div>
            )}
          </div>
        );

      case 'bar':
        return (
          <div className="relative">
            <div className="flex items-end justify-between h-full gap-2">
              {data.map((point, index) => {
                const height = (point.value / Math.max(...data.map(d => d.value))) * 100;
                const isSelected = selectedData?.name === point.name;
                const isHovered = hoveredData?.name === point.name;
                
                return (
                  <div key={point.name} className="flex-1 flex flex-col items-center">
                    <div
                      className={`w-full rounded-t transition-all cursor-pointer ${
                        isSelected ? 'bg-primary' : isHovered ? 'bg-primary/80' : 'bg-primary/60'
                      }`}
                      style={{ height: `${height}%` }}
                      onClick={() => handleDataPointClick(point)}
                      onMouseEnter={() => handleDataPointHover(point)}
                      onMouseLeave={() => handleDataPointHover(null)}
                    />
                    <div className="text-xs text-muted-foreground mt-2 text-center">
                      {point.name}
                    </div>
                  </div>
                );
              })}
            </div>
            
            {/* Tooltip */}
            {showTooltip && hoveredData && (
              <div className="absolute bg-card border border-border rounded-lg p-3 shadow-lg pointer-events-none z-10">
                <div className="text-sm font-medium text-foreground">{hoveredData.name}</div>
                <div className="text-sm text-muted-foreground">Value: {hoveredData.value}</div>
              </div>
            )}
          </div>
        );

      case 'pie':
        return (
          <div className="relative">
            <div className="flex items-center justify-center">
              <div className="relative w-64 h-64">
                <svg width="100%" height="100%" viewBox="0 0 200 200">
                  {data.map((point, index) => {
                    const percentage = point.value / data.reduce((sum, d) => sum + d.value, 0);
                    const angle = percentage * 360;
                    const startAngle = data.slice(0, index).reduce((sum, d) => sum + (d.value / data.reduce((s, d) => s + d.value, 0)) * 360, 0);
                    
                    const x1 = 100 + 80 * Math.cos((startAngle - 90) * Math.PI / 180);
                    const y1 = 100 + 80 * Math.sin((startAngle - 90) * Math.PI / 180);
                    const x2 = 100 + 80 * Math.cos((startAngle + angle - 90) * Math.PI / 180);
                    const y2 = 100 + 80 * Math.sin((startAngle + angle - 90) * Math.PI / 180);
                    
                    const largeArcFlag = angle > 180 ? 1 : 0;
                    const pathData = `M 100 100 L ${x1} ${y1} A 80 80 0 ${largeArcFlag} 1 ${x2} ${y2} Z`;
                    
                    const isSelected = selectedData?.name === point.name;
                    const isHovered = hoveredData?.name === point.name;
                    
                    return (
                      <path
                        key={point.name}
                        d={pathData}
                        fill={point.color || `hsl(${index * 60}, 70%, 50%)`}
                        className={`cursor-pointer transition-all ${
                          isSelected ? 'opacity-100' : isHovered ? 'opacity-90' : 'opacity-80'
                        }`}
                        onClick={() => handleDataPointClick(point)}
                        onMouseEnter={() => handleDataPointHover(point)}
                        onMouseLeave={() => handleDataPointHover(null)}
                      />
                    );
                  })}
                </svg>
                
                {/* Center text */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-lg font-bold text-foreground">
                      {data.reduce((sum, d) => sum + d.value, 0)}
                    </div>
                    <div className="text-xs text-muted-foreground">Total</div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Legend */}
            {showLegend && (
              <div className="flex flex-wrap gap-2 mt-4 justify-center">
                {data.map((point, index) => (
                  <div
                    key={point.name}
                    className="flex items-center gap-2 cursor-pointer"
                    onClick={() => handleDataPointClick(point)}
                  >
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: point.color || `hsl(${index * 60}, 70%, 50%)` }}
                    />
                    <span className="text-sm text-foreground">{point.name}</span>
                    <span className="text-sm text-muted-foreground">({point.value})</span>
                  </div>
                ))}
              </div>
            )}
            
            {/* Tooltip */}
            {showTooltip && hoveredData && (
              <div className="absolute bg-card border border-border rounded-lg p-3 shadow-lg pointer-events-none z-10">
                <div className="text-sm font-medium text-foreground">{hoveredData.name}</div>
                <div className="text-sm text-muted-foreground">Value: {hoveredData.value}</div>
                <div className="text-sm text-muted-foreground">
                  Percentage: {((hoveredData.value / data.reduce((sum, d) => sum + d.value, 0)) * 100).toFixed(1)}%
                </div>
              </div>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <Card className="relative">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            {type === 'line' && <LineChart className="w-5 h-5" />}
            {type === 'bar' && <BarChart3 className="w-5 h-5" />}
            {type === 'pie' && <PieChart className="w-5 h-5" />}
            {title}
          </CardTitle>
          
          <div className="flex items-center gap-2">
            {enableZoom && (
              <Button variant="ghost" size="sm" onClick={handleZoom}>
                {isZoomed ? <ZoomOut className="w-4 h-4" /> : <ZoomIn className="w-4 h-4" />}
              </Button>
            )}
            
            <Button variant="ghost" size="sm" onClick={handleReset}>
              <RotateCcw className="w-4 h-4" />
            </Button>
            
            {enableExport && (
              <Button variant="ghost" size="sm" onClick={handleExport}>
                <Download className="w-4 h-4" />
              </Button>
            )}
            
            <Button variant="ghost" size="sm" onClick={() => setShowSettings(!showSettings)}>
              <Settings className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className={`transition-all duration-300 ${isZoomed ? 'scale-105' : 'scale-100'}`}>
          {renderChart()}
        </div>
        
        {/* Selected Data Info */}
        {selectedData && (
          <div className="mt-4 p-3 bg-accent/50 rounded-lg">
            <div className="text-sm font-medium text-foreground">Selected: {selectedData.name}</div>
            <div className="text-sm text-muted-foreground">Value: {selectedData.value}</div>
          </div>
        )}
        
        {/* Settings Panel */}
        {showSettings && (
          <div className="mt-4 p-3 border border-border rounded-lg">
            <h4 className="text-sm font-medium text-foreground mb-3">Chart Settings</h4>
            <div className="space-y-2">
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={showTooltip} onChange={(e) => {/* Handle tooltip toggle */}} />
                <span className="text-sm text-foreground">Show tooltips</span>
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={showLegend} onChange={(e) => {/* Handle legend toggle */}} />
                <span className="text-sm text-foreground">Show legend</span>
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={enableZoom} onChange={(e) => {/* Handle zoom toggle */}} />
                <span className="text-sm text-foreground">Enable zoom</span>
              </label>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
