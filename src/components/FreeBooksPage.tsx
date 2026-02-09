'use client';

import { useState, useMemo } from 'react';
import { ArrowLeft, Star, Headphones, Filter, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { BOOKSTORE_BOOKS } from '@/lib/bookstore-data';
import { FREE_BOOK_GENRES, GENRE_LABELS, LANGUAGE_LABELS, formatDuration } from '@/lib/bookstore-types';
import type { BookstoreBook, BookGenre, BookLanguage } from '@/lib/bookstore-types';

interface FreeBooksPageProps {
  onSelectBook: (book: BookstoreBook) => void;
  onBack: () => void;
}

type SortOption = 'popular' | 'trending' | 'new' | 'rating';

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'popular', label: 'Popular' },
  { value: 'trending', label: 'Trending' },
  { value: 'new', label: 'New' },
  { value: 'rating', label: 'Highest Rated' },
];

const AVAILABLE_LANGUAGES: BookLanguage[] = ['en', 'es', 'fr'];

export function FreeBooksPage({ onSelectBook, onBack }: FreeBooksPageProps) {
  const [selectedGenre, setSelectedGenre] = useState<BookGenre | 'all'>('all');
  const [selectedLanguage, setSelectedLanguage] = useState<BookLanguage | 'all'>('all');
  const [sortBy, setSortBy] = useState<SortOption>('popular');
  const [showFilters, setShowFilters] = useState(false);

  // Get all free books
  const freeBooks = useMemo(() => {
    let books = BOOKSTORE_BOOKS.filter(b => b.priceType === 'free');

    // Filter by genre
    if (selectedGenre !== 'all') {
      books = books.filter(b => b.genre.includes(selectedGenre));
    }

    // Filter by language
    if (selectedLanguage !== 'all') {
      books = books.filter(b => b.language === selectedLanguage);
    }

    // Sort
    switch (sortBy) {
      case 'popular':
        books.sort((a, b) => b.reviewCount - a.reviewCount);
        break;
      case 'trending':
        books.sort((a, b) => (b.isTrending ? 1 : 0) - (a.isTrending ? 1 : 0));
        break;
      case 'new':
        books.sort((a, b) => new Date(b.publishedDate).getTime() - new Date(a.publishedDate).getTime());
        break;
      case 'rating':
        books.sort((a, b) => b.rating - a.rating);
        break;
    }

    return books;
  }, [selectedGenre, selectedLanguage, sortBy]);

  return (
    <div className="flex-1 flex flex-col bg-zinc-50 dark:bg-zinc-950 overflow-hidden">
      {/* Header */}
      <header className="flex items-center gap-3 px-4 py-3 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="flex-1">
          <h1 className="font-semibold text-lg">Free Books</h1>
          <p className="text-xs text-zinc-500">{freeBooks.length} books available</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowFilters(!showFilters)}
          className={cn(showFilters && 'bg-emerald-50 border-emerald-500 text-emerald-600')}
        >
          <Filter className="w-4 h-4 mr-2" />
          Filters
        </Button>
      </header>

      {/* Genre Chips */}
      <div className="border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
        <ScrollArea className="w-full">
          <div className="flex gap-2 px-4 py-3">
            <button
              onClick={() => setSelectedGenre('all')}
              className={cn(
                'flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap',
                selectedGenre === 'all'
                  ? 'bg-emerald-500 text-white'
                  : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700'
              )}
            >
              All Genres
            </button>
            {FREE_BOOK_GENRES.map((genre) => (
              <button
                key={genre}
                onClick={() => setSelectedGenre(genre)}
                className={cn(
                  'flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap',
                  selectedGenre === genre
                    ? 'bg-emerald-500 text-white'
                    : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                )}
              >
                {GENRE_LABELS[genre]}
              </button>
            ))}
          </div>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-4 py-3">
          <div className="flex flex-wrap gap-4">
            {/* Language Filter */}
            <div className="flex items-center gap-2">
              <span className="text-sm text-zinc-500">Language:</span>
              <div className="flex gap-1">
                <button
                  onClick={() => setSelectedLanguage('all')}
                  className={cn(
                    'px-3 py-1.5 rounded-lg text-sm font-medium transition-all',
                    selectedLanguage === 'all'
                      ? 'bg-emerald-500 text-white'
                      : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
                  )}
                >
                  All
                </button>
                {AVAILABLE_LANGUAGES.map((lang) => (
                  <button
                    key={lang}
                    onClick={() => setSelectedLanguage(lang)}
                    className={cn(
                      'px-3 py-1.5 rounded-lg text-sm font-medium transition-all',
                      selectedLanguage === lang
                        ? 'bg-emerald-500 text-white'
                        : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
                    )}
                  >
                    {LANGUAGE_LABELS[lang]}
                  </button>
                ))}
              </div>
            </div>

            {/* Sort */}
            <div className="flex items-center gap-2">
              <span className="text-sm text-zinc-500">Sort by:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="px-3 py-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-lg text-sm font-medium border-0 focus:ring-2 focus:ring-emerald-500"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Books Grid */}
      <div className="flex-1 overflow-y-auto p-4">
        {freeBooks.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <p className="text-zinc-500 mb-4">No books found matching your filters</p>
            <Button
              variant="outline"
              onClick={() => {
                setSelectedGenre('all');
                setSelectedLanguage('all');
              }}
            >
              Clear Filters
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {freeBooks.map((book) => (
              <button
                key={book.id}
                onClick={() => onSelectBook(book)}
                className="text-left group"
              >
                <div className="relative aspect-[2/3] rounded-lg overflow-hidden mb-2 shadow-lg group-hover:shadow-xl transition-shadow">
                  <img
                    src={book.cover}
                    alt={book.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-2 left-2 px-2 py-0.5 bg-emerald-500 text-white text-xs font-medium rounded-full">
                    Free
                  </div>
                  <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/60 to-transparent p-2">
                    <div className="flex items-center gap-1 text-white text-xs">
                      <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                      <span>{book.rating}</span>
                      {book.format !== 'ebook' && book.duration && (
                        <>
                          <Headphones className="w-3 h-3 ml-1" />
                          <span>{formatDuration(book.duration)}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
                <h3 className="font-medium text-sm truncate">{book.title}</h3>
                <p className="text-xs text-zinc-500 truncate">{book.author}</p>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
