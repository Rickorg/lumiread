'use client';

import { useState, useEffect } from 'react';
import { ArrowLeft, Heart, Trash2, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { WishlistItem, BookstoreBook } from '@/lib/bookstore-types';
import { getWishlist, removeFromWishlist } from '@/lib/wishlist-storage';
import { getBookById } from '@/lib/bookstore-data';

interface WishlistPageProps {
  onSelectBook: (book: BookstoreBook) => void;
  onBack: () => void;
  onExploreBooks: () => void;
}

export function WishlistPage({ onSelectBook, onBack, onExploreBooks }: WishlistPageProps) {
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([]);

  useEffect(() => {
    loadWishlist();
  }, []);

  const loadWishlist = () => {
    const items = getWishlist();
    setWishlistItems(items);
  };

  const handleRemove = (bookId: string) => {
    removeFromWishlist(bookId);
    loadWishlist();
  };

  const handleSelectBook = (item: WishlistItem) => {
    const book = getBookById(item.bookId);
    if (book) {
      onSelectBook(book);
    }
  };

  // Empty state
  if (wishlistItems.length === 0) {
    return (
      <div className="flex-1 flex flex-col bg-zinc-50 dark:bg-zinc-950 overflow-hidden">
        {/* Header */}
        <header className="flex items-center gap-3 px-4 py-3 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
          <Button variant="ghost" size="icon" onClick={onBack}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="font-semibold text-lg">Wishlist</h1>
        </header>

        {/* Empty State */}
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
          <div className="w-20 h-20 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center mb-6">
            <Heart className="w-10 h-10 text-zinc-300 dark:text-zinc-600" />
          </div>
          <h2 className="text-xl font-semibold mb-2">Wishlist</h2>
          <p className="text-zinc-500 mb-8">
            You don't have any books in your wishlist.
          </p>
          <Button
            onClick={onExploreBooks}
            className="bg-emerald-500 hover:bg-emerald-600 text-white px-8"
          >
            <BookOpen className="w-4 h-4 mr-2" />
            Explore Books
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-zinc-50 dark:bg-zinc-950 overflow-hidden">
      {/* Header */}
      <header className="flex items-center gap-3 px-4 py-3 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="flex-1">
          <h1 className="font-semibold text-lg">Wishlist</h1>
          <p className="text-xs text-zinc-500">{wishlistItems.length} book{wishlistItems.length !== 1 ? 's' : ''}</p>
        </div>
      </header>

      {/* Wishlist Grid */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {wishlistItems.map((item) => (
            <div key={item.id} className="relative group">
              <button
                onClick={() => handleSelectBook(item)}
                className="w-full text-left"
              >
                <div className="relative aspect-[2/3] rounded-lg overflow-hidden mb-2 shadow-lg group-hover:shadow-xl transition-shadow">
                  <img
                    src={item.coverUrl}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  {/* Heart badge */}
                  <div className="absolute top-2 right-2 w-8 h-8 bg-red-500 rounded-full flex items-center justify-center">
                    <Heart className="w-4 h-4 text-white fill-white" />
                  </div>
                </div>
                <h3 className="font-medium text-sm truncate">{item.title}</h3>
                <p className="text-xs text-zinc-500 truncate">{item.author}</p>
              </button>

              {/* Remove button */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleRemove(item.bookId);
                }}
                className="absolute top-2 left-2 w-8 h-8 bg-black/40 backdrop-blur-sm rounded-full flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
