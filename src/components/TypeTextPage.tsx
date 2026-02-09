'use client';

import { useState } from 'react';
import { ArrowLeft, PenLine, Save, Headphones, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import type { UploadedBook } from '@/lib/upload-types';
import { generateId, estimateReadTime } from '@/lib/upload-types';
import { saveUploadedBook } from '@/lib/upload-storage';
import { generateCoverGradient } from '@/lib/file-parser';

interface TypeTextPageProps {
  onBack: () => void;
  onSave: (book: UploadedBook) => void;
  onListenNow: (book: UploadedBook) => void;
}

export function TypeTextPage({ onBack, onSave, onListenNow }: TypeTextPageProps) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const wordCount = content.trim().split(/\s+/).filter(w => w.length > 0).length;
  const charCount = content.length;

  const canSave = title.trim().length > 0 && content.trim().length > 0;

  const createBook = (): UploadedBook => {
    const now = new Date();
    return {
      id: generateId(),
      title: title.trim() || 'Untitled',
      author: 'You',
      fileType: 'typed',
      fileName: `${title.trim() || 'untitled'}.txt`,
      fileSize: new Blob([content]).size,
      content: content.trim(),
      uploadedAt: now,
      readingProgress: 0,
      wordCount,
      estimatedReadTime: estimateReadTime(wordCount),
      isFavorite: false,
      source: 'typed',
      cover: generateCoverGradient(title || 'typed'),
    };
  };

  const handleSave = () => {
    if (!canSave) return;
    setIsSaving(true);

    const book = createBook();
    saveUploadedBook(book);

    setTimeout(() => {
      setIsSaving(false);
      onSave(book);
    }, 500);
  };

  const handleListenNow = () => {
    if (!canSave) return;

    const book = createBook();
    saveUploadedBook(book);
    onListenNow(book);
  };

  return (
    <div className="flex-1 flex flex-col bg-zinc-50 dark:bg-zinc-950 overflow-hidden">
      {/* Header */}
      <header className="flex items-center gap-3 px-4 py-3 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="flex items-center gap-3 flex-1">
          <div className="w-10 h-10 rounded-xl bg-violet-500 flex items-center justify-center">
            <PenLine className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-semibold">Type or Paste Text</h1>
            <p className="text-xs text-zinc-500">Create readable content</p>
          </div>
        </div>
      </header>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6">
        <div className="max-w-3xl mx-auto space-y-4">
          {/* Title Input */}
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
              Title
            </label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Give your text a title..."
              className="text-lg font-medium"
            />
          </div>

          {/* Content Textarea */}
          <div className="flex-1">
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
              Content
            </label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Type or paste your text here...

You can paste:
• Articles you want to read later
• Notes from meetings
• Book excerpts
• Anything you want Lumi to read aloud"
              className="w-full min-h-[400px] p-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-emerald-500 text-base leading-relaxed"
            />
          </div>

          {/* Stats */}
          <div className="flex items-center gap-4 text-sm text-zinc-500">
            <span>{wordCount} words</span>
            <span>{charCount} characters</span>
            {wordCount > 0 && (
              <span>~{estimateReadTime(wordCount)} min read</span>
            )}
          </div>

          {/* AI Enhancement Tip */}
          <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded-xl p-4 border border-emerald-200 dark:border-emerald-800">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center flex-shrink-0">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-sm font-medium text-emerald-800 dark:text-emerald-200">
                  Lumi can help!
                </p>
                <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1">
                  After saving, use the Assistant to get summaries, ask questions, or get key insights from your text.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4">
        <div className="max-w-3xl mx-auto flex gap-3">
          <Button
            onClick={handleSave}
            disabled={!canSave || isSaving}
            className={cn(
              'flex-1 bg-emerald-500 hover:bg-emerald-600',
              (!canSave || isSaving) && 'opacity-50 cursor-not-allowed'
            )}
          >
            <Save className="w-4 h-4 mr-2" />
            {isSaving ? 'Saving...' : 'Save to Library'}
          </Button>
          <Button
            onClick={handleListenNow}
            disabled={!canSave}
            variant="outline"
            className={cn(
              'flex-1',
              !canSave && 'opacity-50 cursor-not-allowed'
            )}
          >
            <Headphones className="w-4 h-4 mr-2" />
            Listen Now
          </Button>
        </div>
      </div>
    </div>
  );
}
