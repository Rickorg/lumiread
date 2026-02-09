'use client';

import { useState, useCallback, useRef } from 'react';
import { Upload, FileText, X, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { UploadedBook, UploadProgress } from '@/lib/upload-types';
import {
  generateId,
  formatFileSize,
  getFileType,
  getFileTypeLabel,
  extractTitle,
  estimateReadTime,
} from '@/lib/upload-types';
import { parseFile, generateCoverGradient } from '@/lib/file-parser';
import { saveUploadedBook } from '@/lib/upload-storage';

interface FileUploadProps {
  onUploadComplete: (book: UploadedBook) => void;
  onClose?: () => void;
}

const SUPPORTED_TYPES = ['pdf', 'epub', 'txt', 'docx', 'html'];
const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB

export function FileUpload({ onUploadComplete, onClose }: FileUploadProps) {
  const [isDragActive, setIsDragActive] = useState(false);
  const [uploads, setUploads] = useState<UploadProgress[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const processFile = async (file: File) => {
    const fileType = getFileType(file.name);

    // Validate file type
    if (!fileType || !SUPPORTED_TYPES.includes(fileType)) {
      setUploads(prev => [...prev, {
        fileName: file.name,
        progress: 0,
        status: 'error',
        error: 'Unsupported file type. Please upload PDF, EPUB, TXT, DOCX, or HTML files.',
      }]);
      return;
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      setUploads(prev => [...prev, {
        fileName: file.name,
        progress: 0,
        status: 'error',
        error: 'File too large. Maximum size is 50MB.',
      }]);
      return;
    }

    // Add to uploads list
    setUploads(prev => [...prev, {
      fileName: file.name,
      progress: 30,
      status: 'uploading',
    }]);

    try {
      // Update progress to processing
      setUploads(prev => prev.map(u =>
        u.fileName === file.name ? { ...u, progress: 60, status: 'processing' as const } : u
      ));

      // Parse the file
      const parsed = await parseFile(file, fileType);

      // Create the uploaded book object
      const book: UploadedBook = {
        id: generateId(),
        title: parsed.title || extractTitle(file.name),
        author: parsed.author || 'Unknown Author',
        fileType,
        fileName: file.name,
        fileSize: file.size,
        content: parsed.content,
        chapters: parsed.chapters?.map(ch => ({
          title: ch.title,
          content: ch.content,
          startPage: ch.startPage,
        })),
        uploadedAt: new Date(),
        readingProgress: 0,
        totalPages: parsed.totalPages,
        currentChapter: 0,
        wordCount: parsed.wordCount,
        estimatedReadTime: estimateReadTime(parsed.wordCount),
        isFavorite: false,
        cover: generateCoverGradient(file.name),
        source: 'upload',
      };

      // Save to storage
      saveUploadedBook(book);

      // Update progress to complete
      setUploads(prev => prev.map(u =>
        u.fileName === file.name ? { ...u, progress: 100, status: 'complete' as const } : u
      ));

      // Notify parent
      onUploadComplete(book);

      // Remove from list after delay
      setTimeout(() => {
        setUploads(prev => prev.filter(u => u.fileName !== file.name));
      }, 2000);

    } catch (error) {
      setUploads(prev => prev.map(u =>
        u.fileName === file.name ? {
          ...u,
          status: 'error' as const,
          error: error instanceof Error ? error.message : 'Failed to process file'
        } : u
      ));
    }
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    const files = Array.from(e.dataTransfer.files);
    for (const file of files) {
      processFile(file);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      for (const file of Array.from(files)) {
        processFile(file);
      }
    }
    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeUpload = (fileName: string) => {
    setUploads(prev => prev.filter(u => u.fileName !== fileName));
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Drop Zone */}
      <div
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        className={cn(
          'relative border-2 border-dashed rounded-2xl p-12 transition-all duration-300 cursor-pointer',
          isDragActive
            ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/20'
            : 'border-zinc-300 dark:border-zinc-700 hover:border-emerald-400 hover:bg-zinc-50 dark:hover:bg-zinc-900'
        )}
        onClick={() => fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".pdf,.epub,.txt,.docx,.html,.htm"
          className="hidden"
          onChange={handleFileSelect}
        />

        <div className="flex flex-col items-center text-center">
          <div className={cn(
            'w-20 h-20 rounded-2xl flex items-center justify-center mb-6 transition-all',
            isDragActive
              ? 'bg-emerald-500 text-white scale-110'
              : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-400'
          )}>
            <Upload className="w-10 h-10" />
          </div>

          <h3 className="text-xl font-semibold mb-2">
            {isDragActive ? 'Drop your files here' : 'Upload your books'}
          </h3>

          <p className="text-zinc-500 dark:text-zinc-400 mb-4">
            Drag and drop files here, or click to browse
          </p>

          <div className="flex flex-wrap gap-2 justify-center">
            {['PDF', 'EPUB', 'TXT', 'DOCX', 'HTML'].map(type => (
              <span
                key={type}
                className="px-3 py-1 bg-zinc-100 dark:bg-zinc-800 rounded-full text-xs font-medium text-zinc-600 dark:text-zinc-400"
              >
                {type}
              </span>
            ))}
          </div>

          <p className="text-xs text-zinc-400 mt-4">
            Maximum file size: 50MB
          </p>
        </div>
      </div>

      {/* Upload Progress List */}
      {uploads.length > 0 && (
        <div className="mt-6 space-y-3">
          {uploads.map((upload) => (
            <div
              key={upload.fileName}
              className="bg-white dark:bg-zinc-900 rounded-xl p-4 border border-zinc-200 dark:border-zinc-800"
            >
              <div className="flex items-center gap-3">
                <div className={cn(
                  'w-10 h-10 rounded-lg flex items-center justify-center',
                  upload.status === 'error'
                    ? 'bg-red-100 dark:bg-red-900/30 text-red-500'
                    : upload.status === 'complete'
                    ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-500'
                    : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500'
                )}>
                  {upload.status === 'error' ? (
                    <AlertCircle className="w-5 h-5" />
                  ) : upload.status === 'complete' ? (
                    <CheckCircle className="w-5 h-5" />
                  ) : (
                    <FileText className="w-5 h-5" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate text-sm">{upload.fileName}</p>
                  {upload.error ? (
                    <p className="text-xs text-red-500">{upload.error}</p>
                  ) : (
                    <p className="text-xs text-zinc-500">
                      {upload.status === 'uploading' && 'Uploading...'}
                      {upload.status === 'processing' && 'Processing...'}
                      {upload.status === 'complete' && 'Complete!'}
                    </p>
                  )}
                </div>

                {upload.status !== 'complete' && upload.status !== 'error' && (
                  <Loader2 className="w-5 h-5 text-emerald-500 animate-spin" />
                )}

                {upload.status === 'error' && (
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeUpload(upload.fileName);
                    }}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                )}
              </div>

              {upload.status !== 'error' && upload.status !== 'complete' && (
                <div className="mt-3 h-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 transition-all duration-300"
                    style={{ width: `${upload.progress}%` }}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
