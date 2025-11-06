'use client';

// Based on Section 3.2: Navigation Behavior Patterns
// Section 4.1: Three-Zone Responsive Grid

import { useEffect, useState } from 'react';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import RightSidebar from '@/components/layout/RightSidebar';
// AuthWrapper removed for MVP
import { useRightSidebarStore } from '@/lib/store/rightSidebarStore';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isCollapsed, width, toggle, setWidth, isHydrated } = useRightSidebarStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Prevent hydration mismatch by not rendering store-dependent content until hydrated
  if (!mounted || !isHydrated) {
    return (
      <div className="flex h-screen bg-background">
        {/* Left Sidebar - Loading skeleton */}
        <div className="w-60 bg-card border-r border-border">
          <div className="h-14 flex items-center px-6 border-b border-border">
            <div className="h-6 bg-muted rounded w-24 animate-pulse"></div>
          </div>
          <div className="p-4 space-y-2">
            <div className="h-8 bg-muted rounded animate-pulse"></div>
            <div className="h-8 bg-muted rounded animate-pulse"></div>
            <div className="h-8 bg-muted rounded animate-pulse"></div>
            <div className="h-8 bg-muted rounded animate-pulse"></div>
          </div>
        </div>
        
        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-[640px]">
          <Header />
          <main className="flex-1 overflow-y-auto">
            {children}
          </main>
        </div>

        {/* Right Sidebar - Default state during hydration */}
        <div className="w-60 bg-card border-l border-border">
          <div className="p-4">
            <div className="animate-pulse">
              <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
              <div className="h-3 bg-muted rounded w-1/2"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-background">
      {/* Left Sidebar - 240px fixed */}
      <Sidebar />
      
      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-[640px]">
        <Header />
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>

      {/* Right Sidebar - Contextual Intelligence Panel */}
      <RightSidebar
        isCollapsed={isCollapsed}
        onToggle={toggle}
        width={width}
        onWidthChange={setWidth}
      />
    </div>
  );
}
