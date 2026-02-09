'use client';

import { ChevronLeft, Trash2, FileText, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface DeletedFilesScreenProps {
  onBack: () => void;
}

// Simulated deleted files
const DELETED_FILES = [
  { id: '1', name: 'Notes on Marketing.pdf', deletedAt: '2 days ago', size: '2.4 MB' },
  { id: '2', name: 'Research Paper Draft.docx', deletedAt: '5 days ago', size: '1.1 MB' },
  { id: '3', name: 'Meeting Transcript.txt', deletedAt: '1 week ago', size: '45 KB' },
];

export function DeletedFilesScreen({ onBack }: DeletedFilesScreenProps) {
  return (
    <div className="flex-1 bg-zinc-50 dark:bg-zinc-950 overflow-y-auto">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800">
        <div className="flex items-center px-4 py-3">
          <button
            onClick={onBack}
            className="p-2 -ml-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <h1 className="text-lg font-semibold flex-1 text-center pr-10">Deleted Files</h1>
        </div>
      </header>

      <div className="px-4 py-6">
        {DELETED_FILES.length > 0 ? (
          <>
            {/* Info banner */}
            <div className="bg-amber-50 dark:bg-amber-900/20 rounded-xl p-4 mb-4">
              <p className="text-sm text-amber-700 dark:text-amber-400">
                Deleted files are kept for 30 days before being permanently removed.
              </p>
            </div>

            {/* Files list */}
            <div className="bg-white dark:bg-zinc-900 rounded-2xl overflow-hidden">
              {DELETED_FILES.map((file, index) => (
                <div
                  key={file.id}
                  className={`flex items-center gap-3 px-4 py-4 ${
                    index < DELETED_FILES.length - 1 ? 'border-b border-zinc-100 dark:border-zinc-800' : ''
                  }`}
                >
                  <div className="w-10 h-10 rounded-xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center">
                    <FileText className="w-5 h-5 text-zinc-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{file.name}</p>
                    <p className="text-xs text-zinc-500">
                      {file.deletedAt} · {file.size}
                    </p>
                  </div>
                  <button className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors">
                    <RotateCcw className="w-4 h-4 text-emerald-500" />
                  </button>
                </div>
              ))}
            </div>

            {/* Empty trash button */}
            <Button
              variant="outline"
              className="w-full mt-4 text-red-500 border-red-200 hover:bg-red-50 hover:text-red-600 dark:border-red-900 dark:hover:bg-red-900/20"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Empty Trash
            </Button>
          </>
        ) : (
          /* Empty State */
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-20 h-20 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center mb-4">
              <Trash2 className="w-10 h-10 text-zinc-300 dark:text-zinc-600" />
            </div>
            <h2 className="text-lg font-semibold mb-2">No Deleted Files</h2>
            <p className="text-sm text-zinc-500 max-w-xs">
              Files you delete will appear here for 30 days before being permanently removed.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
