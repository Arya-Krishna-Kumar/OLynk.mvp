'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Mic, ArrowUp, MoreHorizontal } from 'lucide-react';

export default function ChatHeader() {
  const [chatTitle, setChatTitle] = useState('New Conversation');
  
  return (
    <div className="h-14 border-b border-border bg-card flex items-center justify-between px-6">
      {/* Left Zone */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
            <span className="text-primary-foreground text-sm font-medium">AI</span>
          </div>
          <div>
            <div className="text-sm font-medium text-foreground">OLynk Assistant</div>
            <div className="text-xs text-green-500">Online</div>
          </div>
        </div>
      </div>
      
      {/* Right Zone */}
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon">
          <MoreHorizontal size={20} />
        </Button>
        <Button className="bg-primary hover:bg-primary/90">
          New Chat
        </Button>
      </div>
    </div>
  );
}
