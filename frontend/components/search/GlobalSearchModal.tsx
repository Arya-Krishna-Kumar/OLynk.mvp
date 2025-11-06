// Based on Section 20.1: Global Search Modal

'use client';

import { useState, useEffect, useRef } from 'react';
import { Search, Command, Clock, X, ArrowUp, ArrowDown, FileText, BarChart3, Settings, MessageSquare, Bot, Plug } from 'lucide-react';
import { apiClient } from '@/lib/api/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface SearchResult {
  id: string;
  type: 'conversation' | 'integration' | 'setting' | 'analysis' | 'agent';
  title: string;
  description: string;
  url: string;
  lastAccessed?: string;
  category: string;
}

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const DEFAULT_SEARCH_RESULTS: SearchResult[] = [];

const DEFAULT_RECENT_SEARCHES: string[] = [];

export default function GlobalSearchModal({ isOpen, onClose }: GlobalSearchModalProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [showRecent, setShowRecent] = useState(true);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    if (query.length >= 2) {
      setIsSearching(true);
      setShowRecent(false);
      
      // Call real search API
      const searchQuery = async () => {
        try {
          const response = await apiClient.get('/api/search', { 
            params: { q: query } 
          });
          setResults(response.data.results || []);
        } catch (error) {
          console.error('Search error:', error);
          setResults([]);
        } finally {
          setIsSearching(false);
          setSelectedIndex(0);
        }
      };
      
      searchQuery();
    } else {
      setResults([]);
      setShowRecent(true);
    }
  }, [query]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      const maxIndex = showRecent ? DEFAULT_RECENT_SEARCHES.length - 1 : results.length - 1;
      setSelectedIndex(prev => Math.min(prev + 1, maxIndex));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => Math.max(prev - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (showRecent && DEFAULT_RECENT_SEARCHES[selectedIndex]) {
        setQuery(DEFAULT_RECENT_SEARCHES[selectedIndex]);
      } else if (results[selectedIndex]) {
        // Navigate to result
        console.log('Navigate to:', results[selectedIndex].url);
        onClose();
      }
    }
  };

  const getTypeIcon = (type: SearchResult['type']) => {
    switch (type) {
      case 'conversation':
        return <MessageSquare className="w-4 h-4" />;
      case 'integration':
        return <Plug className="w-4 h-4" />;
      case 'setting':
        return <Settings className="w-4 h-4" />;
      case 'analysis':
        return <BarChart3 className="w-4 h-4" />;
      case 'agent':
        return <Bot className="w-4 h-4" />;
      default:
        return <FileText className="w-4 h-4" />;
    }
  };

  const getTypeColor = (type: SearchResult['type']) => {
    switch (type) {
      case 'conversation':
        return 'text-primary';
      case 'integration':
        return 'text-success';
      case 'setting':
        return 'text-warning';
      case 'analysis':
        return 'text-primary';
      case 'agent':
        return 'text-error';
      default:
        return 'text-muted-foreground';
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 bg-black/40 backdrop-blur-sm">
      <Card className="w-full max-w-2xl mx-4">
        <CardContent className="p-0">
          {/* Search Input */}
          <div className="flex items-center gap-3 p-4 border-b border-border">
            <Search className="w-5 h-5 text-muted-foreground" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Search conversations, integrations, settings..."
              className="flex-1 bg-transparent border-none outline-none text-foreground placeholder:text-muted-foreground"
            />
            {query && (
              <Button variant="ghost" size="icon" onClick={() => setQuery('')}>
                <X className="w-4 h-4" />
              </Button>
            )}
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Command className="w-3 h-3" />
              <span>K</span>
            </div>
          </div>

          {/* Results */}
          <div className="max-h-96 overflow-y-auto">
            {showRecent && query.length < 2 ? (
              <div className="p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Clock className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm font-medium text-foreground">Recent Searches</span>
                </div>
                <div className="space-y-1">
                  {DEFAULT_RECENT_SEARCHES.map((search, index) => (
                    <button
                      key={index}
                      className={`w-full text-left p-2 rounded-lg transition-colors ${
                        selectedIndex === index ? 'bg-accent' : 'hover:bg-accent/50'
                      }`}
                      onClick={() => setQuery(search)}
                    >
                      <div className="flex items-center gap-2">
                        <Search className="w-3 h-3 text-muted-foreground" />
                        <span className="text-sm text-foreground">{search}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ) : isSearching ? (
              <div className="p-8 text-center">
                <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">Searching...</p>
              </div>
            ) : results.length > 0 ? (
              <div className="p-2">
                {Object.entries(
                  results.reduce((acc, result) => {
                    if (!acc[result.category]) acc[result.category] = [];
                    acc[result.category].push(result);
                    return acc;
                  }, {} as Record<string, SearchResult[]>)
                ).map(([category, categoryResults]) => (
                  <div key={category} className="mb-4">
                    <div className="px-2 py-1 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      {category} ({categoryResults.length})
                    </div>
                    <div className="space-y-1">
                      {categoryResults.map((result, index) => {
                        const globalIndex = results.indexOf(result);
                        return (
                          <button
                            key={result.id}
                            className={`w-full text-left p-3 rounded-lg transition-colors ${
                              selectedIndex === globalIndex ? 'bg-accent' : 'hover:bg-accent/50'
                            }`}
                            onClick={() => {
                              console.log('Navigate to:', result.url);
                              onClose();
                            }}
                          >
                            <div className="flex items-start gap-3">
                              <div className={`mt-0.5 ${getTypeColor(result.type)}`}>
                                {getTypeIcon(result.type)}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="font-medium text-foreground truncate">
                                  {result.title}
                                </div>
                                <div className="text-sm text-muted-foreground line-clamp-2">
                                  {result.description}
                                </div>
                                {result.lastAccessed && (
                                  <div className="text-xs text-muted-foreground mt-1">
                                    Last accessed {new Date(result.lastAccessed).toLocaleDateString()}
                                  </div>
                                )}
                              </div>
                              <Badge variant="outline" className="text-xs">
                                {result.type}
                              </Badge>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            ) : query.length >= 2 ? (
              <div className="p-8 text-center">
                <Search className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">No results found for "{query}"</p>
                <p className="text-xs text-muted-foreground mt-1">Try different keywords</p>
              </div>
            ) : null}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between p-3 border-t border-border bg-muted/30">
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <div className="flex items-center gap-1">
                <ArrowUp className="w-3 h-3" />
                <ArrowDown className="w-3 h-3" />
                <span>Navigate</span>
              </div>
              <div className="flex items-center gap-1">
                <span>↵</span>
                <span>Select</span>
              </div>
              <div className="flex items-center gap-1">
                <span>Esc</span>
                <span>Close</span>
              </div>
            </div>
            <Button variant="ghost" size="sm" onClick={onClose}>
              Close
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}