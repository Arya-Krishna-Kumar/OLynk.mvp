// Based on Section 3.2: Prompt Recommendations Below Input

'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Sparkles, TrendingUp, BarChart3, AlertTriangle, FileText } from 'lucide-react';

interface SmartSuggestionsProps {
  suggestions?: string[];
  onSuggestionClick: (suggestion: string) => void;
}

const DEFAULT_SUGGESTIONS = [
  "Show my top-selling products this week",
  "Forecast next month's revenue", 
  "Identify supply chain risks",
  "Analyze customer churn patterns",
  "Compare Q3 vs Q4 performance",
  "Generate executive summary",
  "Find data anomalies",
  "Create KPI dashboard"
];

export default function SmartSuggestions({ 
  suggestions = DEFAULT_SUGGESTIONS, 
  onSuggestionClick 
}: SmartSuggestionsProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const getSuggestionIcon = (suggestion: string) => {
    if (suggestion.includes('revenue') || suggestion.includes('forecast')) return TrendingUp;
    if (suggestion.includes('risk') || suggestion.includes('anomal')) return AlertTriangle;
    if (suggestion.includes('dashboard') || suggestion.includes('KPI')) return BarChart3;
    if (suggestion.includes('summary') || suggestion.includes('generate')) return Sparkles;
    return FileText;
  };

  return (
    <div className="px-6 pb-4">
      <div className="flex items-center gap-2 mb-3">
        <Sparkles size={16} className="text-primary" />
        <span className="text-sm font-medium text-muted-foreground">
          Quick Actions
        </span>
      </div>
      
      <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-2">
        {suggestions.map((suggestion, index) => {
          const Icon = getSuggestionIcon(suggestion);
          return (
            <motion.div
              key={index}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Button
                variant="outline"
                size="sm"
                className={`
                  whitespace-nowrap flex items-center gap-2 text-xs
                  bg-gradient-to-r from-primary/5 to-purple-500/5
                  border-primary/20 hover:border-primary/40
                  hover:bg-gradient-to-r hover:from-primary/10 hover:to-purple-500/10
                  transition-all duration-200
                  ${hoveredIndex === index ? 'shadow-md' : 'shadow-sm'}
                `}
                onClick={() => onSuggestionClick(suggestion)}
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
              >
                <Icon size={14} className="text-primary" />
                {suggestion}
              </Button>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
