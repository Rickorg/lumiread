// Cloud Sync Service for Firebase Firestore

import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  deleteDoc,
  query,
  orderBy,
  serverTimestamp,
  type Timestamp,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';
import type { UploadedBook, BookChapter } from './upload-types';
import { getUploadedBooks, saveUploadedBook, deleteUploadedBook as deleteLocalBook } from './upload-storage';

// Sync status
export type SyncStatus = 'idle' | 'syncing' | 'success' | 'error';

interface SyncState {
  status: SyncStatus;
  lastSyncAt: Date | null;
  error: string | null;
}

let syncState: SyncState = {
  status: 'idle',
  lastSyncAt: null,
  error: null,
};

// Listeners for sync status updates
type SyncListener = (state: SyncState) => void;
const listeners: SyncListener[] = [];

export function addSyncListener(listener: SyncListener): () => void {
  listeners.push(listener);
  return () => {
    const index = listeners.indexOf(listener);
    if (index > -1) listeners.splice(index, 1);
  };
}

function notifyListeners() {
  for (const listener of listeners) {
    listener(syncState);
  }
}

function updateSyncState(updates: Partial<SyncState>) {
  syncState = { ...syncState, ...updates };
  notifyListeners();
}

// Check if sync is available
export function isSyncAvailable(): boolean {
  return isFirebaseConfigured && db !== null;
}

// Get sync state
export function getSyncState(): SyncState {
  return { ...syncState };
}

// Convert Firestore timestamp to Date
function convertTimestamp(timestamp: Timestamp | Date | unknown): Date {
  if (timestamp && typeof timestamp === 'object' && 'toDate' in timestamp) {
    return (timestamp as Timestamp).toDate();
  }
  if (timestamp instanceof Date) {
    return timestamp;
  }
  return new Date();
}

// Get user's books collection
function getUserBooksCollection(userId: string) {
  if (!db) throw new Error('Firestore not initialized');
  return collection(db, 'users', userId, 'uploadedBooks');
}

// Get user's book document
function getUserBookDoc(userId: string, bookId: string) {
  if (!db) throw new Error('Firestore not initialized');
  return doc(db, 'users', userId, 'uploadedBooks', bookId);
}

// Convert UploadedBook to Firestore format
function bookToFirestore(book: UploadedBook): Record<string, unknown> {
  return {
    id: book.id,
    title: book.title,
    author: book.author,
    content: book.content,
    fileType: book.fileType,
    fileName: book.fileName,
    fileSize: book.fileSize,
    cover: book.cover || null,
    uploadedAt: book.uploadedAt,
    lastReadAt: book.lastReadAt || null,
    readingProgress: book.readingProgress,
    isFavorite: book.isFavorite,
    chapters: book.chapters?.map(ch => ({
      title: ch.title,
      content: ch.content,
      startPage: ch.startPage,
    })) || [],
    currentChapter: book.currentChapter || 0,
    updatedAt: serverTimestamp(),
  };
}

// Convert Firestore data to UploadedBook
function firestoreToBook(data: Record<string, unknown>): UploadedBook {
  return {
    id: data.id as string,
    title: data.title as string,
    author: data.author as string,
    content: data.content as string,
    fileType: data.fileType as UploadedBook['fileType'],
    fileName: data.fileName as string,
    fileSize: data.fileSize as number,
    cover: data.cover as string | undefined,
    uploadedAt: convertTimestamp(data.uploadedAt),
    lastReadAt: data.lastReadAt ? convertTimestamp(data.lastReadAt) : undefined,
    readingProgress: data.readingProgress as number,
    isFavorite: data.isFavorite as boolean,
    chapters: (data.chapters as BookChapter[]) || undefined,
    currentChapter: data.currentChapter as number | undefined,
  };
}

// Sync a single book to Firestore
export async function syncBookToCloud(userId: string, book: UploadedBook): Promise<void> {
  if (!isSyncAvailable()) return;

  try {
    const bookRef = getUserBookDoc(userId, book.id);
    await setDoc(bookRef, bookToFirestore(book), { merge: true });
  } catch (error) {
    console.error('Error syncing book to cloud:', error);
    throw error;
  }
}

// Delete a book from Firestore
export async function deleteBookFromCloud(userId: string, bookId: string): Promise<void> {
  if (!isSyncAvailable()) return;

  try {
    const bookRef = getUserBookDoc(userId, bookId);
    await deleteDoc(bookRef);
  } catch (error) {
    console.error('Error deleting book from cloud:', error);
    throw error;
  }
}

// Get all books from Firestore
export async function getBooksFromCloud(userId: string): Promise<UploadedBook[]> {
  if (!isSyncAvailable()) return [];

  try {
    const booksCollection = getUserBooksCollection(userId);
    const q = query(booksCollection, orderBy('uploadedAt', 'desc'));
    const snapshot = await getDocs(q);

    return snapshot.docs.map(doc => firestoreToBook(doc.data()));
  } catch (error) {
    console.error('Error getting books from cloud:', error);
    throw error;
  }
}

// Full sync - merges local and cloud data
export async function performFullSync(userId: string): Promise<void> {
  if (!isSyncAvailable()) {
    updateSyncState({ status: 'error', error: 'Sync not available' });
    return;
  }

  updateSyncState({ status: 'syncing', error: null });

  try {
    // Get local books
    const localBooks = getUploadedBooks();
    const localBooksMap = new Map(localBooks.map(b => [b.id, b]));

    // Get cloud books
    const cloudBooks = await getBooksFromCloud(userId);
    const cloudBooksMap = new Map(cloudBooks.map(b => [b.id, b]));

    // Merge: prefer the version with more recent activity
    const mergedBooks: UploadedBook[] = [];

    // Process all unique book IDs
    const allBookIds = new Set([...localBooksMap.keys(), ...cloudBooksMap.keys()]);

    for (const bookId of allBookIds) {
      const localBook = localBooksMap.get(bookId);
      const cloudBook = cloudBooksMap.get(bookId);

      if (localBook && cloudBook) {
        // Both exist - prefer the one with more progress or more recent activity
        const localTime = localBook.lastReadAt?.getTime() || localBook.uploadedAt.getTime();
        const cloudTime = cloudBook.lastReadAt?.getTime() || cloudBook.uploadedAt.getTime();

        if (localTime >= cloudTime) {
          mergedBooks.push(localBook);
          // Update cloud with local version
          await syncBookToCloud(userId, localBook);
        } else {
          mergedBooks.push(cloudBook);
          // Update local with cloud version
          saveUploadedBook(cloudBook);
        }
      } else if (localBook) {
        // Only in local - sync to cloud
        mergedBooks.push(localBook);
        await syncBookToCloud(userId, localBook);
      } else if (cloudBook) {
        // Only in cloud - save locally
        mergedBooks.push(cloudBook);
        saveUploadedBook(cloudBook);
      }
    }

    updateSyncState({
      status: 'success',
      lastSyncAt: new Date(),
      error: null,
    });

  } catch (error) {
    console.error('Sync error:', error);
    updateSyncState({
      status: 'error',
      error: error instanceof Error ? error.message : 'Sync failed',
    });
  }
}

// Update reading progress and sync
export async function updateProgressAndSync(
  userId: string | null,
  bookId: string,
  progress: number,
  currentChapter?: number
): Promise<void> {
  // Get the book from local storage
  const books = getUploadedBooks();
  const book = books.find(b => b.id === bookId);

  if (!book) return;

  // Update local
  book.readingProgress = progress;
  book.lastReadAt = new Date();
  if (currentChapter !== undefined) {
    book.currentChapter = currentChapter;
  }
  saveUploadedBook(book);

  // Sync to cloud if available and user is logged in
  if (userId && isSyncAvailable()) {
    try {
      await syncBookToCloud(userId, book);
    } catch (error) {
      console.error('Failed to sync progress to cloud:', error);
    }
  }
}

// Save book and sync
export async function saveBookAndSync(userId: string | null, book: UploadedBook): Promise<void> {
  // Save locally
  saveUploadedBook(book);

  // Sync to cloud if available
  if (userId && isSyncAvailable()) {
    try {
      await syncBookToCloud(userId, book);
    } catch (error) {
      console.error('Failed to sync book to cloud:', error);
    }
  }
}

// Delete book and sync
export async function deleteBookAndSync(userId: string | null, bookId: string): Promise<void> {
  // Delete locally
  deleteLocalBook(bookId);

  // Delete from cloud if available
  if (userId && isSyncAvailable()) {
    try {
      await deleteBookFromCloud(userId, bookId);
    } catch (error) {
      console.error('Failed to delete book from cloud:', error);
    }
  }
}
