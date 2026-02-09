'use client';

import { useState, useEffect } from 'react';
import {
  ArrowLeft, Star, Clock, Headphones, BookOpen, Heart, Share2, Play, BookMarked, Check,
  Sparkles, ListOrdered, Accessibility, Volume2, Type, Highlighter, Gauge, Globe,
  ChevronRight, ChevronDown, User, BookText
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { formatDuration, formatPrice, GENRE_LABELS } from '@/lib/bookstore-types';
import type { BookstoreBook, BookGenre } from '@/lib/bookstore-types';
import { isInWishlist, toggleWishlist } from '@/lib/wishlist-storage';
import { cn } from '@/lib/utils';
import { BOOKSTORE_BOOKS } from '@/lib/bookstore-data';

interface BookDetailPageProps {
  book: BookstoreBook;
  onBack: () => void;
  onStartReading: () => void;
  onStartListening: () => void;
}

// Summary duration options
const SUMMARY_DURATIONS = [
  { minutes: 5, label: '5 min' },
  { minutes: 10, label: '10 min' },
  { minutes: 15, label: '15 min' },
  { minutes: 30, label: '30 min' },
];

// Available summary languages
const SUMMARY_LANGUAGES = [
  { code: 'en', label: 'English', flag: '🇬🇧' },
  { code: 'es', label: 'Spanish', flag: '🇪🇸' },
  { code: 'fr', label: 'French', flag: '🇫🇷' },
  { code: 'de', label: 'German', flag: '🇩🇪' },
  { code: 'pt', label: 'Portuguese', flag: '🇧🇷' },
];

// Mock table of contents
const generateTableOfContents = (book: BookstoreBook) => {
  const chapters = [
    { title: 'Introduction', duration: 15 },
    { title: 'Chapter 1: The Fundamentals', duration: 25 },
    { title: 'Chapter 2: Building the Foundation', duration: 30 },
    { title: 'Chapter 3: Developing the Practice', duration: 28 },
    { title: 'Chapter 4: Overcoming Obstacles', duration: 22 },
    { title: 'Chapter 5: Advanced Techniques', duration: 35 },
    { title: 'Chapter 6: Real-World Application', duration: 27 },
    { title: 'Conclusion', duration: 12 },
  ];
  return chapters;
};

export function BookDetailPage({ book, onBack, onStartReading, onStartListening }: BookDetailPageProps) {
  const hasAudio = book.format === 'audiobook' || book.format === 'both';
  const hasEbook = book.format === 'ebook' || book.format === 'both';

  const [inWishlist, setInWishlist] = useState(false);
  const [showToast, setShowToast] = useState<string | null>(null);
  const [showSummaryOptions, setShowSummaryOptions] = useState(false);
  const [selectedSummaryDuration, setSelectedSummaryDuration] = useState<number | null>(null);
  const [selectedSummaryLang, setSelectedSummaryLang] = useState('en');
  const [showOutline, setShowOutline] = useState(false);

  const tableOfContents = generateTableOfContents(book);

  // Get related books
  const moreByAuthor = BOOKSTORE_BOOKS.filter(b => b.author === book.author && b.id !== book.id).slice(0, 4);
  const moreLikeThis = BOOKSTORE_BOOKS.filter(b =>
    b.id !== book.id &&
    b.genre.some(g => book.genre.includes(g))
  ).slice(0, 6);

  useEffect(() => {
    setInWishlist(isInWishlist(book.id));
  }, [book.id]);

  const handleToggleWishlist = () => {
    const result = toggleWishlist(book);
    setInWishlist(result.added);
    setShowToast(result.added ? 'Added to Wishlist' : 'Removed from Wishlist');
    setTimeout(() => setShowToast(null), 2000);
  };

  const handleSelectSummary = (minutes: number) => {
    setSelectedSummaryDuration(minutes);
    setShowToast(`${minutes} min summary selected`);
    setTimeout(() => setShowToast(null), 2000);
    // TODO: Navigate to summary player/reader
  };

  return (
    <div className="flex-1 overflow-y-auto bg-gradient-to-b from-zinc-50 to-white dark:from-zinc-950 dark:to-zinc-900 relative">
      {/* Toast Notification */}
      {showToast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-zinc-900 text-white px-4 py-2 rounded-lg shadow-lg flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
          <Check className="w-4 h-4 text-emerald-400" />
          {showToast}
        </div>
      )}

      {/* Header */}
      <div className="sticky top-0 z-10 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-lg border-b border-zinc-200 dark:border-zinc-800">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <Button variant="ghost" size="sm" onClick={onBack} className="gap-1">
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={handleToggleWishlist}
              className={cn(
                'transition-colors',
                inWishlist && 'text-red-500 hover:text-red-600'
              )}
            >
              <Heart className={cn('w-4 h-4', inWishlist && 'fill-current')} />
            </Button>
            <Button variant="ghost" size="icon">
              <Share2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Hero Section */}
        <div className="flex flex-col md:flex-row gap-6 mb-8">
          {/* Cover */}
          <div className="flex-shrink-0 mx-auto md:mx-0">
            <div className="relative w-48 aspect-[2/3] rounded-xl overflow-hidden shadow-2xl">
              <img src={book.cover} alt={book.title} className="w-full h-full object-cover" />
              {book.priceType === 'free' && (
                <Badge className="absolute top-3 left-3 bg-emerald-500 text-white">Free</Badge>
              )}
              {inWishlist && (
                <div className="absolute top-3 right-3 w-8 h-8 bg-red-500 rounded-full flex items-center justify-center shadow-lg">
                  <Heart className="w-4 h-4 text-white fill-white" />
                </div>
              )}
            </div>
          </div>

          {/* Info */}
          <div className="flex-1 text-center md:text-left">
            <h1 className="text-2xl md:text-3xl font-bold mb-2">{book.title}</h1>
            <p className="text-lg text-zinc-600 dark:text-zinc-400 mb-3">by {book.author}</p>

            {/* Rating */}
            <div className="flex items-center justify-center md:justify-start gap-2 mb-4">
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map(star => (
                  <Star
                    key={star}
                    className={`w-5 h-5 ${star <= book.rating ? 'fill-amber-400 text-amber-400' : 'text-zinc-300'}`}
                  />
                ))}
              </div>
              <span className="font-medium">{book.rating}</span>
              <span className="text-zinc-500">({book.reviewCount.toLocaleString()} reviews)</span>
            </div>

            {/* Meta */}
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-sm text-zinc-600 dark:text-zinc-400 mb-6">
              {hasAudio && book.duration && (
                <div className="flex items-center gap-1">
                  <Headphones className="w-4 h-4" />
                  <span>{formatDuration(book.duration)}</span>
                </div>
              )}
              {book.pageCount && (
                <div className="flex items-center gap-1">
                  <BookOpen className="w-4 h-4" />
                  <span>{book.pageCount} pages</span>
                </div>
              )}
              {book.narrator && (
                <div className="flex items-center gap-1">
                  <span>Narrated by {book.narrator}</span>
                </div>
              )}
            </div>

            {/* Genres */}
            <div className="flex flex-wrap gap-2 justify-center md:justify-start mb-6">
              {book.genre.map(g => (
                <Badge key={g} variant="secondary">{GENRE_LABELS[g as BookGenre]}</Badge>
              ))}
            </div>

            {/* Price */}
            {book.price && (
              <p className="text-2xl font-bold text-emerald-600 mb-4">{formatPrice(book.price)}</p>
            )}
          </div>
        </div>

        {/* ========================================= */}
        {/* PRIMARY ACTIONS - How to Experience */}
        {/* ========================================= */}
        <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 mb-6">
          <h3 className="text-lg font-semibold mb-4">How do you want to experience this book?</h3>

          {/* Full Book Options */}
          <div className="space-y-3 mb-6">
            <p className="text-sm text-zinc-500 font-medium uppercase tracking-wide">Full Book</p>
            <div className="flex flex-col sm:flex-row gap-3">
              {hasEbook && (
                <Button onClick={onStartReading} className="flex-1 bg-emerald-500 hover:bg-emerald-600 gap-2">
                  <BookMarked className="w-4 h-4" />
                  Start Reading
                </Button>
              )}
              {hasAudio && (
                <Button onClick={onStartListening} variant="outline" className="flex-1 gap-2 border-emerald-500 text-emerald-600 hover:bg-emerald-50">
                  <Play className="w-4 h-4" />
                  Listen Now
                </Button>
              )}
            </div>
          </div>

          <Separator className="my-4" />

          {/* Summary Options */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm text-zinc-500 font-medium uppercase tracking-wide">Summary</p>
              <button
                onClick={() => setShowSummaryOptions(!showSummaryOptions)}
                className="text-sm text-emerald-600 font-medium flex items-center gap-1"
              >
                {showSummaryOptions ? 'Hide options' : 'Show options'}
                <ChevronDown className={cn('w-4 h-4 transition-transform', showSummaryOptions && 'rotate-180')} />
              </button>
            </div>

            <Button
              variant="outline"
              onClick={() => setShowSummaryOptions(!showSummaryOptions)}
              className="w-full gap-2 border-amber-500 text-amber-600 hover:bg-amber-50"
            >
              <Sparkles className="w-4 h-4" />
              Get Summary
            </Button>

            {/* Summary Duration Options */}
            {showSummaryOptions && (
              <div className="mt-4 space-y-4">
                {/* Duration Selection */}
                <div>
                  <p className="text-sm font-medium mb-2">Choose summary length:</p>
                  <div className="grid grid-cols-4 gap-2">
                    {SUMMARY_DURATIONS.map(({ minutes, label }) => (
                      <button
                        key={minutes}
                        onClick={() => handleSelectSummary(minutes)}
                        className={cn(
                          'py-2 px-3 rounded-lg text-sm font-medium transition-all border',
                          selectedSummaryDuration === minutes
                            ? 'bg-amber-500 text-white border-amber-500'
                            : 'bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 hover:border-amber-400'
                        )}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Language Selection for Summary */}
                <div>
                  <p className="text-sm font-medium mb-2 flex items-center gap-2">
                    <Globe className="w-4 h-4" />
                    Explained in:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {SUMMARY_LANGUAGES.map(({ code, label, flag }) => (
                      <button
                        key={code}
                        onClick={() => setSelectedSummaryLang(code)}
                        className={cn(
                          'py-1.5 px-3 rounded-lg text-sm font-medium transition-all border flex items-center gap-1.5',
                          selectedSummaryLang === code
                            ? 'bg-emerald-500 text-white border-emerald-500'
                            : 'bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 hover:border-emerald-400'
                        )}
                      >
                        <span>{flag}</span>
                        {label}
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-zinc-400 mt-2">
                    Explanatory summary in your language — not a word-for-word translation
                  </p>
                </div>

                {/* Summary Format */}
                <div className="flex gap-3">
                  <Button className="flex-1 bg-amber-500 hover:bg-amber-600 gap-2">
                    <Headphones className="w-4 h-4" />
                    Audio Summary
                  </Button>
                  <Button variant="outline" className="flex-1 gap-2">
                    <BookText className="w-4 h-4" />
                    Written Summary
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Wishlist Button */}
        <Button
          variant="outline"
          onClick={handleToggleWishlist}
          className={cn(
            'w-full gap-2 mb-6',
            inWishlist
              ? 'border-red-500 text-red-500 hover:bg-red-50'
              : 'border-zinc-300 text-zinc-600 hover:bg-zinc-50'
          )}
        >
          <Heart className={cn('w-4 h-4', inWishlist && 'fill-current')} />
          {inWishlist ? 'Remove from Wishlist' : 'Add to Wishlist'}
        </Button>

        <Separator className="mb-6" />

        {/* ========================================= */}
        {/* OUTLINE / TABLE OF CONTENTS */}
        {/* ========================================= */}
        <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 mb-6 overflow-hidden">
          <button
            onClick={() => setShowOutline(!showOutline)}
            className="w-full px-6 py-4 flex items-center justify-between hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
          >
            <div className="flex items-center gap-3">
              <ListOrdered className="w-5 h-5 text-zinc-500" />
              <span className="font-semibold">Outline</span>
              <Badge variant="secondary" className="text-xs">{tableOfContents.length} chapters</Badge>
            </div>
            <ChevronDown className={cn('w-5 h-5 text-zinc-400 transition-transform', showOutline && 'rotate-180')} />
          </button>

          {showOutline && (
            <div className="border-t border-zinc-200 dark:border-zinc-800">
              {tableOfContents.map((chapter, index) => (
                <button
                  key={index}
                  onClick={onStartReading}
                  className="w-full px-6 py-3 flex items-center justify-between hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors border-b border-zinc-100 dark:border-zinc-800 last:border-0"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-zinc-100 dark:bg-zinc-800 text-xs font-medium flex items-center justify-center">
                      {index + 1}
                    </span>
                    <span className="text-sm">{chapter.title}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-zinc-400">
                    <Clock className="w-3 h-3" />
                    <span>{chapter.duration} min</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ========================================= */}
        {/* ACCESSIBILITY & READING SUPPORT */}
        {/* ========================================= */}
        <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 mb-6">
          <div className="flex items-center gap-3 mb-4">
            <Accessibility className="w-5 h-5 text-zinc-500" />
            <h3 className="font-semibold">Accessibility & Reading Support</h3>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            <div className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
              <Volume2 className="w-4 h-4 text-emerald-500" />
              <span>Text-to-Speech</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
              <Gauge className="w-4 h-4 text-emerald-500" />
              <span>Speed Control (0.5x - 3x)</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
              <Type className="w-4 h-4 text-emerald-500" />
              <span>Adjustable Font Size</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
              <Highlighter className="w-4 h-4 text-emerald-500" />
              <span>Highlight While Listening</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>Emotional Narration</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
              <Globe className="w-4 h-4 text-blue-500" />
              <span>Summary in Other Languages</span>
            </div>
          </div>
        </div>

        {/* Lumi's Take */}
        {book.lumiTake && (
          <div className="bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-950/30 dark:to-teal-950/30 rounded-xl p-6 mb-6">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center">
                <span className="text-white text-sm font-bold">L</span>
              </div>
              <h3 className="font-semibold">Lumi's Take</h3>
            </div>
            <p className="text-zinc-700 dark:text-zinc-300 italic">"{book.lumiTake}"</p>
          </div>
        )}

        {/* Description */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold mb-3">About this book</h3>
          <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">{book.description}</p>
        </div>

        {/* Tags */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold mb-3">Tags</h3>
          <div className="flex flex-wrap gap-2">
            {book.tags.map(tag => (
              <Badge key={tag} variant="outline" className="capitalize">{tag.replace('-', ' ')}</Badge>
            ))}
          </div>
        </div>

        <Separator className="mb-6" />

        {/* ========================================= */}
        {/* MORE BY THIS AUTHOR */}
        {/* ========================================= */}
        {moreByAuthor.length > 0 && (
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-4">
              <User className="w-5 h-5 text-zinc-500" />
              <h3 className="text-lg font-semibold">More by {book.author}</h3>
            </div>
            <div className="flex gap-4 overflow-x-auto pb-2">
              {moreByAuthor.map(b => (
                <button
                  key={b.id}
                  onClick={() => {/* Would need to pass onSelectBook */}}
                  className="flex-shrink-0 w-28 text-left group"
                >
                  <div className="relative aspect-[2/3] rounded-lg overflow-hidden mb-2 shadow-lg group-hover:shadow-xl transition-shadow">
                    <img src={b.cover} alt={b.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                  </div>
                  <p className="text-sm font-medium truncate">{b.title}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ========================================= */}
        {/* MORE LIKE THIS */}
        {/* ========================================= */}
        {moreLikeThis.length > 0 && (
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-4">
              <BookOpen className="w-5 h-5 text-zinc-500" />
              <h3 className="text-lg font-semibold">More like this</h3>
            </div>
            <div className="flex gap-4 overflow-x-auto pb-2">
              {moreLikeThis.map(b => (
                <button
                  key={b.id}
                  onClick={() => {/* Would need to pass onSelectBook */}}
                  className="flex-shrink-0 w-28 text-left group"
                >
                  <div className="relative aspect-[2/3] rounded-lg overflow-hidden mb-2 shadow-lg group-hover:shadow-xl transition-shadow">
                    <img src={b.cover} alt={b.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                    {b.priceType === 'free' && (
                      <Badge className="absolute top-1 left-1 bg-emerald-500 text-white text-[10px] px-1.5 py-0.5">Free</Badge>
                    )}
                  </div>
                  <p className="text-sm font-medium truncate">{b.title}</p>
                  <p className="text-xs text-zinc-500 truncate">{b.author}</p>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
