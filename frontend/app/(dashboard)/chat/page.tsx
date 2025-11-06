'use client';

import { useState, useCallback, useEffect, useRef, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Paperclip, Sparkles, Zap, TrendingUp, FileText, Settings2, Upload, Plug } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { LoadingSpinner } from '@/components/ui/loading';
import { useToast } from '@/components/ui/toast';
import apiService from '@/lib/api/apiService';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuCheckboxItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';

interface Message {
  id: string;
  content: string;
  sender: 'user' | 'ai';
  timestamp: Date;
}

// Chat toggles/options
interface ChatOptions {
  includeData: boolean;
  includeInsights: boolean;
  includeRecommendations: boolean;
  tone: 'professional' | 'casual' | 'technical';
}

function ChatContent() {
  const searchParams = useSearchParams();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const [options, setOptions] = useState<ChatOptions>({
    includeData: true,
    includeInsights: true,
    includeRecommendations: false,
    tone: 'professional',
  });
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { addToast } = useToast();

  // Load conversation history on mount
  useEffect(() => {
    const loadConversationHistory = async () => {
      try {
        setIsLoadingHistory(true);
        
        // Check if this is a new chat request
        const isNewChat = searchParams.get('new');
        if (isNewChat) {
          setMessages([]);
          setConversationId(null);
          setIsLoadingHistory(false);
          return;
        }
        
        // Check if there's a conversation ID in the URL
        const urlConversationId = searchParams.get('id');
        const preFilledMessage = searchParams.get('message');
        
        if (preFilledMessage) {
          // Set the pre-filled message in the input
          setInput(preFilledMessage);
        }
        
        if (urlConversationId) {
          // If there's a specific conversation ID in URL, use it
          setConversationId(urlConversationId);
          // For now, we'll load the current conversation
          // In a full implementation, you'd load the specific conversation by ID
          const conversation = await apiService.getCurrentConversation();
          
          if (conversation.conversation_id) {
            // Convert API messages to local format
            const convertedMessages = (conversation.messages || []).map((msg: any, index) => ({
              id: `msg_${urlConversationId}_${index}`,
              content: msg.content,
              sender: (msg.role === 'user' ? 'user' : 'ai') as 'user' | 'ai',
              timestamp: new Date(msg.timestamp || new Date().toISOString())
            }));
            setMessages(convertedMessages);
          }
        } else {
          // No specific conversation ID, load current conversation
          const conversation = await apiService.getCurrentConversation();
          
          if (conversation.conversation_id) {
            setConversationId(conversation.conversation_id);
            // Convert API messages to local format
            const convertedMessages = (conversation.messages || []).map((msg: any, index) => ({
              id: `msg_${conversation.conversation_id}_${index}`,
              content: msg.content,
              sender: (msg.role === 'user' ? 'user' : 'ai') as 'user' | 'ai',
              timestamp: new Date(msg.timestamp || new Date().toISOString())
            }));
            setMessages(convertedMessages);
          }
        }
      } catch (error) {
        console.error('Failed to load conversation history:', error);
        addToast({
          type: 'error',
          title: 'Failed to load chat history',
          description: 'Could not load your previous conversation. Starting fresh.',
        });
      } finally {
        setIsLoadingHistory(false);
      }
    };

    loadConversationHistory();
  }, [searchParams]);  // Re-run when URL parameters change

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [input]);

  const handleSend = useCallback(async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      content: input,
      sender: 'user',
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    const currentInput = input;
    setInput('');
    setIsLoading(true);
    
    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = '60px';
    }

    try {
      // Build context based on options
      const context = {
        includeData: options.includeData,
        includeInsights: options.includeInsights,
        includeRecommendations: options.includeRecommendations,
        tone: options.tone,
      };

      const response = await apiService.sendMessage(
        currentInput,
        conversationId || undefined,
        JSON.stringify(context)
      );

      // Update conversation ID if this is a new conversation
      if (response.conversation_id && !conversationId) {
        setConversationId(response.conversation_id);
      }

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: response.message,
        sender: 'ai',
        timestamp: new Date(response.timestamp),
      };

      setMessages(prev => [...prev, aiMessage]);
      
      addToast({
        type: 'success',
        title: 'Message sent',
        description: 'AI response received successfully',
      });

    } catch (error) {
      console.error('Chat error:', error);
      
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: "I'm sorry, I encountered an error processing your message. Please try again or check your connection.",
        sender: 'ai',
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, errorMessage]);
      
      addToast({
        type: 'error',
        title: 'Chat Error',
        description: 'Failed to send message. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  }, [input, isLoading, conversationId, options, addToast]);

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    console.log('File upload handler triggered!', event.target.files);
    const files = event.target.files;
    if (!files || files.length === 0) {
      console.log('No files selected');
      return;
    }

    setIsLoading(true);
    
    try {
      // Convert FileList to Array
      const fileArray = Array.from(files);
      console.log('Files selected:', fileArray.map(f => f.name));
      
      // Add user message showing file upload
      const uploadMessage: Message = {
        id: Date.now().toString(),
        content: `📎 Uploading ${fileArray.length} file(s): ${fileArray.map(f => f.name).join(', ')}`,
        sender: 'user',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, uploadMessage]);
      
      // Add AI message about processing
      const processingMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: '🔄 Processing your data and generating insights...',
        sender: 'ai',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, processingMessage]);
      
      // Actually upload the files
      const result = await apiService.uploadCSV(fileArray, 'auto');
      console.log('Upload result:', result);
      
      // Handle multiple file upload response
      let insights = [];
      let uploadSuccess = false;
      let totalRows = 0;
      
      if (result.success && result.file_results) {
        uploadSuccess = true;
        totalRows = result.total_rows_inserted || 0;
        
        // Extract insights from successful uploads
        result.file_results.forEach((fileResult: any) => {
          if (fileResult.success) {
            insights.push({
              id: `insight_${Date.now()}_${Math.random()}`,
              title: `📊 ${fileResult.filename} Uploaded`,
              description: `Successfully processed ${fileResult.rows_processed} rows as ${fileResult.detected_type} data.`,
              type: "data_upload",
              priority: "high",
              created_at: new Date().toISOString()
            });
          }
        });
      } else if (result.auto_insights) {
        // Fallback to single file upload response format
        insights = result.auto_insights || [];
        uploadSuccess = true;
        totalRows = result.rows || 0;
      }
      
      // Fetch fresh insights and dashboard data after upload
      const [freshInsights, dashboardData] = await Promise.all([
        apiService.getAIInsights(),
        apiService.getDashboardSummary()
      ]);
      
      // Combine auto-insights with fresh insights
      if (freshInsights && freshInsights.length > 0) {
        insights = [...insights, ...freshInsights];
      }
      
      // Generate comprehensive analysis message
      let analysisContent = '';
      
      if (uploadSuccess) {
        analysisContent = `✅ **Files Uploaded Successfully!**\n\n`;
        analysisContent += `📊 **Data Summary:**\n`;
        analysisContent += `- **Orders:** ${dashboardData.orders?.total_orders || 0} records\n`;
        analysisContent += `- **Revenue:** $${(dashboardData.orders?.total_revenue || 0).toLocaleString()}\n`;
        analysisContent += `- **Customers:** ${dashboardData.customers?.total_customers || 0} customers\n`;
        analysisContent += `- **Avg Order Value:** $${(dashboardData.orders?.avg_order_value || 0).toFixed(2)}\n\n`;
        
        if (insights && insights.length > 0) {
          analysisContent += `🎯 **Key Insights Generated:**\n\n`;
          insights.slice(0, 3).forEach((insight: any, index: number) => {
            analysisContent += `${index + 1}. **${insight.title}**\n`;
            analysisContent += `   ${insight.description}\n\n`;
          });
        }
        
        analysisContent += `\n📈 **Dashboard Created:** Visit the [Dashboard](/main) to explore visualizations.\n`;
        analysisContent += `📊 **Data Tables:** Check [Data Management](/data) to view and analyze your data.\n\n`;
        analysisContent += `💡 **What would you like to know about your data?**`;
      } else {
        analysisContent = `❌ **Upload Failed**\n\n`;
        analysisContent += `The file upload encountered an error. Please check:\n`;
        analysisContent += `- File format is CSV\n`;
        analysisContent += `- File contains valid data\n`;
        analysisContent += `- Backend server is running\n\n`;
        analysisContent += `Try uploading via [Data Management](/data) or contact support.`;
      }
      
      // Remove processing message and add final analysis
      setMessages(prev => {
        const filtered = prev.filter(m => m.content !== '🔄 Processing your data and generating insights...');
        return [...filtered, {
          id: (Date.now() + 2).toString(),
          content: analysisContent,
          sender: 'ai',
          timestamp: new Date(),
        }];
      });
      
      addToast({
        type: 'success',
        title: 'Analysis Complete!',
        description: `Generated ${insights?.length || 0} insights from your data.`,
      });

      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      
    } catch (error) {
      console.error('File upload failed:', error);
      
      const errorMessage: Message = {
        id: (Date.now() + 3).toString(),
        content: '❌ Failed to upload and process files. Please ensure:\n- Files are in CSV format\n- Files contain valid data\n- Backend server is running\n\nTry again or upload via [Data Management](/data).',
        sender: 'ai',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
      
      addToast({
        type: 'error',
        title: 'File Upload Failed',
        description: 'Failed to upload files. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const triggerFileUpload = () => {
    console.log('Paperclip button clicked!');
    console.log('File input ref:', fileInputRef.current);
    
    if (fileInputRef.current) {
      console.log('Triggering file input click');
      fileInputRef.current.click();
    } else {
      console.error('File input ref is null!');
    }
  };

  // Suggestion prompts
  const suggestions = [
    { icon: TrendingUp, text: 'Show me revenue trends for this quarter', color: 'text-blue-600' },
    { icon: Sparkles, text: 'What are my top performing products?', color: 'text-purple-600' },
    { icon: FileText, text: 'Analyze customer churn patterns', color: 'text-green-600' },
    { icon: Zap, text: 'Give me AI recommendations for growth', color: 'text-orange-600' },
  ];

  // Show loading state while loading conversation history
  if (isLoadingHistory) {
    return (
      <div className="flex flex-col h-full items-center justify-center">
        <LoadingSpinner size="lg" className="mb-4" />
        <p className="text-muted-foreground">Loading your conversation...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full relative bg-background overflow-hidden">
      {/* Empty state (when no messages) */}
      <AnimatePresence mode="wait">
        {messages.length === 0 ? (
          <motion.div
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1 flex flex-col items-center justify-center p-6"
          >
            {/* Welcome message */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="text-center mb-12 max-w-2xl"
            >
              <div className="w-16 h-16 bg-gradient-to-br from-primary/20 to-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Sparkles size={32} className="text-primary" />
              </div>
              <h1 className="text-3xl font-bold mb-2">Welcome to OLynk AI</h1>
              <p className="text-muted-foreground">
                Your intelligent business assistant. Ask me anything about your data, get insights, or explore analytics.
              </p>
            </motion.div>

            {/* Suggestion cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-w-3xl w-full mb-8">
              {suggestions.map((suggestion, index) => (
                <motion.button
                  key={index}
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.2 + index * 0.1 }}
                  onClick={() => setInput(suggestion.text)}
                  className="p-4 rounded-xl border border-border hover:border-primary/50 hover:bg-accent/50 transition-all text-left group"
                >
                  <div className="flex items-start gap-3">
                    <div className={`p-2 rounded-lg bg-background ${suggestion.color}`}>
                      <suggestion.icon size={20} />
                    </div>
                    <p className="text-sm flex-1 group-hover:text-foreground transition-colors">
                      {suggestion.text}
                    </p>
                  </div>
                </motion.button>
              ))}
            </div>

            {/* Centered input */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="w-full max-w-3xl"
            >
              <div className="relative">
                <Textarea
                  ref={textareaRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyPress}
                  placeholder="Ask me anything about your business..."
                  className="min-h-[60px] max-h-[200px] pr-24 resize-none rounded-xl"
                  rows={1}
                />
                <div className="absolute right-2 bottom-2 flex items-center gap-2">
                  {/* Options dropdown */}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <Settings2 size={16} />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56">
                      <DropdownMenuLabel>Chat Options</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuCheckboxItem
                        checked={options.includeData}
                        onCheckedChange={(checked) =>
                          setOptions({ ...options, includeData: checked })
                        }
                      >
                        Include Data Context
                      </DropdownMenuCheckboxItem>
                      <DropdownMenuCheckboxItem
                        checked={options.includeInsights}
                        onCheckedChange={(checked) =>
                          setOptions({ ...options, includeInsights: checked })
                        }
                      >
                        AI Insights
                      </DropdownMenuCheckboxItem>
                      <DropdownMenuCheckboxItem
                        checked={options.includeRecommendations}
                        onCheckedChange={(checked) =>
                          setOptions({ ...options, includeRecommendations: checked })
                        }
                      >
                        Recommendations
                      </DropdownMenuCheckboxItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuLabel>Tone</DropdownMenuLabel>
                      <DropdownMenuItem onClick={() => setOptions({ ...options, tone: 'professional' })}>
                        Professional {options.tone === 'professional' && '✓'}
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setOptions({ ...options, tone: 'casual' })}>
                        Casual {options.tone === 'casual' && '✓'}
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setOptions({ ...options, tone: 'technical' })}>
                        Technical {options.tone === 'technical' && '✓'}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>

                  {/* Data Source Dropdown */}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <Paperclip size={16} />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                      <DropdownMenuLabel>Data Sources</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={triggerFileUpload}>
                        <FileText size={16} className="mr-2" />
                        Upload Files
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => window.open('/integrations', '_blank')}>
                        <Settings2 size={16} className="mr-2" />
                        Connect Integration
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>

                  {/* Send button */}
                  <Button
                    size="icon"
                    className="h-8 w-8"
                    onClick={handleSend}
                    disabled={!input.trim() || isLoading}
                  >
                    <Send size={16} />
                  </Button>
                </div>
              </div>
              
              {/* Active options badges */}
              {(options.includeData || options.includeInsights || options.includeRecommendations) && (
                <div className="flex gap-2 mt-2 flex-wrap">
                  {options.includeData && (
                    <Badge variant="secondary" className="text-xs">
                      <Sparkles size={12} className="mr-1" />
                      With Data
                    </Badge>
                  )}
                  {options.includeInsights && (
                    <Badge variant="secondary" className="text-xs">
                      <Zap size={12} className="mr-1" />
                      AI Insights
                    </Badge>
                  )}
                  {options.includeRecommendations && (
                    <Badge variant="secondary" className="text-xs">
                      <TrendingUp size={12} className="mr-1" />
                      Recommendations
                    </Badge>
                  )}
                </div>
              )}
            </motion.div>
          </motion.div>
        ) : (
          /* Chat messages view */
          <motion.div
            key="messages"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1 flex flex-col overflow-hidden"
          >
            {/* Messages container */}
            <div className="flex-1 overflow-y-auto px-4 py-6 custom-scrollbar">
              <div className="max-w-3xl mx-auto space-y-6">
                {messages.map((message, index) => (
                  <motion.div
                    key={`${message.id}-${index}`}
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: index * 0.05 }}
                    className={`flex gap-4 ${
                      message.sender === 'user' ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    {message.sender === 'ai' && (
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <Sparkles size={16} className="text-primary" />
                      </div>
                    )}
                    <div
                      className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                        message.sender === 'user'
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-accent'
                      }`}
                    >
                      <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                      <p className="text-xs opacity-70 mt-1">
                        {message.timestamp.toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                    {message.sender === 'user' && (
                      <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                        <span className="text-sm font-medium">You</span>
                      </div>
                    )}
                  </motion.div>
                ))}
                
                {/* Loading indicator */}
                {isLoading && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex gap-4"
                  >
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                      <Sparkles size={16} className="text-primary animate-pulse" />
                    </div>
                    <div className="bg-accent rounded-2xl px-4 py-3">
                      <div className="flex items-center gap-2">
                        <LoadingSpinner size="sm" />
                        <span className="text-sm text-muted-foreground">AI is thinking...</span>
                      </div>
                    </div>
                  </motion.div>
                )}
                
                <div ref={messagesEndRef} />
              </div>
            </div>

            {/* Input area (bottom) */}
            <div className="border-t border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 shrink-0">
              <div className="max-w-3xl mx-auto px-4 py-4">
                <div className="relative">
                  <Textarea
                    ref={textareaRef}
                    value={input}
                    onChange={(e) => {
                      setInput(e.target.value);
                      // Auto-resize textarea
                      const textarea = e.target;
                      textarea.style.height = 'auto';
                      textarea.style.height = `${Math.min(textarea.scrollHeight, 200)}px`;
                    }}
                    onKeyDown={handleKeyPress}
                    placeholder="Ask a follow-up question..."
                    className="min-h-[60px] max-h-[200px] resize-none overflow-y-auto"
                    style={{ height: '60px', paddingRight: '180px', paddingBottom: '12px' }}
                    rows={1}
                  />
                  <div className="absolute right-3 bottom-3 flex items-center gap-1.5">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <Settings2 size={16} />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-56">
                        <DropdownMenuLabel>Chat Options</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuCheckboxItem
                          checked={options.includeData}
                          onCheckedChange={(checked) =>
                            setOptions({ ...options, includeData: checked })
                          }
                        >
                          Include Data Context
                        </DropdownMenuCheckboxItem>
                        <DropdownMenuCheckboxItem
                          checked={options.includeInsights}
                          onCheckedChange={(checked) =>
                            setOptions({ ...options, includeInsights: checked })
                          }
                        >
                          AI Insights
                        </DropdownMenuCheckboxItem>
                        <DropdownMenuCheckboxItem
                          checked={options.includeRecommendations}
                          onCheckedChange={(checked) =>
                            setOptions({ ...options, includeRecommendations: checked })
                          }
                        >
                          Recommendations
                        </DropdownMenuCheckboxItem>
                      </DropdownMenuContent>
                    </DropdownMenu>

                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        window.location.href = '/data';
                      }}
                      title="Upload CSV data"
                      type="button"
                    >
                      <Upload size={16} />
                    </Button>

                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        window.location.href = '/integrations';
                      }}
                      title="Connect integrations"
                      type="button"
                    >
                      <Plug size={16} />
                    </Button>

                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        console.log('Button click event fired!');
                        triggerFileUpload();
                      }}
                      title="Attach files"
                      type="button"
                    >
                      <Paperclip size={16} />
                    </Button>

                    <Button
                      size="icon"
                      className="h-8 w-8"
                      onClick={handleSend}
                      disabled={!input.trim() || isLoading}
                    >
                      <Send size={16} />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept=".csv,.txt,.pdf,.doc,.docx"
        onChange={handleFileUpload}
        style={{ position: 'absolute', left: '-9999px', opacity: 0 }}
      />
    </div>
  );
}

export default function ChatPage() {
  return (
    <Suspense fallback={
      <div className="flex flex-col h-full items-center justify-center">
        <LoadingSpinner size="lg" className="mb-4" />
        <p className="text-muted-foreground">Loading chat...</p>
      </div>
    }>
      <ChatContent />
    </Suspense>
  );
}
