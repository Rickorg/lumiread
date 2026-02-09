'use client';

import { useState, useEffect } from 'react';
import { Search, Filter, ChevronLeft, ChevronRight, Star, Headphones, Heart, GraduationCap, User } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { BOOKSTORE_BOOKS, BOOKSTORE_CATEGORIES, LANGUAGE_LEARNER_CATEGORIES, FEATURED_BANNERS, getBookById, searchBooks } from '@/lib/bookstore-data';
import { formatDuration, DIFFICULTY_LABELS } from '@/lib/bookstore-types';
import type { BookstoreBook } from '@/lib/bookstore-types';
import { getWishlistCount } from '@/lib/wishlist-storage';
import { useAuth } from '@/lib/firebase-auth';
import { cn } from '@/lib/utils';

interface BookstoreProps {
  onSelectBook: (book: BookstoreBook) => void;
  onOpenFreeBooks?: () => void;
  onOpenWishlist?: () => void;
  onOpenSettings?: () => void;
}

export function Bookstore({ onSelectBook, onOpenFreeBooks, onOpenWishlist, onOpenSettings }: BookstoreProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [currentBanner, setCurrentBanner] = useState(0);
  const [searchResults, setSearchResults] = useState<BookstoreBook[]>([]);
  const [wishlistCount, setWishlistCount] = useState(0);

  const { user } = useAuth();

  // Get user initial for avatar
  const getUserInitial = () => {
    if (user?.displayName) return user.displayName.charAt(0).toUpperCase();
    if (user?.email) return user.email.charAt(0).toUpperCase();
    return null;
  };

  // Load wishlist count
  useEffect(() => {
    setWishlistCount(getWishlistCount());
  }, []);

  // Auto-rotate banners
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentBanner(prev => (prev + 1) % FEATURED_BANNERS.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  // Handle search
  useEffect(() => {
    if (searchQuery.trim()) {
      setSearchResults(searchBooks(searchQuery));
    } else {
      setSearchResults([]);
    }
  }, [searchQuery]);

  const banner = FEATURED_BANNERS[currentBanner];

  return (
    <div className="flex-1 overflow-y-auto bg-gradient-to-b from-zinc-50 to-white dark:from-zinc-950 dark:to-zinc-900">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-lg border-b border-zinc-200 dark:border-zinc-800 px-4 py-3">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
              <Input
                placeholder="Search books, authors, genres..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-zinc-100 dark:bg-zinc-800 border-0"
              />
            </div>
            {/* Wishlist Button */}
            <Button
              variant="outline"
              size="icon"
              onClick={onOpenWishlist}
              className="relative"
            >
              <Heart className="w-4 h-4" />
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
            </Button>
            <Button variant="outline" size="icon">
              <Filter className="w-4 h-4" />
            </Button>
            {/* Profile/Settings button (mobile) */}
            <button
              onClick={onOpenSettings}
              className={cn(
                "w-9 h-9 rounded-full flex items-center justify-center font-semibold text-sm transition-colors md:hidden",
                user
                  ? "bg-emerald-500 text-white hover:bg-emerald-600"
                  : "bg-zinc-200 dark:bg-zinc-700 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-300 dark:hover:bg-zinc-600"
              )}
              aria-label="Open Settings"
            >
              {getUserInitial() || <User className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-6 space-y-8">
        {/* Search Results */}
        {searchResults.length > 0 ? (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Search Results</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {searchResults.map(book => (
                <BookCard key={book.id} book={book} onClick={() => onSelectBook(book)} />
              ))}
            </div>
          </div>
        ) : (
          <>
            {/* Featured Banner */}
            <div className="relative rounded-2xl overflow-hidden h-48 md:h-64">
              <div
                className="absolute inset-0 bg-cover bg-center transition-all duration-500"
                style={{ backgroundImage: `url(${banner.image})` }}
              />
              <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-transparent" />
              <div className="relative h-full flex flex-col justify-center px-6 md:px-10">
                <h2 className="text-2xl md:text-3xl font-bold text-white mb-2">{banner.title}</h2>
                <p className="text-white/80 mb-4">{banner.subtitle}</p>
                <Button className="w-fit bg-emerald-500 hover:bg-emerald-600 text-white">
                  {banner.ctaText}
                </Button>
              </div>
              {/* Banner navigation */}
              <div className="absolute bottom-4 right-4 flex gap-2">
                <button
                  onClick={() => setCurrentBanner(prev => (prev - 1 + FEATURED_BANNERS.length) % FEATURED_BANNERS.length)}
                  className="p-1.5 rounded-full bg-white/20 hover:bg-white/30 text-white"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setCurrentBanner(prev => (prev + 1) % FEATURED_BANNERS.length)}
                  className="p-1.5 rounded-full bg-white/20 hover:bg-white/30 text-white"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
              {/* Dots */}
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5">
                {FEATURED_BANNERS.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentBanner(i)}
                    className={`w-2 h-2 rounded-full transition-all ${i === currentBanner ? 'bg-white w-6' : 'bg-white/50'}`}
                  />
                ))}
              </div>
            </div>

            {/* Category Sections */}
            {BOOKSTORE_CATEGORIES.map(category => {
              const books = category.books.map(id => getBookById(id)).filter(Boolean) as BookstoreBook[];
              if (books.length === 0) return null;

              const isFreeBooks = category.id === 'cat-free';

              return (
                <div key={category.id} className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold flex items-center gap-2">
                      <span>{category.icon}</span>
                      {category.name}
                    </h2>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-emerald-600"
                      onClick={isFreeBooks ? onOpenFreeBooks : undefined}
                    >
                      See All
                    </Button>
                  </div>
                  <ScrollArea className="w-full">
                    <div className="flex gap-4 pb-4">
                      {books.map(book => (
                        <BookCard key={book.id} book={book} onClick={() => onSelectBook(book)} />
                      ))}
                    </div>
                    <ScrollBar orientation="horizontal" />
                  </ScrollArea>
                </div>
              );
            })}

            {/* Books for Language Learners Section */}
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
                  <GraduationCap className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-bold">Books for Language Learners</h2>
                  <p className="text-sm text-zinc-500">Reading and listening for language acquisition</p>
                </div>
              </div>

              {LANGUAGE_LEARNER_CATEGORIES.map(category => {
                const books = category.books.map(id => getBookById(id)).filter(Boolean) as BookstoreBook[];
                if (books.length === 0) return null;
                return (
                  <div key={category.id} className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-semibold flex items-center gap-2">
                        <span>{category.icon}</span>
                        {category.name}
                      </h3>
                      <Button variant="ghost" size="sm" className="text-emerald-600">
                        See All
                      </Button>
                    </div>
                    <ScrollArea className="w-full">
                      <div className="flex gap-4 pb-4">
                        {books.map(book => (
                          <LearnerBookCard key={book.id} book={book} onClick={() => onSelectBook(book)} />
                        ))}
                      </div>
                      <ScrollBar orientation="horizontal" />
                    </ScrollArea>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function BookCard({ book, onClick }: { book: BookstoreBook; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="flex-shrink-0 w-36 md:w-40 text-left group"
    >
      <div className="relative aspect-[2/3] rounded-lg overflow-hidden mb-2 shadow-lg group-hover:shadow-xl transition-shadow">
        <img
          src={book.cover}
          alt={book.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        {book.priceType === 'free' && (
          <Badge className="absolute top-2 left-2 bg-emerald-500 text-white text-xs">Free</Badge>
        )}
        {book.isBestseller && (
          <Badge className="absolute top-2 right-2 bg-amber-500 text-white text-xs">Bestseller</Badge>
        )}
        <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/60 to-transparent p-2">
          <div className="flex items-center gap-1 text-white text-xs">
            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
            <span>{book.rating}</span>
            {book.format !== 'ebook' && (
              <>
                <Headphones className="w-3 h-3 ml-1" />
                {book.duration && <span>{formatDuration(book.duration)}</span>}
              </>
            )}
          </div>
        </div>
      </div>
      <h3 className="font-medium text-sm truncate">{book.title}</h3>
      <p className="text-xs text-zinc-500 truncate">{book.author}</p>
    </button>
  );
}

function LearnerBookCard({ book, onClick }: { book: BookstoreBook; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="flex-shrink-0 w-36 md:w-40 text-left group"
    >
      <div className="relative aspect-[2/3] rounded-lg overflow-hidden mb-2 shadow-lg group-hover:shadow-xl transition-shadow">
        <img
          src={book.cover}
          alt={book.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        {/* Difficulty badge */}
        {book.difficultyLevel && (
          <Badge className="absolute top-2 left-2 bg-blue-500 text-white text-xs">
            {book.difficultyLevel}
          </Badge>
        )}
        {book.priceType === 'free' && (
          <Badge className="absolute top-2 right-2 bg-emerald-500 text-white text-xs">Free</Badge>
        )}
        <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/60 to-transparent p-2">
          <div className="flex items-center gap-1 text-white text-xs">
            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
            <span>{book.rating}</span>
            {book.estimatedListeningTime && (
              <>
                <Headphones className="w-3 h-3 ml-1" />
                <span>{book.estimatedListeningTime}m</span>
              </>
            )}
          </div>
        </div>
      </div>
      <h3 className="font-medium text-sm truncate">{book.title}</h3>
      <p className="text-xs text-zinc-500 truncate">{book.author}</p>
    </button>
  );
}
