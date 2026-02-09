// Firebase Firestore operations for books

import {
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  serverTimestamp,
  type Timestamp,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';
import type { FirebaseBook, CreateBookData, UpdateBookData } from './firebase-types';

// Check if Firebase is available
function ensureFirebase() {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured');
  }
  return db;
}

// Get the books collection reference for a user
function getBooksCollection(userId: string) {
  const database = ensureFirebase();
  return collection(database, 'users', userId, 'books');
}

// Get a book document reference
function getBookDoc(userId: string, bookId: string) {
  const database = ensureFirebase();
  return doc(database, 'users', userId, 'books', bookId);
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

// Add a new book to Firestore
export async function addBook(userId: string, data: CreateBookData): Promise<FirebaseBook> {
  const booksCollection = getBooksCollection(userId);

  const bookData = {
    userId,
    title: data.title,
    fileType: data.fileType,
    storagePath: data.storagePath,
    downloadURL: data.downloadURL,
    createdAt: serverTimestamp(),
    totalPages: data.totalPages,
    lastReadPage: 1,
    bookmarks: [],
    fileSize: data.fileSize || 0,
    fileName: data.fileName || data.title,
  };

  const docRef = await addDoc(booksCollection, bookData);

  return {
    id: docRef.id,
    userId,
    title: data.title,
    fileType: data.fileType,
    storagePath: data.storagePath,
    downloadURL: data.downloadURL,
    createdAt: new Date(),
    totalPages: data.totalPages,
    lastReadPage: 1,
    bookmarks: [],
    fileSize: data.fileSize,
    fileName: data.fileName,
  };
}

// Get all books for a user
export async function getBooks(userId: string): Promise<FirebaseBook[]> {
  const booksCollection = getBooksCollection(userId);
  const q = query(booksCollection, orderBy('createdAt', 'desc'));

  const snapshot = await getDocs(q);

  return snapshot.docs.map((doc) => {
    const data = doc.data();
    return {
      id: doc.id,
      userId: data.userId,
      title: data.title,
      fileType: data.fileType,
      storagePath: data.storagePath,
      downloadURL: data.downloadURL,
      createdAt: convertTimestamp(data.createdAt),
      totalPages: data.totalPages || 1,
      lastReadPage: data.lastReadPage || 1,
      bookmarks: data.bookmarks || [],
      fileSize: data.fileSize,
      fileName: data.fileName,
    };
  });
}

// Get a single book by ID
export async function getBook(userId: string, bookId: string): Promise<FirebaseBook | null> {
  const bookRef = getBookDoc(userId, bookId);
  const snapshot = await getDoc(bookRef);

  if (!snapshot.exists()) {
    return null;
  }

  const data = snapshot.data();
  return {
    id: snapshot.id,
    userId: data.userId,
    title: data.title,
    fileType: data.fileType,
    storagePath: data.storagePath,
    downloadURL: data.downloadURL,
    createdAt: convertTimestamp(data.createdAt),
    totalPages: data.totalPages || 1,
    lastReadPage: data.lastReadPage || 1,
    bookmarks: data.bookmarks || [],
    fileSize: data.fileSize,
    fileName: data.fileName,
  };
}

// Update a book
export async function updateBook(userId: string, bookId: string, data: UpdateBookData): Promise<void> {
  const bookRef = getBookDoc(userId, bookId);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await updateDoc(bookRef, data as any);
}

// Update reading progress (lastReadPage)
export async function updateReadingProgress(userId: string, bookId: string, page: number): Promise<void> {
  const bookRef = getBookDoc(userId, bookId);
  await updateDoc(bookRef, { lastReadPage: page });
}

// Toggle bookmark for a page
export async function toggleBookmark(userId: string, bookId: string, page: number): Promise<number[]> {
  const book = await getBook(userId, bookId);
  if (!book) throw new Error('Book not found');

  const bookmarks = book.bookmarks || [];
  const index = bookmarks.indexOf(page);

  let newBookmarks: number[];
  if (index === -1) {
    // Add bookmark
    newBookmarks = [...bookmarks, page].sort((a, b) => a - b);
  } else {
    // Remove bookmark
    newBookmarks = bookmarks.filter((b) => b !== page);
  }

  const bookRef = getBookDoc(userId, bookId);
  await updateDoc(bookRef, { bookmarks: newBookmarks });

  return newBookmarks;
}

// Delete a book
export async function deleteBook(userId: string, bookId: string): Promise<void> {
  const bookRef = getBookDoc(userId, bookId);
  await deleteDoc(bookRef);
}
