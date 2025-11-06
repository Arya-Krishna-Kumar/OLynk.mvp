'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, User, Copy, Check, Download, BarChart3, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

interface Message {
  id: string;
  content: string;
  sender: 'user' | 'ai';
  timestamp: Date;
  attachments?: Array<{
    name: string;
    type: string;
    size: number;
    url?: string;
  }>;
  richContent?: {
    type: 'chart' | 'table' | 'code' | 'image';
    data: any;
  };
}

interface MessageThreadProps {
  messages: Message[];
  isTyping?: boolean;
}

interface MessageGroup {
  sender: 'user' | 'ai';
  messages: Message[];
  timestamp: Date;
}

export default function MessageThread({ messages, isTyping }: MessageThreadProps) {
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const groupMessages = (messages: Message[]): MessageGroup[] => {
    if (messages.length === 0) return [];

    const groups: MessageGroup[] = [];
    let currentGroup: MessageGroup | null = null;

    messages.forEach((message) => {
      const timeDiff = currentGroup 
        ? message.timestamp.getTime() - currentGroup.timestamp.getTime()
        : Infinity;

      // Group messages if same sender and within 5 minutes
      if (currentGroup && 
          currentGroup.sender === message.sender && 
          timeDiff < 5 * 60 * 1000) {
        currentGroup.messages.push(message);
      } else {
        currentGroup = {
          sender: message.sender,
          messages: [message],
          timestamp: message.timestamp
        };
        groups.push(currentGroup);
      }
    });

    return groups;
  };

  const handleCopyMessage = async (messageId: string, content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedMessageId(messageId);
      setTimeout(() => setCopiedMessageId(null), 2000);
    } catch (error) {
      console.error('Failed to copy message:', error);
    }
  };

  const renderRichContent = (richContent: Message['richContent']) => {
    if (!richContent) return null;

    switch (richContent.type) {
      case 'chart':
        return (
          <Card className="mt-3">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-3">
                <BarChart3 className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium">Chart Visualization</span>
              </div>
              <div className="h-48 bg-muted/30 rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <TrendingUp className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">Chart would render here</p>
                </div>
              </div>
            </CardContent>
          </Card>
        );

      case 'table':
        return (
          <Card className="mt-3">
            <CardContent className="p-4">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left p-2 font-medium">Metric</th>
                      <th className="text-right p-2 font-medium">Value</th>
                      <th className="text-right p-2 font-medium">Change</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-border">
                      <td className="p-2">Revenue</td>
                      <td className="text-right p-2">$45.6K</td>
                      <td className="text-right p-2 text-success">+8.2%</td>
                    </tr>
                    <tr className="border-b border-border">
                      <td className="p-2">Orders</td>
                      <td className="text-right p-2">1,247</td>
                      <td className="text-right p-2 text-success">+12.5%</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        );

      case 'code':
        return (
          <Card className="mt-3">
            <CardContent className="p-4">
              <pre className="text-sm bg-muted/30 p-3 rounded-lg overflow-x-auto">
                <code>{richContent.data}</code>
              </pre>
            </CardContent>
          </Card>
        );

      case 'image':
        return (
          <Card className="mt-3">
            <CardContent className="p-4">
              <img 
                src={richContent.data.url} 
                alt="Generated visualization"
                className="max-w-full h-auto rounded-lg"
              />
            </CardContent>
          </Card>
        );

      default:
        return null;
    }
  };

  const renderAttachments = (attachments: Message['attachments']) => {
    if (!attachments || attachments.length === 0) return null;

    return (
      <div className="mt-3 space-y-2">
        {attachments.map((attachment, index) => (
          <div
            key={index}
            className="flex items-center gap-2 p-2 bg-muted/30 rounded-lg border border-border"
          >
            <div className="w-8 h-8 bg-primary/10 rounded flex items-center justify-center">
              <Download className="w-4 h-4 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium text-foreground truncate">
                {attachment.name}
              </div>
              <div className="text-xs text-muted-foreground">
                {(attachment.size / 1024).toFixed(1)} KB
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  if (messages.length === 0) {
    return (
      <div className="flex items-center justify-center h-full p-6">
        <motion.div 
          className="text-center max-w-md"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <motion.div 
            className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
          >
            <Bot className="w-8 h-8 text-primary" />
          </motion.div>
          <motion.div 
            className="text-2xl font-bold text-foreground mb-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
          >
            Welcome to OLynk AI
          </motion.div>
          <motion.div 
            className="text-muted-foreground"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
          >
            Start a conversation to get insights from your data. You can ask questions, upload files, or use voice input.
          </motion.div>
        </motion.div>
      </div>
    );
  }

  const messageGroups = groupMessages(messages);

  return (
    <div className="p-6 space-y-6">
      <AnimatePresence>
        {messageGroups.map((group, groupIndex) => (
          <motion.div 
            key={groupIndex} 
            className="space-y-2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {/* Group Header */}
            <div className={`flex items-center gap-3 ${group.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`flex items-center gap-2 ${group.sender === 'user' ? 'flex-row-reverse' : ''}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  group.sender === 'user' 
                    ? 'bg-primary text-primary-foreground' 
                    : 'bg-muted text-muted-foreground'
                }`}>
                  {group.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>
                <div className="text-xs text-muted-foreground">
                  {group.sender === 'user' ? 'You' : 'OLynk AI'} • {group.timestamp.toLocaleTimeString()}
                </div>
              </div>
            </div>

            {/* Messages in Group */}
            <div className={`space-y-2 ${group.sender === 'user' ? 'ml-12' : 'mr-12'}`}>
              <AnimatePresence>
                {group.messages.map((message, messageIndex) => (
                  <motion.div
                    key={message.id}
                    className={`group relative ${
                      group.sender === 'user' ? 'flex justify-end' : 'flex justify-start'
                    }`}
                    initial={{ opacity: 0, scale: 0.95, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ 
                      duration: 0.2, 
                      delay: messageIndex * 0.1,
                      type: "spring",
                      stiffness: 300
                    }}
                    whileHover={{ scale: 1.02 }}
                  >
                    <div
                      className={`max-w-[75%] p-4 rounded-lg relative ${
                        message.sender === 'user'
                          ? 'bg-primary/10 text-foreground'
                          : 'bg-card text-foreground border border-border'
                      }`}
                    >
                      {/* Message Content */}
                      <div className="text-sm whitespace-pre-wrap">{message.content}</div>
                      
                      {/* Rich Content */}
                      {renderRichContent(message.richContent)}
                      
                      {/* Attachments */}
                      {renderAttachments(message.attachments)}
                      
                      {/* Copy Button */}
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-2 right-2 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => handleCopyMessage(message.id, message.content)}
                      >
                        {copiedMessageId === message.id ? (
                          <Check className="w-3 h-3 text-success" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                      </Button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Typing Indicator */}
      <AnimatePresence>
        {isTyping && (
          <motion.div 
            className="flex items-center gap-3"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            <div className="w-8 h-8 rounded-full bg-muted text-muted-foreground flex items-center justify-center">
              <Bot className="w-4 h-4" />
            </div>
            <div className="bg-card border border-border rounded-lg p-4">
              <div className="flex items-center gap-2 text-muted-foreground">
                <span className="text-sm">OLynk AI is thinking</span>
                <div className="flex items-center gap-1">
                  <motion.div 
                    className="w-1 h-1 bg-muted-foreground rounded-full"
                    animate={{ y: [0, -4, 0] }}
                    transition={{ duration: 0.6, repeat: Infinity, delay: 0 }}
                  />
                  <motion.div 
                    className="w-1 h-1 bg-muted-foreground rounded-full"
                    animate={{ y: [0, -4, 0] }}
                    transition={{ duration: 0.6, repeat: Infinity, delay: 0.2 }}
                  />
                  <motion.div 
                    className="w-1 h-1 bg-muted-foreground rounded-full"
                    animate={{ y: [0, -4, 0] }}
                    transition={{ duration: 0.6, repeat: Infinity, delay: 0.4 }}
                  />
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div ref={messagesEndRef} />
    </div>
  );
}
