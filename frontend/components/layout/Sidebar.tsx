'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MessageSquare, Plus,
  BarChart3, Settings,
  LayoutDashboard, Plug, Bot, Database, Trash2
} from 'lucide-react';
// Auth removed for MVP
import { Button } from '@/components/ui/button';
import apiService from '@/lib/api/apiService';

// Chat history interface (will be populated from backend)
interface ChatHistory {
  id: string;
  title: string;
  timestamp: Date;
  preview: string;
}

// Other navigation items (not in main nav, but accessible)
const otherPages = [
  { name: 'Dashboard', href: '/main', icon: LayoutDashboard },
  { name: 'Data Management', href: '/data', icon: Database },
  { name: 'Schema Registry', href: '/schemas', icon: Database },
  { name: 'Pipeline Status', href: '/pipeline', icon: Database },
  { name: 'Analytics', href: '/analytics', icon: BarChart3 },
  { name: 'Integrations', href: '/integrations', icon: Plug },
  { name: 'Agents', href: '/agents', icon: Bot },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [chatHistory, setChatHistory] = useState<ChatHistory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAll, setShowAll] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  
  // Fetch real chat history from backend
  useEffect(() => {
    const fetchChatHistory = async () => {
      try {
        setIsLoading(true);
        
        // Add timeout to prevent hanging
        const timeoutPromise = new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Timeout')), 5000)
        );
        
        const result = await Promise.race([
          apiService.getAllConversations(),
          timeoutPromise
        ]) as any;
        
        if (result && result.conversations && result.conversations.length > 0) {
          // Convert conversations to chat history format
          const historyItems: ChatHistory[] = result.conversations.map((conv: any) => ({
            id: conv.conversation_id || 'unknown',
            title: conv.title || conv.preview?.substring(0, 30) + '...' || 'New Chat',
            timestamp: new Date(conv.created_at || Date.now()),
            preview: conv.preview || 'No messages yet'
          }));
          setChatHistory(historyItems);
        } else {
          setChatHistory([]);
        }
      } catch (error) {
        // Silently handle errors - backend might be starting or temporarily unavailable
        console.log('Could not fetch chat history (normal if backend just started)');
        setChatHistory([]);
      } finally {
        setIsLoading(false);
      }
    };

    // Wait for backend to be ready before fetching
    const startFetching = () => {
      setTimeout(() => {
        fetchChatHistory();
      }, 1000); // Wait 1 second for backend to initialize
    };
    
    startFetching();
    
    // Refresh chat history every 30 seconds
    const interval = setInterval(fetchChatHistory, 30000);
    return () => clearInterval(interval);
  }, []);

  const formatTime = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  const handleDeleteChat = async (chatId: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!confirm('Are you sure you want to delete this conversation?')) {
      return;
    }
    
    try {
      setDeletingId(chatId);
      await apiService.deleteConversation(chatId);
      
      // Remove from local state
      setChatHistory(prev => prev.filter(chat => chat.id !== chatId));
      
      // If we're currently viewing this chat, redirect to new chat
      if (pathname === `/chat?id=${chatId}`) {
        window.location.href = '/chat?new=true';
      }
    } catch (error) {
      console.error('Failed to delete conversation:', error);
      alert('Failed to delete conversation. Please try again.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <aside className="w-60 bg-card border-r border-border flex flex-col h-full">
      {/* Header with New Chat */}
      <div className="p-4 border-b border-border">
        <Button 
          className="w-full justify-start gap-2" 
          variant="outline"
          onClick={() => {
            // Force a new chat by adding a unique timestamp to the URL
            window.location.href = `/chat?new=${Date.now()}`
          }}
        >
          <Plus size={18} />
          <span>New Chat</span>
        </Button>
      </div>

      {/* Chat History */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        <div className="px-2 py-1 text-xs font-semibold text-muted-foreground uppercase">
          Chat History
        </div>
        
        {(showAll ? chatHistory : chatHistory.slice(0, 3)).map((chat) => (
          <motion.div
            key={chat.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="group relative"
          >
            <Link
              href={`/chat?id=${chat.id}`}
              className={`
                flex items-center gap-2 px-2 py-2 rounded-lg
                transition-colors duration-150 relative
                ${pathname === `/chat?id=${chat.id}`
                  ? 'bg-accent text-accent-foreground'
                  : 'hover:bg-accent/50'
                }
              `}
            >
              <MessageSquare size={16} className="flex-shrink-0" />
              <div className="flex-1 min-w-0 pr-6">
                <p className="text-sm font-medium truncate">{chat.title}</p>
                <p className="text-xs text-muted-foreground">
                  {formatTime(chat.timestamp)}
                </p>
              </div>
            </Link>
            
            {/* Delete button - appears on hover */}
            <button
              onClick={(e) => handleDeleteChat(chat.id, e)}
              disabled={deletingId === chat.id}
              className={`
                absolute right-2 top-1/2 -translate-y-1/2
                p-1 rounded-md
                opacity-0 group-hover:opacity-100
                transition-opacity duration-150
                hover:bg-destructive/10 hover:text-destructive
                disabled:opacity-50 disabled:cursor-not-allowed
                ${deletingId === chat.id ? 'opacity-100' : ''}
              `}
              title="Delete conversation"
            >
              {deletingId === chat.id ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current"></div>
              ) : (
                <Trash2 size={14} />
              )}
            </button>
          </motion.div>
        ))}
        
        {chatHistory.length > 3 && (
          <button
            onClick={() => setShowAll(!showAll)}
            className="w-full px-2 py-1.5 text-xs text-muted-foreground hover:text-foreground hover:bg-accent/50 rounded-lg transition-colors duration-150"
          >
            {showAll ? 'Show Less' : `Show More (${chatHistory.length - 3})`}
          </button>
        )}

        {chatHistory.length === 0 && !isLoading && (
          <div className="text-center py-8 text-muted-foreground text-sm">
            <MessageSquare size={32} className="mx-auto mb-2 opacity-50" />
            <p>No chat history yet</p>
            <p className="text-xs">Start a new conversation</p>
          </div>
        )}

        {isLoading && (
          <div className="text-center py-8 text-muted-foreground text-sm">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto mb-2"></div>
            <p>Loading chat history...</p>
          </div>
        )}
      </div>

      {/* Other Pages Section */}
      <div className="border-t border-border p-2 space-y-1">
        <div className="px-2 py-1 text-xs font-semibold text-muted-foreground uppercase">
          Quick Access
        </div>
        {otherPages.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`
                flex items-center gap-2 px-2 py-2 rounded-lg text-sm
                transition-colors duration-150
                ${isActive 
                  ? 'bg-primary/10 text-primary' 
                  : 'text-muted-foreground hover:bg-accent'
                }
              `}
            >
              <Icon size={16} />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </div>

      {/* Settings (moved to bottom) */}
      <div className="border-t border-border p-2">
        <Link
          href="/settings"
          className={`
            flex items-center gap-2 px-2 py-2 rounded-lg text-sm
            transition-colors duration-150
            ${pathname.startsWith('/settings')
              ? 'bg-primary/10 text-primary'
              : 'text-muted-foreground hover:bg-accent'
            }
          `}
        >
          <Settings size={16} />
          <span>Settings</span>
        </Link>
      </div>
    </aside>
  );
}
