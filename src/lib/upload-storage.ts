// LUMIREAD — UPLOAD STORAGE UTILITIES

import type { UploadedBook } from './upload-types';

const STORAGE_KEY = 'lumiread_uploads';
const DEMO_INITIALIZED_KEY = 'lumiread_demo_initialized';

// Demo library items to show by default
const DEMO_LIBRARY_ITEMS: UploadedBook[] = [
  {
    id: 'demo-1',
    title: 'The Psychology of Money',
    author: 'Morgan Housel',
    fileType: 'pdf',
    fileName: 'psychology-of-money.pdf',
    fileSize: 2450000,
    content: "Doing well with money isn't necessarily about what you know. It's about how you behave. And behavior is hard to teach, even to really smart people...",
    uploadedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
    lastReadAt: new Date(Date.now() - 1 * 60 * 60 * 1000), // 1 hour ago
    readingProgress: 45,
    wordCount: 65000,
    estimatedReadTime: 260,
    isFavorite: true,
    source: 'upload',
    cover: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  },
  {
    id: 'demo-2',
    title: 'Deep Work',
    author: 'Cal Newport',
    fileType: 'epub',
    fileName: 'deep-work.epub',
    fileSize: 1850000,
    content: 'Deep work is the ability to focus without distraction on a cognitively demanding task...',
    uploadedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
    lastReadAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
    readingProgress: 78,
    wordCount: 72000,
    estimatedReadTime: 288,
    isFavorite: false,
    source: 'upload',
    cover: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
  },
  {
    id: 'demo-3',
    title: 'Meeting Notes - Q1 Review',
    author: 'You',
    fileType: 'typed',
    fileName: 'meeting-notes-q1.txt',
    fileSize: 4500,
    content: 'Quarterly review meeting notes from January. Key discussion points included budget allocation, team growth...',
    uploadedAt: new Date(), // Today
    readingProgress: 0,
    wordCount: 850,
    estimatedReadTime: 4,
    isFavorite: false,
    source: 'typed',
    cover: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
  },
  {
    id: 'demo-4',
    title: 'Atomic Habits Summary',
    author: 'James Clear',
    fileType: 'pdf',
    fileName: 'atomic-habits-summary.pdf',
    fileSize: 890000,
    content: 'The 1% Rule: Small improvements compound over time. Focus on getting 1% better every day...',
    uploadedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
    lastReadAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
    readingProgress: 100,
    wordCount: 8500,
    estimatedReadTime: 34,
    isFavorite: true,
    source: 'upload',
    cover: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
  },
  {
    id: 'demo-5',
    title: 'The Lean Startup',
    author: 'Eric Ries',
    fileType: 'epub',
    fileName: 'lean-startup.epub',
    fileSize: 2100000,
    content: 'A startup is a human institution designed to create a new product or service under conditions of extreme uncertainty...',
    uploadedAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000), // 14 days ago
    readingProgress: 12,
    wordCount: 78000,
    estimatedReadTime: 312,
    isFavorite: false,
    source: 'upload',
    cover: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
  },
  {
    id: 'demo-6',
    title: 'Research Article: AI in Healthcare',
    author: 'Dr. Sarah Chen',
    fileType: 'pdf',
    fileName: 'ai-healthcare-research.pdf',
    fileSize: 3200000,
    content: 'This paper examines the current state of artificial intelligence applications in healthcare settings...',
    uploadedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // Yesterday
    readingProgress: 5,
    wordCount: 12000,
    estimatedReadTime: 48,
    isFavorite: false,
    source: 'upload',
    cover: 'linear-gradient(135deg, #5ee7df 0%, #b490ca 100%)',
  },
];

// Initialize demo items if not already done
function initializeDemoItems(): void {
  if (typeof window === 'undefined') return;

  const initialized = localStorage.getItem(DEMO_INITIALIZED_KEY);
  if (initialized) return;

  // Check if there are already items
  const existingData = localStorage.getItem(STORAGE_KEY);
  if (existingData) {
    localStorage.setItem(DEMO_INITIALIZED_KEY, 'true');
    return;
  }

  // Save demo items
  localStorage.setItem(STORAGE_KEY, JSON.stringify(DEMO_LIBRARY_ITEMS));
  localStorage.setItem(DEMO_INITIALIZED_KEY, 'true');
}

export function getUploadedBooks(): UploadedBook[] {
  if (typeof window === 'undefined') return [];

  // Initialize demo items on first access
  initializeDemoItems();

  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return [];
    const books = JSON.parse(data) as UploadedBook[];
    // Convert date strings back to Date objects
    return books.map(book => ({
      ...book,
      uploadedAt: new Date(book.uploadedAt),
      lastReadAt: book.lastReadAt ? new Date(book.lastReadAt) : undefined,
    }));
  } catch {
    return [];
  }
}

// Maximum content size to store (in characters) - ~500KB per book
const MAX_CONTENT_SIZE = 500000;

// Truncate content if too large
function truncateContent(content: string, maxSize: number = MAX_CONTENT_SIZE): string {
  if (content.length <= maxSize) return content;

  // Truncate and add indicator
  const truncated = content.substring(0, maxSize);
  // Try to end at a sentence or paragraph
  const lastPeriod = truncated.lastIndexOf('.');
  const lastNewline = truncated.lastIndexOf('\n');
  const cutPoint = Math.max(lastPeriod, lastNewline, maxSize - 100);

  return truncated.substring(0, cutPoint + 1) + '\n\n[Content truncated for storage. Full book available for reading.]';
}

// Prepare book for storage (reduce size if needed)
function prepareBookForStorage(book: UploadedBook): UploadedBook {
  const preparedBook = { ...book };

  // Truncate main content if too large
  if (preparedBook.content && preparedBook.content.length > MAX_CONTENT_SIZE) {
    preparedBook.content = truncateContent(preparedBook.content);
  }

  // Truncate chapter content if chapters exist
  if (preparedBook.chapters && preparedBook.chapters.length > 0) {
    const maxChapterSize = Math.floor(MAX_CONTENT_SIZE / preparedBook.chapters.length);
    preparedBook.chapters = preparedBook.chapters.map(ch => ({
      ...ch,
      content: truncateContent(ch.content, Math.max(maxChapterSize, 50000)),
    }));
  }

  return preparedBook;
}

// Get localStorage usage
export function getStorageUsage(): { used: number; limit: number; percent: number } {
  if (typeof window === 'undefined') return { used: 0, limit: 5000000, percent: 0 };

  let total = 0;
  for (const key in localStorage) {
    if (Object.prototype.hasOwnProperty.call(localStorage, key)) {
      total += localStorage.getItem(key)?.length || 0;
    }
  }

  // Estimate limit (usually 5-10MB, we assume 5MB)
  const limit = 5 * 1024 * 1024;
  return {
    used: total,
    limit,
    percent: Math.round((total / limit) * 100),
  };
}

// Clear old books to make space
export function clearOldBooksForSpace(requiredSpace: number): boolean {
  const books = getUploadedBooks();

  // Sort by lastReadAt (oldest first), then by uploadedAt
  const sortedBooks = [...books].sort((a, b) => {
    const aTime = a.lastReadAt?.getTime() || a.uploadedAt.getTime();
    const bTime = b.lastReadAt?.getTime() || b.uploadedAt.getTime();
    return aTime - bTime;
  });

  // Remove old non-favorite books until we have space
  let freedSpace = 0;
  const booksToKeep: UploadedBook[] = [];
  const booksToRemove: UploadedBook[] = [];

  for (const book of sortedBooks) {
    if (book.isFavorite) {
      booksToKeep.push(book);
    } else if (freedSpace < requiredSpace) {
      freedSpace += JSON.stringify(book).length;
      booksToRemove.push(book);
    } else {
      booksToKeep.push(book);
    }
  }

  if (booksToRemove.length > 0) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(booksToKeep));
    console.log(`Cleared ${booksToRemove.length} old books to free ${freedSpace} bytes`);
    return true;
  }

  return false;
}

export function saveUploadedBook(book: UploadedBook): void {
  if (typeof window === 'undefined') return;

  // Prepare book for storage (truncate if needed)
  const preparedBook = prepareBookForStorage(book);

  const books = getUploadedBooks();
  const existingIndex = books.findIndex(b => b.id === preparedBook.id);
  if (existingIndex >= 0) {
    books[existingIndex] = preparedBook;
  } else {
    books.unshift(preparedBook);
  }

  const dataToStore = JSON.stringify(books);

  try {
    localStorage.setItem(STORAGE_KEY, dataToStore);
  } catch (error) {
    // Handle quota exceeded error
    if (error instanceof Error && (error.name === 'QuotaExceededError' || error.message.includes('quota'))) {
      console.warn('Storage quota exceeded, attempting to free space...');

      // Try to clear old books
      const neededSpace = dataToStore.length;
      if (clearOldBooksForSpace(neededSpace)) {
        // Retry saving
        try {
          const updatedBooks = getUploadedBooks();
          const idx = updatedBooks.findIndex(b => b.id === preparedBook.id);
          if (idx >= 0) {
            updatedBooks[idx] = preparedBook;
          } else {
            updatedBooks.unshift(preparedBook);
          }
          localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedBooks));
          return;
        } catch (retryError) {
          console.error('Still unable to save after clearing space:', retryError);
        }
      }

      // If still failing, throw a user-friendly error
      throw new Error('Storage is full. Please delete some books from your library to make space.');
    }
    throw error;
  }
}

export function deleteUploadedBook(id: string): void {
  if (typeof window === 'undefined') return;
  const books = getUploadedBooks();
  const filtered = books.filter(b => b.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
}

export function updateReadingProgress(id: string, progress: number, currentChapterOrPage?: number): void {
  if (typeof window === 'undefined') return;
  const books = getUploadedBooks();
  const bookIndex = books.findIndex(b => b.id === id);
  if (bookIndex >= 0) {
    books[bookIndex].readingProgress = progress;
    books[bookIndex].lastReadAt = new Date();
    if (currentChapterOrPage !== undefined) {
      books[bookIndex].currentChapter = currentChapterOrPage;
      books[bookIndex].currentPage = currentChapterOrPage;
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
  }
}

export function toggleFavorite(id: string): void {
  if (typeof window === 'undefined') return;
  const books = getUploadedBooks();
  const bookIndex = books.findIndex(b => b.id === id);
  if (bookIndex >= 0) {
    books[bookIndex].isFavorite = !books[bookIndex].isFavorite;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
  }
}

export function getFavoriteBooks(): UploadedBook[] {
  return getUploadedBooks().filter(book => book.isFavorite);
}

export function getRecentBooks(limit = 5): UploadedBook[] {
  return getUploadedBooks()
    .filter(book => book.lastReadAt)
    .sort((a, b) => {
      if (!a.lastReadAt || !b.lastReadAt) return 0;
      return new Date(b.lastReadAt).getTime() - new Date(a.lastReadAt).getTime();
    })
    .slice(0, limit);
}

// Clear demo flag to allow re-initialization (for testing)
export function resetDemoItems(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(DEMO_INITIALIZED_KEY);
  localStorage.removeItem(STORAGE_KEY);
}
