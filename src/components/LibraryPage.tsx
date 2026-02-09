'use client';

import { useState, useEffect, useRef } from 'react';
import {
  Search, MoreHorizontal, FolderPlus, CheckSquare, List, LayoutGrid,
  Clock, SortAsc, Download, ExternalLink, Share2, Trash2, Plus,
  FileText, BookOpen, Headphones, MoreVertical, X, Upload, Heart,
  Play, ChevronRight, User, Folder, FolderOpen, ArrowLeft
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import type { UploadedBook } from '@/lib/upload-types';
import { getUploadedBooks, deleteUploadedBook } from '@/lib/upload-storage';
import { formatFileSize } from '@/lib/upload-types';
import { useAuth } from '@/lib/firebase-auth';
import { FolderModal } from './FolderModal';
import {
  getFolders,
  deleteFolder,
  addBookToFolder,
  removeBookFromFolder,
  type Folder as FolderType
} from '@/lib/folder-storage';

interface LibraryPageProps {
  onSelectBook: (book: UploadedBook) => void;
  onOpenUpload: () => void;
  onOpenType: () => void;
  onOpenScan: () => void;
  onOpenSettings?: () => void;
}

type LibraryTab = 'all' | 'books';
type ViewMode = 'list' | 'grid';
type SortOption = 'recent' | 'played' | 'alpha';

export function LibraryPage({ onSelectBook, onOpenUpload, onOpenType, onOpenScan, onOpenSettings }: LibraryPageProps) {
  const [activeTab, setActiveTab] = useState<LibraryTab>('all');
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [sortBy, setSortBy] = useState<SortOption>('recent');
  const [searchQuery, setSearchQuery] = useState('');
  const [showGlobalMenu, setShowGlobalMenu] = useState(false);
  const [showFileMenu, setShowFileMenu] = useState<string | null>(null);
  const [books, setBooks] = useState<UploadedBook[]>([]);
  const [showSearch, setShowSearch] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [folders, setFolders] = useState<FolderType[]>([]);
  const [currentFolder, setCurrentFolder] = useState<FolderType | null>(null);
  const [showFolderModal, setShowFolderModal] = useState(false);
  const [showMoveToFolder, setShowMoveToFolder] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const { user } = useAuth();

  // Get user initial for avatar
  const getUserInitial = () => {
    if (user?.displayName) return user.displayName.charAt(0).toUpperCase();
    if (user?.email) return user.email.charAt(0).toUpperCase();
    return null;
  };

  // Load books and folders from storage
  useEffect(() => {
    loadBooks();
    loadFolders();
  }, []);

  const loadBooks = () => {
    setIsLoading(true);
    const uploadedBooks = getUploadedBooks();
    setBooks(uploadedBooks);
    setIsLoading(false);
  };

  const loadFolders = () => {
    setFolders(getFolders());
  };

  // Handle folder creation
  const handleFolderCreated = (folder: FolderType) => {
    loadFolders();
  };

  // Handle folder deletion
  const handleDeleteFolder = (folderId: string) => {
    deleteFolder(folderId);
    if (currentFolder?.id === folderId) {
      setCurrentFolder(null);
    }
    loadFolders();
  };

  // Handle adding book to folder
  const handleAddToFolder = (bookId: string, folderId: string) => {
    addBookToFolder(folderId, bookId);
    loadFolders();
    setShowMoveToFolder(null);
    setShowFileMenu(null);
  };

  // Handle removing book from folder
  const handleRemoveFromFolder = (bookId: string, folderId: string) => {
    removeBookFromFolder(folderId, bookId);
    loadFolders();
  };

  // Filter and sort books
  const filteredBooks = books
    .filter(book => {
      // Folder filter
      if (currentFolder) {
        return currentFolder.bookIds.includes(book.id);
      }
      return true;
    })
    .filter(book => {
      // Tab filter
      if (activeTab === 'books') {
        return book.fileType === 'epub' || book.fileType === 'pdf';
      }
      return true; // 'all' shows everything
    })
    .filter(book => {
      // Search filter
      if (!searchQuery) return true;
      const q = searchQuery.toLowerCase();
      return book.title.toLowerCase().includes(q) || book.author.toLowerCase().includes(q);
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'recent':
          return new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime();
        case 'played':
          if (!a.lastReadAt && !b.lastReadAt) return 0;
          if (!a.lastReadAt) return 1;
          if (!b.lastReadAt) return -1;
          return new Date(b.lastReadAt).getTime() - new Date(a.lastReadAt).getTime();
        case 'alpha':
          return a.title.localeCompare(b.title);
        default:
          return 0;
      }
    });

  const handleDelete = (id: string) => {
    deleteUploadedBook(id);
    loadBooks();
    setShowFileMenu(null);
  };

  const formatDate = (date: Date) => {
    const d = new Date(date);
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays}d ago`;

    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const getFileTypeLabel = (type: string) => {
    switch (type) {
      case 'pdf': return 'pdf';
      case 'epub': return 'book';
      case 'txt': return 'txt';
      case 'typed': return 'text';
      case 'docx': return 'doc';
      case 'html': return 'web';
      default: return type;
    }
  };

  const getProgressLabel = (book: UploadedBook) => {
    if (book.readingProgress === 0) return 'Preview';
    if (book.readingProgress === 100) return 'Done';
    return `${Math.round(book.readingProgress)}%`;
  };

  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = () => {
      if (showGlobalMenu || showFileMenu) {
        setShowGlobalMenu(false);
        setShowFileMenu(null);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [showGlobalMenu, showFileMenu]);

  // Loading state
  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-zinc-50 dark:bg-zinc-950">
        <div className="animate-pulse text-zinc-400">Loading library...</div>
      </div>
    );
  }

  // Empty state - ONLY when truly empty
  if (books.length === 0) {
    return (
      <div className="flex-1 flex flex-col bg-zinc-50 dark:bg-zinc-950">
        {/* Header - Same as populated state */}
        <header className="px-4 py-3 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
          <div className="flex items-center justify-between mb-3">
            <h1 className="text-xl font-bold">Library</h1>
          </div>
          <div className="flex gap-6">
            <button className="pb-2 text-sm font-medium text-zinc-900 dark:text-zinc-100 border-b-2 border-zinc-900 dark:border-zinc-100">
              All Files
            </button>
            <button className="pb-2 text-sm font-medium text-zinc-500 border-b-2 border-transparent">
              Books
            </button>
          </div>
        </header>

        {/* Empty State Content */}
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
          <div className="w-20 h-20 rounded-2xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center mb-6">
            <BookOpen className="w-10 h-10 text-zinc-400" />
          </div>
          <h2 className="text-xl font-semibold mb-2">Your Library is Empty</h2>
          <p className="text-zinc-500 max-w-sm mb-8">
            Import books, scan documents, or type text to start building your library.
          </p>

          {/* Import Options */}
          <div className="flex flex-col gap-3 w-full max-w-xs">
            <Button onClick={onOpenUpload} className="w-full bg-emerald-500 hover:bg-emerald-600 gap-2">
              <Upload className="w-4 h-4" />
              Upload File
            </Button>
            <Button onClick={onOpenType} variant="outline" className="w-full gap-2">
              <FileText className="w-4 h-4" />
              Type or Paste Text
            </Button>
            <Button onClick={onOpenScan} variant="outline" className="w-full gap-2">
              <Headphones className="w-4 h-4" />
              Scan Document
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Main Library View - FILE LIST
  return (
    <div className="flex-1 flex flex-col bg-zinc-50 dark:bg-zinc-950 overflow-hidden">
      {/* Header */}
      <header className="px-4 py-3 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
        <div className="flex items-center justify-between mb-3">
          {showSearch ? (
            <div className="flex-1 flex items-center gap-2">
              <Search className="w-4 h-4 text-zinc-400" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search library..."
                className="flex-1 border-0 bg-transparent focus-visible:ring-0 px-0"
                autoFocus
              />
              <Button variant="ghost" size="icon" onClick={() => { setShowSearch(false); setSearchQuery(''); }}>
                <X className="w-4 h-4" />
              </Button>
            </div>
          ) : (
            <>
              <h1 className="text-xl font-bold">Library</h1>
              <div className="flex items-center gap-1">
                <Button variant="ghost" size="icon" onClick={() => setShowSearch(true)}>
                  <Search className="w-5 h-5" />
                </Button>
                <div className="relative">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={(e) => { e.stopPropagation(); setShowGlobalMenu(!showGlobalMenu); }}
                  >
                    <MoreHorizontal className="w-5 h-5" />
                  </Button>
                  {/* Global Menu */}
                  {showGlobalMenu && (
                    <div
                      ref={menuRef}
                      className="absolute right-0 top-10 w-52 bg-white dark:bg-zinc-900 rounded-xl shadow-xl border border-zinc-200 dark:border-zinc-800 py-2 z-50"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        onClick={() => { setShowFolderModal(true); setShowGlobalMenu(false); }}
                        className="w-full px-4 py-2.5 text-left text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center gap-3"
                      >
                        <FolderPlus className="w-4 h-4 text-zinc-500" />
                        Create Folder
                      </button>
                      <button className="w-full px-4 py-2.5 text-left text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center gap-3">
                        <CheckSquare className="w-4 h-4 text-zinc-500" />
                        Select Multiple
                      </button>

                      <div className="h-px bg-zinc-200 dark:bg-zinc-700 my-2" />

                      <div className="px-4 py-1.5 text-xs font-medium text-zinc-400 uppercase">View</div>
                      <button
                        onClick={() => { setViewMode('list'); setShowGlobalMenu(false); }}
                        className={cn(
                          'w-full px-4 py-2 text-left text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center justify-between',
                          viewMode === 'list' && 'text-emerald-600'
                        )}
                      >
                        <span className="flex items-center gap-3">
                          <List className="w-4 h-4" />
                          List
                        </span>
                        {viewMode === 'list' && <span className="text-emerald-600">✓</span>}
                      </button>
                      <button
                        onClick={() => { setViewMode('grid'); setShowGlobalMenu(false); }}
                        className={cn(
                          'w-full px-4 py-2 text-left text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center justify-between',
                          viewMode === 'grid' && 'text-emerald-600'
                        )}
                      >
                        <span className="flex items-center gap-3">
                          <LayoutGrid className="w-4 h-4" />
                          Grid
                        </span>
                        {viewMode === 'grid' && <span className="text-emerald-600">✓</span>}
                      </button>

                      <div className="h-px bg-zinc-200 dark:bg-zinc-700 my-2" />

                      <div className="px-4 py-1.5 text-xs font-medium text-zinc-400 uppercase">Sort</div>
                      <button
                        onClick={() => { setSortBy('recent'); setShowGlobalMenu(false); }}
                        className={cn(
                          'w-full px-4 py-2 text-left text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center justify-between',
                          sortBy === 'recent' && 'text-emerald-600'
                        )}
                      >
                        <span className="flex items-center gap-3">
                          <Clock className="w-4 h-4" />
                          Recently Added
                        </span>
                        {sortBy === 'recent' && <span className="text-emerald-600">✓</span>}
                      </button>
                      <button
                        onClick={() => { setSortBy('played'); setShowGlobalMenu(false); }}
                        className={cn(
                          'w-full px-4 py-2 text-left text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center justify-between',
                          sortBy === 'played' && 'text-emerald-600'
                        )}
                      >
                        <span className="flex items-center gap-3">
                          <Headphones className="w-4 h-4" />
                          Recently Played
                        </span>
                        {sortBy === 'played' && <span className="text-emerald-600">✓</span>}
                      </button>
                      <button
                        onClick={() => { setSortBy('alpha'); setShowGlobalMenu(false); }}
                        className={cn(
                          'w-full px-4 py-2 text-left text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center justify-between',
                          sortBy === 'alpha' && 'text-emerald-600'
                        )}
                      >
                        <span className="flex items-center gap-3">
                          <SortAsc className="w-4 h-4" />
                          Alphabetical
                        </span>
                        {sortBy === 'alpha' && <span className="text-emerald-600">✓</span>}
                      </button>
                    </div>
                  )}
                </div>
                {/* Profile/Settings button (mobile) */}
                <button
                  onClick={onOpenSettings}
                  className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center font-semibold text-sm transition-colors md:hidden",
                    user
                      ? "bg-emerald-500 text-white hover:bg-emerald-600"
                      : "bg-zinc-200 dark:bg-zinc-700 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-300 dark:hover:bg-zinc-600"
                  )}
                  aria-label="Open Settings"
                >
                  {getUserInitial() || <User className="w-4 h-4" />}
                </button>
              </div>
            </>
          )}
        </div>

        {/* Tabs */}
        <div className="flex gap-6">
          <button
            onClick={() => setActiveTab('all')}
            className={cn(
              'pb-2 text-sm font-medium transition-colors border-b-2',
              activeTab === 'all'
                ? 'text-zinc-900 dark:text-zinc-100 border-zinc-900 dark:border-zinc-100'
                : 'text-zinc-500 border-transparent hover:text-zinc-700'
            )}
          >
            All Files
          </button>
          <button
            onClick={() => setActiveTab('books')}
            className={cn(
              'pb-2 text-sm font-medium transition-colors border-b-2',
              activeTab === 'books'
                ? 'text-zinc-900 dark:text-zinc-100 border-zinc-900 dark:border-zinc-100'
                : 'text-zinc-500 border-transparent hover:text-zinc-700'
            )}
          >
            Books
          </button>
        </div>
      </header>

      {/* File List */}
      <div className="flex-1 overflow-y-auto">
        {/* Current Folder Header */}
        {currentFolder && (
          <div className="flex items-center gap-3 px-4 py-3 bg-zinc-100 dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800">
            <button
              onClick={() => setCurrentFolder(null)}
              className="p-1.5 hover:bg-zinc-200 dark:hover:bg-zinc-800 rounded-full transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: currentFolder.color }}
            >
              <FolderOpen className="w-4 h-4 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="font-medium text-sm">{currentFolder.name}</h3>
              <p className="text-xs text-zinc-500">{currentFolder.bookIds.length} items</p>
            </div>
            <button
              onClick={() => handleDeleteFolder(currentFolder.id)}
              className="p-1.5 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-full transition-colors text-red-500"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Folders Grid (only when not inside a folder) */}
        {!currentFolder && folders.length > 0 && !searchQuery && (
          <div className="p-4 border-b border-zinc-200 dark:border-zinc-800">
            <h3 className="text-xs font-medium text-zinc-500 uppercase mb-3">Folders</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {folders.map((folder) => (
                <button
                  key={folder.id}
                  onClick={() => setCurrentFolder(folder)}
                  className="flex items-center gap-3 p-3 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors text-left"
                >
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: folder.color }}
                  >
                    <Folder className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{folder.name}</p>
                    <p className="text-xs text-zinc-500">{folder.bookIds.length} items</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {filteredBooks.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-center">
            <p className="text-zinc-500 mb-2">
              {currentFolder ? 'This folder is empty' : 'No items match your search'}
            </p>
            {searchQuery && (
              <Button variant="ghost" size="sm" onClick={() => setSearchQuery('')}>
                Clear search
              </Button>
            )}
            {currentFolder && !searchQuery && (
              <Button variant="ghost" size="sm" onClick={() => setCurrentFolder(null)}>
                Back to Library
              </Button>
            )}
          </div>
        ) : viewMode === 'list' ? (
          // LIST VIEW
          <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {filteredBooks.map((book) => (
              <div
                key={book.id}
                className="flex items-center gap-3 px-4 py-3 hover:bg-zinc-50 dark:hover:bg-zinc-900/50 transition-colors cursor-pointer"
                onClick={() => onSelectBook(book)}
              >
                {/* Cover Thumbnail */}
                <div
                  className="w-12 h-16 rounded-md flex items-center justify-center overflow-hidden flex-shrink-0 shadow-sm"
                  style={{ background: book.cover || 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}
                >
                  <FileText className="w-5 h-5 text-white/80" />
                </div>

                {/* Title and Metadata */}
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-sm truncate">{book.title}</h3>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    <span className={cn(
                      book.readingProgress > 0 && book.readingProgress < 100 && 'text-emerald-600 font-medium'
                    )}>
                      {getProgressLabel(book)}
                    </span>
                    <span className="mx-1.5">·</span>
                    <span>{formatDate(book.uploadedAt)}</span>
                    <span className="mx-1.5">·</span>
                    <span>{getFileTypeLabel(book.fileType)}</span>
                  </p>
                </div>

                {/* Favorite indicator */}
                {book.isFavorite && (
                  <Heart className="w-4 h-4 text-red-500 fill-red-500 flex-shrink-0" />
                )}

                {/* Three-dot menu */}
                <div className="relative flex-shrink-0">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowFileMenu(showFileMenu === book.id ? null : book.id);
                    }}
                    className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors"
                  >
                    <MoreVertical className="w-4 h-4 text-zinc-400" />
                  </button>

                  {/* File Action Menu */}
                  {showFileMenu === book.id && (
                    <div
                      className="absolute right-0 top-10 w-48 bg-white dark:bg-zinc-900 rounded-xl shadow-xl border border-zinc-200 dark:border-zinc-800 py-2 z-50"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        onClick={() => { onSelectBook(book); setShowFileMenu(null); }}
                        className="w-full px-4 py-2.5 text-left text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center gap-3"
                      >
                        <Play className="w-4 h-4 text-zinc-500" />
                        {book.readingProgress > 0 ? 'Continue' : 'Open'}
                      </button>
                      <button className="w-full px-4 py-2.5 text-left text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center gap-3">
                        <Download className="w-4 h-4 text-zinc-500" />
                        Download Audio
                      </button>
                      <button className="w-full px-4 py-2.5 text-left text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center gap-3">
                        <ExternalLink className="w-4 h-4 text-zinc-500" />
                        Open in Book Store
                      </button>
                      <button className="w-full px-4 py-2.5 text-left text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center gap-3">
                        <Share2 className="w-4 h-4 text-zinc-500" />
                        Share
                      </button>
                      <div className="h-px bg-zinc-200 dark:bg-zinc-700 my-2" />
                      <button
                        onClick={() => handleDelete(book.id)}
                        className="w-full px-4 py-2.5 text-left text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-3"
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
          // GRID VIEW
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-4 p-4">
            {filteredBooks.map((book) => (
              <div key={book.id} className="relative group">
                <button
                  onClick={() => onSelectBook(book)}
                  className="w-full text-left"
                >
                  <div
                    className="aspect-[2/3] rounded-lg flex items-center justify-center overflow-hidden mb-2 shadow-md group-hover:shadow-lg transition-shadow relative"
                    style={{ background: book.cover || 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}
                  >
                    <FileText className="w-8 h-8 text-white/80" />

                    {/* Progress bar */}
                    {book.readingProgress > 0 && (
                      <div className="absolute bottom-0 left-0 right-0 h-1 bg-black/20">
                        <div
                          className="h-full bg-emerald-500"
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
                  <h3 className="font-medium text-xs truncate">{book.title}</h3>
                  <p className="text-[10px] text-zinc-500 truncate">
                    {getProgressLabel(book)} · {getFileTypeLabel(book.fileType)}
                  </p>
                </button>

                {/* Grid item menu button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowFileMenu(showFileMenu === book.id ? null : book.id);
                  }}
                  className="absolute top-2 left-2 p-1.5 bg-black/40 backdrop-blur-sm rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <MoreVertical className="w-3 h-3 text-white" />
                </button>

                {/* Grid item action menu */}
                {showFileMenu === book.id && (
                  <div
                    className="absolute left-0 top-8 w-40 bg-white dark:bg-zinc-900 rounded-xl shadow-xl border border-zinc-200 dark:border-zinc-800 py-2 z-50"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      onClick={() => { onSelectBook(book); setShowFileMenu(null); }}
                      className="w-full px-3 py-2 text-left text-xs hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center gap-2"
                    >
                      <Play className="w-3 h-3" />
                      {book.readingProgress > 0 ? 'Continue' : 'Open'}
                    </button>
                    <button className="w-full px-3 py-2 text-left text-xs hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center gap-2">
                      <Download className="w-3 h-3" />
                      Download Audio
                    </button>
                    <button className="w-full px-3 py-2 text-left text-xs hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center gap-2">
                      <Share2 className="w-3 h-3" />
                      Share
                    </button>
                    <div className="h-px bg-zinc-200 dark:bg-zinc-700 my-1" />
                    <button
                      onClick={() => handleDelete(book.id)}
                      className="w-full px-3 py-2 text-left text-xs text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-2"
                    >
                      <Trash2 className="w-3 h-3" />
                      Delete
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* FAB for adding new items */}
      <button
        onClick={onOpenUpload}
        className="fixed bottom-20 right-4 md:bottom-6 md:right-6 w-14 h-14 bg-emerald-500 rounded-full shadow-lg shadow-emerald-500/30 flex items-center justify-center text-white hover:bg-emerald-600 transition-colors z-40"
      >
        <Plus className="w-6 h-6" />
      </button>

      {/* Folder Modal */}
      <FolderModal
        isOpen={showFolderModal}
        onClose={() => setShowFolderModal(false)}
        onSave={handleFolderCreated}
      />
    </div>
  );
}
