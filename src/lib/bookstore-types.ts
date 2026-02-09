// LUMIREAD — BOOKSTORE TYPES

export type BookGenre = 'fiction' | 'non-fiction' | 'mystery' | 'romance' | 'sci-fi' | 'fantasy' | 'thriller' | 'biography' | 'self-help' | 'business' | 'history' | 'science' | 'philosophy' | 'classics' | 'poetry' | 'horror' | 'adventure' | 'children' | 'religion' | 'spirituality';
export type BookFormat = 'ebook' | 'audiobook' | 'both';
export type PriceType = 'free' | 'paid' | 'subscription';
export type DifficultyLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
export type BookLanguage = 'en' | 'es' | 'fr' | 'de' | 'it' | 'pt' | 'zh' | 'ja' | 'ko' | 'ar' | 'ru';

export interface BookstoreBook {
  id: string;
  title: string;
  author: string;
  narrator?: string;
  description: string;
  cover: string;
  genre: BookGenre[];
  format: BookFormat;
  priceType: PriceType;
  price?: number;
  rating: number;
  reviewCount: number;
  duration?: number;
  wordCount?: number;
  pageCount?: number;
  language: string;
  publishedDate: string;
  tags: string[];
  isBestseller?: boolean;
  isNew?: boolean;
  isFeatured?: boolean;
  isTrending?: boolean;
  lumiTake?: string;
  sampleContent?: string;
  // Language learner fields
  learnerFriendly?: boolean;
  difficultyLevel?: DifficultyLevel;
  targetLanguage?: BookLanguage;
  estimatedListeningTime?: number;
}

export interface BookCategory {
  id: string;
  name: string;
  icon?: string;
  books: string[];
}

export interface FeaturedBanner {
  id: string;
  title: string;
  subtitle?: string;
  bookId?: string;
  image: string;
  backgroundColor: string;
  textColor: string;
  ctaText?: string;
}

// Wishlist item stored in user's account
export interface WishlistItem {
  id: string;
  bookId: string;
  title: string;
  author: string;
  coverUrl: string;
  language: string;
  genres: BookGenre[];
  tags: string[];
  addedAt: Date;
}

export const GENRE_LABELS: Record<BookGenre, string> = {
  'fiction': 'Fiction', 'non-fiction': 'Non-Fiction', 'mystery': 'Mystery', 'romance': 'Romance',
  'sci-fi': 'Sci-Fi', 'fantasy': 'Fantasy', 'thriller': 'Thriller', 'biography': 'Biography',
  'self-help': 'Self-Help', 'business': 'Business', 'history': 'History', 'science': 'Science',
  'philosophy': 'Philosophy', 'classics': 'Classics', 'poetry': 'Poetry', 'horror': 'Horror',
  'adventure': 'Adventure', 'children': 'Children', 'religion': 'Religion', 'spirituality': 'Spirituality'
};

export const LANGUAGE_LABELS: Record<BookLanguage, string> = {
  'en': 'English', 'es': 'Spanish', 'fr': 'French', 'de': 'German', 'it': 'Italian',
  'pt': 'Portuguese', 'zh': 'Chinese', 'ja': 'Japanese', 'ko': 'Korean', 'ar': 'Arabic', 'ru': 'Russian'
};

export const DIFFICULTY_LABELS: Record<DifficultyLevel, string> = {
  'A1': 'Beginner (A1)', 'A2': 'Elementary (A2)', 'B1': 'Intermediate (B1)',
  'B2': 'Upper Intermediate (B2)', 'C1': 'Advanced (C1)', 'C2': 'Mastery (C2)'
};

// Free books genre categories for filtering
export const FREE_BOOK_GENRES: BookGenre[] = [
  'fiction', 'non-fiction', 'self-help', 'business', 'history', 'science',
  'biography', 'romance', 'mystery', 'thriller', 'sci-fi', 'fantasy',
  'philosophy', 'religion', 'classics', 'poetry'
];

export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours === 0) return `${mins}m`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}m`;
}

export function formatPrice(price: number): string {
  if (price === 0) return 'Free';
  return `$${price.toFixed(2)}`;
}
