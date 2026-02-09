'use client';

import { Home, Library, BookOpen, Sparkles, Settings, Mic } from 'lucide-react';
import { cn } from '@/lib/utils';

export type SidebarTab = 'home' | 'library' | 'books' | 'assistant' | 'settings';

interface SidebarProps {
  activeTab: SidebarTab;
  onTabChange: (tab: SidebarTab) => void;
  onVoiceModeClick?: () => void;
}

const navItems: { id: SidebarTab; label: string; icon: React.ReactNode }[] = [
  { id: 'home', label: 'Home', icon: <Home className="w-5 h-5" /> },
  { id: 'library', label: 'Library', icon: <Library className="w-5 h-5" /> },
  { id: 'books', label: 'Books', icon: <BookOpen className="w-5 h-5" /> },
  { id: 'assistant', label: 'Assistant', icon: <Sparkles className="w-5 h-5" /> },
  { id: 'settings', label: 'Settings', icon: <Settings className="w-5 h-5" /> },
];

export function Sidebar({ activeTab, onTabChange, onVoiceModeClick }: SidebarProps) {
  return (
    <div className="hidden md:flex flex-col w-56 bg-white dark:bg-zinc-950 border-r border-zinc-200 dark:border-zinc-800">
      {/* Logo */}
      <div className="p-5 border-b border-zinc-100 dark:border-zinc-800">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-lg">LumiRead</h1>
              <p className="text-xs text-zinc-400">AI-Powered Reading</p>
            </div>
          </div>
          {/* Voice Mode Button */}
          {onVoiceModeClick && (
            <button
              onClick={onVoiceModeClick}
              className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors"
              aria-label="Voice Mode"
            >
              <Mic className="w-5 h-5 text-zinc-500" />
            </button>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-1">
        {navItems.map(item => (
          <button
            key={item.id}
            onClick={() => onTabChange(item.id)}
            className={cn(
              'w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all',
              activeTab === item.id
                ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/20'
                : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900'
            )}
          >
            {item.icon}
            {item.label}
          </button>
        ))}
      </nav>

      {/* Upgrade Card */}
      <div className="p-4 border-t border-zinc-100 dark:border-zinc-800">
        <div className="bg-zinc-50 dark:bg-zinc-900 rounded-xl p-4">
          <p className="text-sm font-semibold mb-1">Upgrade to Pro</p>
          <p className="text-xs text-zinc-500 mb-3">Unlock unlimited AI features</p>
          <button className="w-full py-2.5 bg-emerald-500 text-white text-sm font-medium rounded-lg hover:bg-emerald-600 transition-colors">
            Upgrade
          </button>
        </div>
      </div>
    </div>
  );
}
