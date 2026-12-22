import React from 'react';
import { LucideIcon } from 'lucide-react';

interface TopicResourceEmptyStateProps {
  icon: LucideIcon;
  title?: string;
  description: string;
  compact?: boolean;
}

export const TopicResourceEmptyState: React.FC<TopicResourceEmptyStateProps> = ({
  icon: Icon,
  title = 'No Result',
  description,
  compact = false,
}) => {
  return (
    <div
      className={`w-full rounded-2xl bg-white border border-slate-200/90 text-center flex flex-col items-center justify-center space-y-2.5 animate-in fade-in duration-150 ${
        compact ? 'p-6' : 'p-8 sm:p-10'
      }`}
    >
      <div className="w-12 h-12 rounded-2xl bg-slate-100 border border-slate-200 text-slate-400 flex items-center justify-center">
        <Icon className="w-5 h-5" />
      </div>
      <h4 className="text-sm font-bold text-slate-800">{title}</h4>
      <p className="text-xs text-slate-500 max-w-md leading-relaxed">{description}</p>
    </div>
  );
};
