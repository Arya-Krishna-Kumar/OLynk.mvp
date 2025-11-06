// Based on Section 5: Typing Indicators

'use client';

import { useState, useEffect } from 'react';
import { Bot } from 'lucide-react';

interface TypingIndicatorProps {
  userName?: string;
}

export default function TypingIndicator({ userName = 'AI Assistant' }: TypingIndicatorProps) {
  const [dots, setDots] = useState('');

  useEffect(() => {
    const interval = setInterval(() => {
      setDots(prev => {
        if (prev === '...') return '';
        return prev + '.';
      });
    }, 500);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex items-center gap-3 text-muted-foreground">
      <div className="flex items-center gap-2">
        <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
          <Bot className="w-3 h-3 text-primary" />
        </div>
        <span className="text-sm font-medium">{userName} is typing</span>
      </div>
      
      <div className="flex items-center gap-1">
        <div className="w-1 h-1 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
        <div className="w-1 h-1 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
        <div className="w-1 h-1 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
      </div>
    </div>
  );
}
