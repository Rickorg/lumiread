'use client';

import { Play, Pause, X, Maximize2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import type { BookstoreBook } from '@/lib/bookstore-types';

interface MiniPlayerProps {
  book: BookstoreBook;
  isPlaying: boolean;
  progress: number;
  onPlayPause: () => void;
  onExpand: () => void;
  onClose: () => void;
}

export function MiniPlayer({ book, isPlaying, progress, onPlayPause, onExpand, onClose }: MiniPlayerProps) {
  return (
    <div className="fixed bottom-16 md:bottom-0 left-0 right-0 bg-white dark:bg-zinc-900 border-t border-zinc-200 dark:border-zinc-800 shadow-lg z-40">
      <Progress value={progress} className="h-1 rounded-none" />
      <div className="max-w-4xl mx-auto px-4 py-3 flex items-center gap-3">
        {/* Cover */}
        <button onClick={onExpand} className="flex-shrink-0">
          <img
            src={book.cover}
            alt={book.title}
            className="w-12 h-12 rounded-lg object-cover shadow"
          />
        </button>

        {/* Info */}
        <button onClick={onExpand} className="flex-1 min-w-0 text-left">
          <p className="font-medium text-sm truncate">{book.title}</p>
          <p className="text-xs text-zinc-500 truncate">{book.author}</p>
        </button>

        {/* Controls */}
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" onClick={onPlayPause}>
            {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
          </Button>
          <Button variant="ghost" size="icon" onClick={onExpand} className="hidden sm:flex">
            <Maximize2 className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
