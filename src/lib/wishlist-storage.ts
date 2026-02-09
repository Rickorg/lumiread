// LUMIREAD — WISHLIST STORAGE UTILITIES

import type { WishlistItem, BookstoreBook } from './bookstore-types';

const STORAGE_KEY = 'lumiread_wishlist';

export function getWishlist(): WishlistItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return [];
    const items = JSON.parse(data) as WishlistItem[];
    return items.map(item => ({
      ...item,
      addedAt: new Date(item.addedAt),
    }));
  } catch {
    return [];
  }
}

export function addToWishlist(book: BookstoreBook): WishlistItem {
  const items = getWishlist();

  // Check if already in wishlist
  const existing = items.find(item => item.bookId === book.id);
  if (existing) return existing;

  const newItem: WishlistItem = {
    id: `wishlist-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
    bookId: book.id,
    title: book.title,
    author: book.author,
    coverUrl: book.cover,
    language: book.language,
    genres: book.genre,
    tags: book.tags,
    addedAt: new Date(),
  };

  items.unshift(newItem);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));

  return newItem;
}

export function removeFromWishlist(bookId: string): void {
  if (typeof window === 'undefined') return;
  const items = getWishlist();
  const filtered = items.filter(item => item.bookId !== bookId);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
}

export function isInWishlist(bookId: string): boolean {
  const items = getWishlist();
  return items.some(item => item.bookId === bookId);
}

export function toggleWishlist(book: BookstoreBook): { added: boolean; item?: WishlistItem } {
  if (isInWishlist(book.id)) {
    removeFromWishlist(book.id);
    return { added: false };
  } else {
    const item = addToWishlist(book);
    return { added: true, item };
  }
}

export function getWishlistCount(): number {
  return getWishlist().length;
}

export function clearWishlist(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(STORAGE_KEY);
}
