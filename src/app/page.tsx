'use client';

import { useState } from 'react';
import { Sidebar, type SidebarTab } from '@/components/Sidebar';
import { BottomNav, type NavTab } from '@/components/BottomNav';
import { HomePage } from '@/components/HomePage';
import { Bookstore } from '@/components/Bookstore';
import { BookDetailPage } from '@/components/BookDetailPage';
import { Reader } from '@/components/Reader';
import { UploadsPage } from '@/components/UploadsPage';
import { UploadedBookReader } from '@/components/UploadedBookReader';
import { TypeTextPage } from '@/components/TypeTextPage';
import { FreeBooksPage } from '@/components/FreeBooksPage';
import { WishlistPage } from '@/components/WishlistPage';
import { LibraryPage } from '@/components/LibraryPage';
import { VoiceMode, type VoiceCommand } from '@/components/VoiceMode';
import { SettingsPage } from '@/components/SettingsPage';
import { CameraScanPage } from '@/components/CameraScanPage';
import type { BookstoreBook } from '@/lib/bookstore-types';
import type { UploadedBook } from '@/lib/upload-types';
import { saveUploadedBook } from '@/lib/upload-storage';
import { Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';

type AppTab = SidebarTab;

export default function Home() {
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [selectedBook, setSelectedBook] = useState<BookstoreBook | null>(null);
  const [selectedUploadedBook, setSelectedUploadedBook] = useState<UploadedBook | null>(null);
  const [showReader, setShowReader] = useState(false);
  const [showUploadedReader, setShowUploadedReader] = useState(false);
  const [showUploadOverlay, setShowUploadOverlay] = useState(false);
  const [showTypeOverlay, setShowTypeOverlay] = useState(false);
  const [showScanOverlay, setShowScanOverlay] = useState(false);
  const [showFreeBooks, setShowFreeBooks] = useState(false);
  const [showWishlist, setShowWishlist] = useState(false);
  const [showVoiceMode, setShowVoiceMode] = useState(false);
  const [readerMode, setReaderMode] = useState<'read' | 'listen'>('read');
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

  // Book selection handlers
  const handleSelectBook = (book: BookstoreBook) => {
    setSelectedBook(book);
    setShowFreeBooks(false);
    setShowWishlist(false);
  };

  const handleSelectUploadedBook = (book: UploadedBook) => {
    setSelectedUploadedBook(book);
    setShowUploadedReader(true);
  };

  // Reader handlers
  const handleStartReading = () => {
    if (!selectedBook) return;
    setReaderMode('read');
    setShowReader(true);
  };

  const handleStartListening = () => {
    if (!selectedBook) return;
    setReaderMode('listen');
    setShowReader(true);
    setIsPlaying(true);
  };

  const handleCloseReader = () => {
    setShowReader(false);
  };

  const handleCloseUploadedReader = () => {
    setShowUploadedReader(false);
    setSelectedUploadedBook(null);
  };

  // Navigation handlers
  const handleNavigate = (tab: string) => {
    setActiveTab(tab as AppTab);
    setSelectedBook(null);
    setShowFreeBooks(false);
    setShowWishlist(false);
  };

  // Feed action handlers from HomePage
  const handleOpenUpload = () => {
    setShowUploadOverlay(true);
  };

  const handleOpenScan = () => {
    setShowScanOverlay(true);
  };

  // Camera scan handler
  const handleScannedText = (text: string, title: string) => {
    // Create an uploaded book from scanned text
    const scannedBook: UploadedBook = {
      id: `scan_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
      title,
      author: 'Scanned Document',
      content: text,
      fileType: 'typed',
      fileName: `${title}.txt`,
      fileSize: text.length,
      uploadedAt: new Date(),
      readingProgress: 0,
      isFavorite: false,
      chapters: [{ title: 'Scanned Content', content: text, startPage: 1 }],
    };

    saveUploadedBook(scannedBook);
    setShowScanOverlay(false);
    setSelectedUploadedBook(scannedBook);
    setShowUploadedReader(true);
  };

  const handleOpenType = () => {
    setShowTypeOverlay(true);
  };

  const handleOpenAssistant = () => {
    setActiveTab('assistant');
  };

  // FAB click handler - opens upload
  const handleFabClick = () => {
    setShowUploadOverlay(true);
  };

  // Type text handlers
  const handleTypeSave = (book: UploadedBook) => {
    setShowTypeOverlay(false);
    setActiveTab('library');
  };

  const handleTypeListenNow = (book: UploadedBook) => {
    setShowTypeOverlay(false);
    setSelectedUploadedBook(book);
    setShowUploadedReader(true);
  };

  // Free Books and Wishlist handlers
  const handleOpenFreeBooks = () => {
    setShowFreeBooks(true);
  };

  const handleOpenWishlist = () => {
    setShowWishlist(true);
  };

  const handleCloseFreeBooks = () => {
    setShowFreeBooks(false);
  };

  const handleCloseWishlist = () => {
    setShowWishlist(false);
  };

  // Voice Mode command handler
  const handleVoiceCommand = (command: VoiceCommand) => {
    switch (command.type) {
      case 'navigate':
        switch (command.action) {
          case 'home':
            setActiveTab('home');
            break;
          case 'library':
            setActiveTab('library');
            break;
          case 'books':
            setActiveTab('books');
            break;
          case 'reader':
            if (selectedBook) setShowReader(true);
            break;
          case 'last-book':
            // Would open most recently read book
            setActiveTab('library');
            break;
        }
        break;
      case 'search':
        setActiveTab('books');
        // Would trigger search with command.params?.query
        break;
      case 'playback':
        switch (command.action) {
          case 'play':
            setIsPlaying(true);
            break;
          case 'pause':
            setIsPlaying(false);
            break;
          case 'speed-up':
          case 'slow-down':
            // Would adjust speed in reader
            break;
        }
        break;
      case 'reader':
        if (command.action === 'toc') {
          // Would open TOC in reader
        }
        break;
      case 'settings':
        // Would open appropriate settings
        break;
    }
  };

  // Close upload overlay and go to library
  const handleUploadDone = () => {
    setShowUploadOverlay(false);
    setActiveTab('library');
  };

  // Render page content based on active tab
  const renderTabContent = () => {
    // If showing upload overlay - use UploadsPage with a back button
    if (showUploadOverlay) {
      return (
        <div className="flex-1 flex flex-col bg-zinc-50 dark:bg-zinc-950">
          <header className="px-4 py-3 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={handleUploadDone}>
              Done
            </Button>
            <h1 className="text-lg font-semibold">Upload Files</h1>
          </header>
          <div className="flex-1 overflow-y-auto">
            <UploadsPage
              onSelectBook={(book) => {
                handleSelectUploadedBook(book);
                setShowUploadOverlay(false);
              }}
            />
          </div>
        </div>
      );
    }

    // If showing type overlay
    if (showTypeOverlay) {
      return (
        <TypeTextPage
          onBack={() => setShowTypeOverlay(false)}
          onSave={handleTypeSave}
          onListenNow={handleTypeListenNow}
        />
      );
    }

    // If showing scan overlay
    if (showScanOverlay) {
      return (
        <CameraScanPage
          onBack={() => setShowScanOverlay(false)}
          onTextExtracted={handleScannedText}
        />
      );
    }

    // If showing Free Books page
    if (showFreeBooks) {
      return (
        <FreeBooksPage
          onSelectBook={handleSelectBook}
          onBack={handleCloseFreeBooks}
        />
      );
    }

    // If showing Wishlist page
    if (showWishlist) {
      return (
        <WishlistPage
          onSelectBook={handleSelectBook}
          onBack={handleCloseWishlist}
          onExploreBooks={() => {
            setShowWishlist(false);
            setActiveTab('books');
          }}
        />
      );
    }

    // If a book is selected from bookstore, show detail page
    if (selectedBook && !showReader) {
      return (
        <BookDetailPage
          book={selectedBook}
          onBack={() => setSelectedBook(null)}
          onStartReading={handleStartReading}
          onStartListening={handleStartListening}
        />
      );
    }

    switch (activeTab) {
      case 'home':
        return (
          <HomePage
            onSelectBook={handleSelectBook}
            onNavigate={handleNavigate}
            onOpenUpload={handleOpenUpload}
            onOpenScan={handleOpenScan}
            onOpenType={handleOpenType}
            onOpenAssistant={handleOpenAssistant}
            onOpenSettings={() => setActiveTab('settings')}
          />
        );
      case 'library':
        return (
          <LibraryPage
            onSelectBook={handleSelectUploadedBook}
            onOpenUpload={handleOpenUpload}
            onOpenType={handleOpenType}
            onOpenScan={handleOpenScan}
            onOpenSettings={() => setActiveTab('settings')}
          />
        );
      case 'books':
        return (
          <Bookstore
            onSelectBook={handleSelectBook}
            onOpenFreeBooks={handleOpenFreeBooks}
            onOpenWishlist={handleOpenWishlist}
            onOpenSettings={() => setActiveTab('settings')}
          />
        );
      case 'assistant':
        return (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-zinc-50 dark:bg-zinc-950">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center mb-6 shadow-xl shadow-emerald-500/20">
              <Sparkles className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-2xl font-bold mb-2">Lumi AI Assistant</h2>
            <p className="text-zinc-500 max-w-md mb-6">
              Your intelligent reading companion. Ask questions about your books, get summaries, explanations, and insights.
            </p>
            <Button className="bg-emerald-500 hover:bg-emerald-600 px-8">
              Start Conversation
            </Button>
          </div>
        );
      case 'settings':
        return <SettingsPage />;
      default:
        return null;
    }
  };

  return (
    <main className="h-screen flex bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100">
      {/* Sidebar (Desktop) */}
      <Sidebar
        activeTab={activeTab}
        onTabChange={(tab) => {
          setActiveTab(tab);
          setSelectedBook(null);
          setShowUploadOverlay(false);
          setShowTypeOverlay(false);
          setShowScanOverlay(false);
          setShowFreeBooks(false);
          setShowWishlist(false);
        }}
        onVoiceModeClick={() => setShowVoiceMode(true)}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col pb-16 md:pb-0 overflow-hidden">
        {renderTabContent()}
      </div>

      {/* Bottom Nav (Mobile) */}
      <BottomNav
        activeTab={activeTab as NavTab}
        onTabChange={(tab) => {
          setActiveTab(tab as AppTab);
          setSelectedBook(null);
          setShowUploadOverlay(false);
          setShowTypeOverlay(false);
          setShowFreeBooks(false);
          setShowWishlist(false);
        }}
        onFabClick={handleFabClick}
        onVoiceModeClick={() => setShowVoiceMode(true)}
      />

      {/* Reader Overlay for Bookstore Books */}
      {showReader && selectedBook && (
        <Reader
          book={selectedBook}
          mode={readerMode}
          onBack={handleCloseReader}
          isPlaying={isPlaying}
          onPlayPause={() => setIsPlaying(!isPlaying)}
          progress={progress}
          onProgressChange={setProgress}
        />
      )}

      {/* Reader Overlay for Uploaded Books */}
      {showUploadedReader && selectedUploadedBook && (
        <UploadedBookReader
          book={selectedUploadedBook}
          onBack={handleCloseUploadedReader}
        />
      )}

      {/* Voice Mode Overlay */}
      <VoiceMode
        isOpen={showVoiceMode}
        onClose={() => setShowVoiceMode(false)}
        onCommand={handleVoiceCommand}
      />
    </main>
  );
}
