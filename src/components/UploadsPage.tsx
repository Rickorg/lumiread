'use client';

import { useState, useEffect } from 'react';
import { FileUpload } from './FileUpload';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
  Upload, FileText, Trash2, Heart, BookOpen, MoreVertical,
  Search, Filter, Grid, List, Clock, Headphones, Play, X, Plus
} from 'lucide-react';
import type { UploadedBook } from '@/lib/upload-types';
import { formatFileSize, getFileTypeIcon, getFileTypeLabel } from '@/lib/upload-types';
import { getUploadedBooks, deleteUploadedBook, toggleFavorite } from '@/lib/upload-storage';

interface UploadsPageProps {
  onSelectBook: (book: UploadedBook) => void;
}

type SortOption = 'recent' | 'title' | 'size';
type ViewMode = 'grid' | 'list';

export function UploadsPage({ onSelectBook }: UploadsPageProps) {
  const [books, setBooks] = useState<UploadedBook[]>([]);
  const [showUploader, setShowUploader] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('recent');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [selectedBookMenu, setSelectedBookMenu] = useState<string | null>(null);

  useEffect(() => {
    loadBooks();
  }, []);

  const loadBooks = () => {
    const uploadedBooks = getUploadedBooks();
    setBooks(uploadedBooks);
  };

  const handleUploadComplete = (book: UploadedBook) => {
    loadBooks();
    setShowUploader(false);
  };

  const handleDelete = (id: string) => {
    deleteUploadedBook(id);
    loadBooks();
    setSelectedBookMenu(null);
  };

  const handleToggleFavorite = (id: string) => {
    toggleFavorite(id);
    loadBooks();
  };

  const filteredBooks = books
    .filter(book =>
      book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.fileName.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) => {
      switch (sortBy) {
        case 'title':
          return a.title.localeCompare(b.title);
        case 'size':
          return b.fileSize - a.fileSize;
        case 'recent':
        default:
          return new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime();
      }
    });

  const formatDate = (date: Date) => {
    const d = new Date(date);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  // Upload overlay
  if (showUploader) {
    return (
      <div className="flex-1 flex flex-col bg-zinc-50 dark:bg-zinc-950 p-6">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold">Upload Books</h2>
            <p className="text-zinc-500">Add your own books to read with LumiRead</p>
          </div>
          <Button
            variant="outline"
            onClick={() => setShowUploader(false)}
          >
            <X className="w-4 h-4 mr-2" />
            Cancel
          </Button>
        </div>
        <FileUpload onUploadComplete={handleUploadComplete} />
      </div>
    );
  }

  // Empty state
  if (books.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
        <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center mb-6 shadow-xl shadow-emerald-500/20">
          <Upload className="w-12 h-12 text-white" />
        </div>
        <h2 className="text-2xl font-bold mb-2">Your Uploads</h2>
        <p className="text-zinc-500 max-w-md mb-8">
          Upload your own PDFs, EPUBs, or text files to read with LumiRead's AI-powered features including text-to-speech and smart summaries.
        </p>
        <Button
          size="lg"
          onClick={() => setShowUploader(true)}
          className="bg-emerald-500 hover:bg-emerald-600 text-white px-8"
        >
          <Plus className="w-5 h-5 mr-2" />
          Upload Your First Book
        </Button>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-zinc-50 dark:bg-zinc-950 overflow-hidden">
      {/* Header */}
      <div className="p-6 border-b border-zinc-200 dark:border-zinc-800">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold">Your Uploads</h2>
            <p className="text-zinc-500">{books.length} book{books.length !== 1 ? 's' : ''} in your collection</p>
          </div>
          <Button
            onClick={() => setShowUploader(true)}
            className="bg-emerald-500 hover:bg-emerald-600 text-white"
          >
            <Plus className="w-4 h-4 mr-2" />
            Upload
          </Button>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-wrap gap-3">
          {/* Search */}
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
            <input
              type="text"
              placeholder="Search uploads..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* Sort */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="px-4 py-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="recent">Recently Added</option>
            <option value="title">Title A-Z</option>
            <option value="size">File Size</option>
          </select>

          {/* View Toggle */}
          <div className="flex border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden">
            <button
              onClick={() => setViewMode('grid')}
              className={cn(
                'p-2 transition-colors',
                viewMode === 'grid'
                  ? 'bg-emerald-500 text-white'
                  : 'bg-white dark:bg-zinc-900 text-zinc-500 hover:bg-zinc-50 dark:hover:bg-zinc-800'
              )}
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={cn(
                'p-2 transition-colors',
                viewMode === 'list'
                  ? 'bg-emerald-500 text-white'
                  : 'bg-white dark:bg-zinc-900 text-zinc-500 hover:bg-zinc-50 dark:hover:bg-zinc-800'
              )}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Books List/Grid */}
      <div className="flex-1 overflow-y-auto p-6">
        {filteredBooks.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-zinc-500">No books match your search</p>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {filteredBooks.map(book => (
              <div
                key={book.id}
                className="group relative"
              >
                {/* Book Card */}
                <div
                  onClick={() => onSelectBook(book)}
                  className="cursor-pointer"
                >
                  {/* Cover */}
                  <div
                    className="aspect-[2/3] rounded-xl mb-3 flex items-center justify-center p-4 relative overflow-hidden group-hover:scale-[1.02] transition-transform shadow-lg"
                    style={{ background: book.cover || 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}
                  >
                    <div className="text-center text-white">
                      <FileText className="w-10 h-10 mx-auto mb-2 opacity-80" />
                      <p className="text-xs font-medium opacity-90 line-clamp-2">{book.title}</p>
                    </div>

                    {/* Progress indicator */}
                    {book.readingProgress > 0 && (
                      <div className="absolute bottom-0 left-0 right-0 h-1 bg-black/20">
                        <div
                          className="h-full bg-white"
                          style={{ width: `${book.readingProgress}%` }}
                        />
                      </div>
                    )}

                    {/* Favorite badge */}
                    {book.isFavorite && (
                      <div className="absolute top-2 right-2 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center">
                        <Heart className="w-3 h-3 text-white fill-white" />
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <h3 className="font-medium text-sm truncate">{book.title}</h3>
                  <p className="text-xs text-zinc-500 truncate">{book.author}</p>
                  <p className="text-xs text-zinc-400 mt-1">
                    {getFileTypeLabel(book.fileType)} • {formatFileSize(book.fileSize)}
                  </p>
                </div>

                {/* Actions */}
                <div className="absolute top-2 left-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedBookMenu(selectedBookMenu === book.id ? null : book.id);
                    }}
                    className="w-8 h-8 bg-black/40 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-black/60 transition-colors"
                  >
                    <MoreVertical className="w-4 h-4" />
                  </button>

                  {/* Dropdown Menu */}
                  {selectedBookMenu === book.id && (
                    <div className="absolute top-10 left-0 bg-white dark:bg-zinc-900 rounded-xl shadow-xl border border-zinc-200 dark:border-zinc-800 py-2 min-w-[150px] z-10">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleFavorite(book.id);
                          setSelectedBookMenu(null);
                        }}
                        className="w-full px-4 py-2 text-left text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center gap-2"
                      >
                        <Heart className={cn('w-4 h-4', book.isFavorite && 'fill-red-500 text-red-500')} />
                        {book.isFavorite ? 'Unfavorite' : 'Favorite'}
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(book.id);
                        }}
                        className="w-full px-4 py-2 text-left text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-2"
                      >
                        <Trash2 className="w-4 h-4" />
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredBooks.map(book => (
              <div
                key={book.id}
                onClick={() => onSelectBook(book)}
                className="bg-white dark:bg-zinc-900 rounded-xl p-4 border border-zinc-200 dark:border-zinc-800 hover:border-emerald-500/50 transition-colors cursor-pointer flex items-center gap-4"
              >
                {/* Cover */}
                <div
                  className="w-16 h-24 rounded-lg flex items-center justify-center shrink-0"
                  style={{ background: book.cover || 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}
                >
                  <FileText className="w-6 h-6 text-white opacity-80" />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-semibold truncate">{book.title}</h3>
                      <p className="text-sm text-zinc-500">{book.author}</p>
                    </div>
                    {book.isFavorite && (
                      <Heart className="w-4 h-4 text-red-500 fill-red-500 shrink-0" />
                    )}
                  </div>

                  <div className="flex items-center gap-4 mt-2 text-xs text-zinc-400">
                    <span>{getFileTypeLabel(book.fileType)}</span>
                    <span>{formatFileSize(book.fileSize)}</span>
                    <span>Added {formatDate(book.uploadedAt)}</span>
                  </div>

                  {/* Progress Bar */}
                  {book.readingProgress > 0 && (
                    <div className="mt-3">
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-zinc-500">Reading progress</span>
                        <span className="text-emerald-500 font-medium">{Math.round(book.readingProgress)}%</span>
                      </div>
                      <div className="h-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-emerald-500 rounded-full"
                          style={{ width: `${book.readingProgress}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2">
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggleFavorite(book.id);
                    }}
                    className="h-9 w-9"
                  >
                    <Heart className={cn('w-4 h-4', book.isFavorite && 'fill-red-500 text-red-500')} />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(book.id);
                    }}
                    className="h-9 w-9 text-red-500 hover:text-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Click outside to close menu */}
      {selectedBookMenu && (
        <div
          className="fixed inset-0 z-0"
          onClick={() => setSelectedBookMenu(null)}
        />
      )}
    </div>
  );
}
