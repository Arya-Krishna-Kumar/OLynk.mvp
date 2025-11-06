// Based on Section 8: Right Sidebar Contextual Intelligence Panel

'use client';

import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import SystemStatus from '@/components/sidebar/SystemStatus';
import MetricsSnapshot from '@/components/sidebar/MetricsSnapshot';
import AIInsights from '@/components/sidebar/AIInsights';
import QuickActions from '@/components/sidebar/QuickActions';

interface RightSidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
  width: number;
  onWidthChange: (width: number) => void;
}

export default function RightSidebar({ 
  isCollapsed, 
  onToggle, 
  width, 
  onWidthChange 
}: RightSidebarProps) {
  const [isResizing, setIsResizing] = useState(false);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsResizing(true);
    e.preventDefault();
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing) return;
      
      const newWidth = window.innerWidth - e.clientX;
      const clampedWidth = Math.max(280, Math.min(480, newWidth));
      onWidthChange(clampedWidth);
    };

    const handleMouseUp = () => {
      setIsResizing(false);
    };

    if (isResizing) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizing, onWidthChange]);

  if (isCollapsed) {
    return (
      <div className="w-12 bg-card border-l border-border flex flex-col items-center py-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggle}
          className="mb-4"
        >
          <ChevronLeft size={20} />
        </Button>
        
        {/* Notification badges */}
        <div className="space-y-2">
          <div className="w-2 h-2 bg-success rounded-full"></div>
          <div className="w-2 h-2 bg-warning rounded-full"></div>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="bg-card border-l border-border flex flex-col relative"
      style={{ width: `${width}px` }}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <h2 className="text-sm font-semibold text-foreground">Intelligence Panel</h2>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon">
            <RefreshCw size={16} />
          </Button>
          <Button variant="ghost" size="icon" onClick={onToggle}>
            <ChevronRight size={16} />
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <SystemStatus />
        <MetricsSnapshot />
        <AIInsights />
        <QuickActions />
      </div>

      {/* Resize Handle */}
      <div
        className="absolute left-0 top-0 bottom-0 w-1 cursor-col-resize hover:bg-primary/20 transition-colors"
        onMouseDown={handleMouseDown}
      />
    </div>
  );
}
