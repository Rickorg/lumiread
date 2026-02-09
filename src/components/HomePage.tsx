'use client';

import { useState, useEffect, useRef } from 'react';
import {
  FileText, Cloud, Camera, Type, Link, Sparkles, MoreHorizontal,
  Play, ChevronRight, ChevronLeft, BookOpen, Headphones, Upload,
  ScanLine, MessageSquare, Lightbulb, BookMarked, PenLine, User
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { BookstoreBook } from '@/lib/bookstore-types';
import { BOOKSTORE_BOOKS } from '@/lib/bookstore-data';
import { useAuth } from '@/lib/firebase-auth';

interface HomePageProps {
  onSelectBook: (book: BookstoreBook) => void;
  onNavigate: (tab: string) => void;
  onOpenUpload: () => void;
  onOpenScan: () => void;
  onOpenType: () => void;
  onOpenAssistant: () => void;
  onOpenSettings?: () => void;
}

// Guide slides for the feature carousel
const guideSlides = [
  {
    id: 'upload',
    title: 'Upload a book and listen',
    description: 'Import PDFs, EPUBs, or text files and let Lumi read them aloud.',
    icon: Upload,
    color: 'from-emerald-500 to-teal-600',
    cta: 'Upload now',
    action: 'upload'
  },
  {
    id: 'scan',
    title: 'Scan a page and turn it into audio',
    description: 'Use your camera to scan any printed text and listen to it instantly.',
    icon: ScanLine,
    color: 'from-blue-500 to-indigo-600',
    cta: 'Try scanning',
    action: 'scan'
  },
  {
    id: 'type',
    title: 'Type or paste text to read',
    description: 'Enter any text manually and have Lumi read it back to you.',
    icon: PenLine,
    color: 'from-violet-500 to-purple-600',
    cta: 'Start typing',
    action: 'type'
  },
  {
    id: 'assistant',
    title: 'Ask Lumi questions while reading',
    description: 'Get explanations, summaries, and insights from your AI reading companion.',
    icon: MessageSquare,
    color: 'from-amber-500 to-orange-600',
    cta: 'Chat with Lumi',
    action: 'assistant'
  },
  {
    id: 'summaries',
    title: 'Get summaries of books',
    description: 'Quickly understand key ideas with AI-generated book summaries.',
    icon: Lightbulb,
    color: 'from-rose-500 to-pink-600',
    cta: 'Explore',
    action: 'books'
  },
  {
    id: 'notes',
    title: 'Save thoughts and ideas',
    description: 'Highlight passages and add notes as you read to remember what matters.',
    icon: BookMarked,
    color: 'from-cyan-500 to-blue-600',
    cta: 'Learn more',
    action: 'library'
  },
];

// Feed/Input actions - NO Podcasts
const feedActions = [
  { id: 'files', label: 'Files', icon: FileText, color: 'bg-emerald-500', action: 'upload' },
  { id: 'gdrive', label: 'GDrive', icon: Cloud, color: 'bg-amber-500', action: 'gdrive' },
  { id: 'scan', label: 'Scan', icon: Camera, color: 'bg-blue-500', action: 'scan' },
  { id: 'type', label: 'Type', icon: Type, color: 'bg-violet-500', action: 'type' },
  { id: 'link', label: 'Link', icon: Link, color: 'bg-rose-500', action: 'link' },
  { id: 'assistant', label: 'Assistant', icon: Sparkles, color: 'bg-indigo-500', action: 'assistant' },
  { id: 'more', label: 'More', icon: MoreHorizontal, color: 'bg-zinc-400', action: 'more' },
];

// Top Books categories
const topBooksCategories = [
  'Find me a Book',
  'Free Books',
  'Business & Careers',
  'Fiction',
  'Romance',
  'Sci-Fi',
  'Religion',
  'Adapted to Movies',
  'Trending'
];

export function HomePage({
  onSelectBook,
  onNavigate,
  onOpenUpload,
  onOpenScan,
  onOpenType,
  onOpenAssistant,
  onOpenSettings
}: HomePageProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [activeCategory, setActiveCategory] = useState('Find me a Book');
  const carouselRef = useRef<HTMLDivElement>(null);

  const { user } = useAuth();

  // Get user initial for avatar
  const getUserInitial = () => {
    if (user?.displayName) {
      return user.displayName.charAt(0).toUpperCase();
    }
    if (user?.email) {
      return user.email.charAt(0).toUpperCase();
    }
    return 'U';
  };

  // Auto-rotate guide slides
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide(prev => (prev + 1) % guideSlides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  // Get continue listening books (simulating recently played)
  const continueListening = BOOKSTORE_BOOKS.filter(book => book.format !== 'ebook').slice(0, 5);

  // Get top books based on category
  const getTopBooks = () => {
    switch (activeCategory) {
      case 'Find me a Book':
        return BOOKSTORE_BOOKS.filter(book => book.isFeatured).slice(0, 8);
      case 'Free Books':
        return BOOKSTORE_BOOKS.filter(book => book.priceType === 'free').slice(0, 8);
      case 'Business & Careers':
        return BOOKSTORE_BOOKS.filter(book => book.genre.includes('business') || book.genre.includes('self-help')).slice(0, 8);
      case 'Fiction':
        return BOOKSTORE_BOOKS.filter(book => book.genre.includes('fiction')).slice(0, 8);
      case 'Romance':
        return BOOKSTORE_BOOKS.filter(book => book.genre.includes('romance')).slice(0, 8);
      case 'Sci-Fi':
        return BOOKSTORE_BOOKS.filter(book => book.genre.includes('sci-fi') || book.genre.includes('fantasy')).slice(0, 8);
      case 'Religion':
        return BOOKSTORE_BOOKS.filter(book => book.genre.includes('philosophy')).slice(0, 8);
      case 'Adapted to Movies':
        return BOOKSTORE_BOOKS.filter(book => book.isBestseller).slice(0, 8);
      case 'Trending':
        return BOOKSTORE_BOOKS.filter(book => book.isTrending).slice(0, 8);
      default:
        return BOOKSTORE_BOOKS.slice(0, 8);
    }
  };

  const topBooks = getTopBooks();

  const handleFeedAction = (action: string) => {
    switch (action) {
      case 'upload':
        onOpenUpload();
        break;
      case 'scan':
        onOpenScan();
        break;
      case 'type':
        onOpenType();
        break;
      case 'assistant':
        onOpenAssistant();
        break;
      case 'gdrive':
      case 'link':
      case 'more':
        // TODO: Implement these features
        break;
    }
  };

  const handleSlideAction = (action: string) => {
    switch (action) {
      case 'upload':
        onOpenUpload();
        break;
      case 'scan':
        onOpenScan();
        break;
      case 'type':
        onOpenType();
        break;
      case 'assistant':
        onOpenAssistant();
        break;
      case 'books':
        onNavigate('books');
        break;
      case 'library':
        onNavigate('library');
        break;
    }
  };

  const nextSlide = () => setCurrentSlide(prev => (prev + 1) % guideSlides.length);
  const prevSlide = () => setCurrentSlide(prev => (prev - 1 + guideSlides.length) % guideSlides.length);

  return (
    <div className="flex-1 flex flex-col bg-zinc-50 dark:bg-zinc-950 overflow-hidden">
      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto pb-24">
        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-4 pb-3">
          <h1 className="text-2xl font-bold">Home</h1>
          <button
            onClick={onOpenSettings}
            className={cn(
              "w-9 h-9 rounded-full flex items-center justify-center font-semibold text-sm transition-colors",
              user
                ? "bg-emerald-500 text-white hover:bg-emerald-600"
                : "bg-zinc-200 dark:bg-zinc-700 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-300 dark:hover:bg-zinc-600"
            )}
            aria-label="Open Settings"
          >
            {user ? getUserInitial() : <User className="w-4 h-4" />}
          </button>
        </div>

        {/* ================================ */}
        {/* A) GUIDE CAROUSEL - Feature Slides */}
        {/* ================================ */}
        <div className="px-5 mb-6">
          <div className="relative">
            {/* Slide */}
            <div
              className={cn(
                'relative rounded-2xl p-6 overflow-hidden bg-gradient-to-br',
                guideSlides[currentSlide].color
              )}
            >
              <div className="relative z-10 flex items-start gap-4">
                <div className="w-14 h-14 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center flex-shrink-0">
                  {(() => {
                    const IconComponent = guideSlides[currentSlide].icon;
                    return <IconComponent className="w-7 h-7 text-white" />;
                  })()}
                </div>
                <div className="flex-1 min-w-0">
                  <h2 className="text-white text-lg font-semibold mb-1 leading-tight">
                    {guideSlides[currentSlide].title}
                  </h2>
                  <p className="text-white/80 text-sm mb-4 line-clamp-2">
                    {guideSlides[currentSlide].description}
                  </p>
                  <button
                    onClick={() => handleSlideAction(guideSlides[currentSlide].action)}
                    className="bg-white text-zinc-900 px-4 py-2 rounded-lg font-medium text-sm shadow-lg hover:bg-zinc-100 transition-colors"
                  >
                    {guideSlides[currentSlide].cta}
                  </button>
                </div>
              </div>

              {/* Navigation arrows */}
              <button
                onClick={prevSlide}
                className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/20 hover:bg-black/30 flex items-center justify-center text-white transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={nextSlide}
                className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/20 hover:bg-black/30 flex items-center justify-center text-white transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>

              {/* Dots indicator */}
              <div className="flex justify-center gap-1.5 mt-4">
                {guideSlides.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentSlide(i)}
                    className={cn(
                      'h-2 rounded-full transition-all',
                      i === currentSlide ? 'w-6 bg-white' : 'w-2 bg-white/40'
                    )}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ================================ */}
        {/* B) CONTINUE LISTENING */}
        {/* ================================ */}
        <div className="mb-6">
          <div className="flex items-center justify-between px-5 mb-3">
            <div className="flex items-center gap-2">
              <Headphones className="w-5 h-5 text-emerald-500" />
              <h3 className="font-semibold text-lg">Continue Listening</h3>
            </div>
            <button
              onClick={() => onNavigate('library')}
              className="text-sm text-emerald-600 font-medium flex items-center gap-1"
            >
              See all <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <div className="flex gap-3 px-5 overflow-x-auto scrollbar-hide">
            {continueListening.map((book) => (
              <button
                key={book.id}
                onClick={() => onSelectBook(book)}
                className="flex-shrink-0 w-28 group"
              >
                <div className="relative aspect-square rounded-xl overflow-hidden mb-2 shadow-lg">
                  <img
                    src={book.cover}
                    alt={book.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  />
                  {/* Play button overlay */}
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                    <div className="w-10 h-10 rounded-full bg-white/90 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg">
                      <Play className="w-5 h-5 text-zinc-900 ml-0.5" />
                    </div>
                  </div>
                  {/* Progress bar */}
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-black/20">
                    <div className="h-full bg-emerald-500 w-1/3" />
                  </div>
                </div>
                <p className="text-xs font-medium truncate">{book.title}</p>
                <p className="text-xs text-zinc-500 truncate">{book.author}</p>
              </button>
            ))}
          </div>
        </div>

        {/* ================================ */}
        {/* C) FEED / INPUT SECTION */}
        {/* ================================ */}
        <div className="mx-5 mb-6 bg-white dark:bg-zinc-900 rounded-2xl p-5 border border-zinc-200 dark:border-zinc-800 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Upload className="w-5 h-5 text-emerald-500" />
            <h3 className="font-semibold text-lg">Feed Content</h3>
          </div>
          <p className="text-sm text-zinc-500 mb-4">Import books, scan pages, or type text to start reading</p>
          <div className="grid grid-cols-4 sm:grid-cols-7 gap-3">
            {feedActions.map((action) => (
              <button
                key={action.id}
                onClick={() => handleFeedAction(action.action)}
                className="flex flex-col items-center gap-2 group"
              >
                <div className={cn(
                  'w-12 h-12 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110 shadow-sm',
                  action.color,
                  'text-white'
                )}>
                  <action.icon className="w-5 h-5" />
                </div>
                <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  {action.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* ================================ */}
        {/* D) TOP BOOKS / DISCOVERY */}
        {/* ================================ */}
        <div className="mb-6">
          <div className="flex items-center gap-2 px-5 mb-3">
            <BookOpen className="w-5 h-5 text-emerald-500" />
            <h3 className="font-semibold text-lg">Top Books</h3>
          </div>

          {/* Category Pills */}
          <div className="flex gap-2 px-5 overflow-x-auto scrollbar-hide mb-4 pb-1">
            {topBooksCategories.map((category) => (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                className={cn(
                  'flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap',
                  activeCategory === category
                    ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/20'
                    : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                )}
              >
                {category}
              </button>
            ))}
          </div>

          {/* Books Carousel */}
          <div className="flex gap-3 px-5 overflow-x-auto scrollbar-hide pb-2">
            {topBooks.length > 0 ? (
              topBooks.map((book) => (
                <button
                  key={book.id}
                  onClick={() => onSelectBook(book)}
                  className="flex-shrink-0 w-32 group"
                >
                  <div className="relative aspect-[2/3] rounded-xl overflow-hidden mb-2 shadow-lg group-hover:shadow-xl transition-shadow">
                    <img
                      src={book.cover}
                      alt={book.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    {book.priceType === 'free' && (
                      <div className="absolute top-2 left-2 px-2 py-0.5 bg-emerald-500 text-white text-xs font-medium rounded-full">
                        Free
                      </div>
                    )}
                    {book.isBestseller && (
                      <div className="absolute top-2 right-2 px-2 py-0.5 bg-amber-500 text-white text-xs font-medium rounded-full">
                        Bestseller
                      </div>
                    )}
                  </div>
                  <p className="text-sm font-medium truncate">{book.title}</p>
                  <p className="text-xs text-zinc-500 truncate">{book.author}</p>
                </button>
              ))
            ) : (
              <div className="text-center py-8 text-zinc-500 w-full">
                <p>No books found in this category</p>
              </div>
            )}
          </div>

          {/* See All Books */}
          <div className="px-5 mt-4">
            <button
              onClick={() => onNavigate('books')}
              className="w-full py-3 bg-zinc-100 dark:bg-zinc-800 rounded-xl text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors flex items-center justify-center gap-2"
            >
              Browse All Books <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
