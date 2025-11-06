'use client';

import { useState, useRef, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Plus, Mic, ArrowUp, Paperclip, X, FileText, Image, FileSpreadsheet } from 'lucide-react';
import FileUpload from './FileUpload';
import TypingIndicator from './TypingIndicator';

interface ChatInputProps {
  onSend: (message: string, attachments?: File[]) => void;
  isTyping?: boolean;
  onTypingStart?: () => void;
  onTypingStop?: () => void;
  placeholder?: string;
}

interface Attachment {
  id: string;
  file: File;
  preview?: string;
}

export default function ChatInput({ onSend, isTyping, onTypingStart, onTypingStop, placeholder = "Ask anything or describe what you need..." }: ChatInputProps) {
  const [input, setInput] = useState('');
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [showFileUpload, setShowFileUpload] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const handleSend = useCallback(() => {
    if (!input.trim() && attachments.length === 0) return;
    
    const files = attachments.map(att => att.file);
    onSend(input, files.length > 0 ? files : undefined);
    setInput('');
    setAttachments([]);
    
    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = '56px';
    }
  }, [input, attachments, onSend]);

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    
    // Auto-resize textarea
    const textarea = e.target;
    textarea.style.height = '56px';
    textarea.style.height = Math.min(textarea.scrollHeight, 200) + 'px';
    
    // Typing indicators
    if (e.target.value.trim() && onTypingStart) {
      onTypingStart();
    } else if (!e.target.value.trim() && onTypingStop) {
      onTypingStop();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileSelect = (files: File[]) => {
    const newAttachments: Attachment[] = files.map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      file,
      preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined
    }));
    
    setAttachments(prev => [...prev, ...newAttachments]);
    setShowFileUpload(false);
  };

  const removeAttachment = (id: string) => {
    setAttachments(prev => {
      const attachment = prev.find(att => att.id === id);
      if (attachment?.preview) {
        URL.revokeObjectURL(attachment.preview);
      }
      return prev.filter(att => att.id !== id);
    });
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        chunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(chunksRef.current, { type: 'audio/wav' });
        // In real implementation, would send audio to speech-to-text API
        console.log('Audio recorded:', audioBlob);
        setIsRecording(false);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (error) {
      console.error('Error accessing microphone:', error);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
    }
  };

  const getFileIcon = (file: File) => {
    if (file.type.startsWith('image/')) return <Image className="w-4 h-4" />;
    if (file.type.includes('spreadsheet') || file.type.includes('csv')) return <FileSpreadsheet className="w-4 h-4" />;
    return <FileText className="w-4 h-4" />;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="bg-card">
      {/* Attachments */}
      {attachments.length > 0 && (
        <div className="px-6 py-3 border-b border-border">
          <div className="flex flex-wrap gap-2">
            {attachments.map((attachment) => (
              <div
                key={attachment.id}
                className="flex items-center gap-2 p-2 bg-muted rounded-lg border border-border"
              >
                {attachment.preview ? (
                  <img
                    src={attachment.preview}
                    alt="Preview"
                    className="w-8 h-8 object-cover rounded"
                  />
                ) : (
                  <div className="w-8 h-8 bg-primary/10 rounded flex items-center justify-center">
                    {getFileIcon(attachment.file)}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-foreground truncate">
                    {attachment.file.name}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {formatFileSize(attachment.file.size)}
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6"
                  onClick={() => removeAttachment(attachment.id)}
                >
                  <X className="w-3 h-3" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Typing Indicator */}
      {isTyping && (
        <div className="px-6 py-2">
          <TypingIndicator />
        </div>
      )}
      
      {/* Input Field */}
      <div className="px-6 pb-6 flex items-end gap-3">
        {/* File Upload Button */}
        <Button 
          variant="ghost" 
          size="icon" 
          className="rounded-full"
          onClick={() => setShowFileUpload(true)}
        >
          <Paperclip size={20} />
        </Button>
        
        {/* Textarea */}
        <div className="flex-1">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className="w-full min-h-[56px] max-h-[200px] resize-none bg-background border border-border rounded-lg px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            style={{ height: '56px' }}
          />
        </div>
        
        {/* Voice Recording Button */}
        <Button
          variant="ghost"
          size="icon"
          className={`rounded-full ${isRecording ? 'bg-error/10 text-error' : ''}`}
          onMouseDown={startRecording}
          onMouseUp={stopRecording}
          onMouseLeave={stopRecording}
        >
          <Mic size={20} />
        </Button>
        
        {/* Send Button */}
        <Button 
          size="icon" 
          disabled={!input.trim() && attachments.length === 0}
          onClick={handleSend}
          className="rounded-full bg-primary hover:bg-primary/90"
        >
          <ArrowUp size={20} />
        </Button>
      </div>

      {/* File Upload Modal */}
      {showFileUpload && (
        <FileUpload
          onFileSelect={handleFileSelect}
          onClose={() => setShowFileUpload(false)}
        />
      )}
    </div>
  );
}
