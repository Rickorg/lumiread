'use client';

import { Home, Library, BookOpen, Sparkles, Plus, Mic } from 'lucide-react';
import { cn } from '@/lib/utils';

export type NavTab = 'home' | 'library' | 'books' | 'assistant';

interface BottomNavProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  onFabClick?: () => void;
  onVoiceModeClick?: () => void;
}

const leftItems: { id: NavTab; label: string; icon: React.ReactNode }[] = [
  { id: 'home', label: 'Home', icon: <Home className="w-5 h-5" /> },
  { id: 'library', label: 'Library', icon: <Library className="w-5 h-5" /> },
];

const rightItems: { id: NavTab; label: string; icon: React.ReactNode }[] = [
  { id: 'books', label: 'Books', icon: <BookOpen className="w-5 h-5" /> },
  { id: 'assistant', label: 'Assistant', icon: <Sparkles className="w-5 h-5" /> },
];

export function BottomNav({ activeTab, onTabChange, onFabClick, onVoiceModeClick }: BottomNavProps) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white dark:bg-zinc-900 border-t border-zinc-200 dark:border-zinc-800 md:hidden z-50">
      <div className="flex items-center justify-around h-16 relative">
        {/* Left items */}
        {leftItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onTabChange(item.id)}
            className={cn(
              'flex flex-col items-center justify-center gap-1 py-2 px-4 transition-colors',
              activeTab === item.id
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300'
            )}
          >
            {item.icon}
            <span className="text-[10px] font-medium">{item.label}</span>
          </button>
        ))}

        {/* Center FAB */}
        <button
          onClick={onFabClick}
          className="absolute left-1/2 -translate-x-1/2 -top-5 w-14 h-14 bg-emerald-500 rounded-full flex items-center justify-center shadow-lg shadow-emerald-500/30 hover:bg-emerald-600 transition-colors"
        >
          <Plus className="w-7 h-7 text-white" />
        </button>

        {/* Center spacer */}
        <div className="w-14" />

        {/* Right items */}
        {rightItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onTabChange(item.id)}
            className={cn(
              'flex flex-col items-center justify-center gap-1 py-2 px-4 transition-colors',
              activeTab === item.id
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300'
            )}
          >
            {item.icon}
            <span className="text-[10px] font-medium">{item.label}</span>
          </button>
        ))}

        {/* Voice Mode Button */}
        {onVoiceModeClick && (
          <button
            onClick={onVoiceModeClick}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors"
            aria-label="Voice Mode"
          >
            <Mic className="w-5 h-5 text-zinc-500" />
          </button>
        )}
      </div>
    </nav>
  );
}
