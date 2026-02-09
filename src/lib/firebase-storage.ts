// Firebase Storage operations for file uploads

import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { storage, isFirebaseConfigured } from './firebase';

// Check if Firebase Storage is available
function ensureStorage() {
  if (!isFirebaseConfigured || !storage) {
    throw new Error('Firebase Storage is not configured');
  }
  return storage;
}

// Generate a unique book ID
export function generateBookId(): string {
  return `book_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

// Get the storage path for a book file
export function getBookStoragePath(userId: string, bookId: string, fileName: string): string {
  return `users/${userId}/books/${bookId}/${fileName}`;
}

// Upload a book file to Firebase Storage
export async function uploadBookFile(
  userId: string,
  bookId: string,
  file: File
): Promise<{ storagePath: string; downloadURL: string }> {
  const firebaseStorage = ensureStorage();
  const storagePath = getBookStoragePath(userId, bookId, file.name);
  const storageRef = ref(firebaseStorage, storagePath);

  // Upload the file
  await uploadBytes(storageRef, file);

  // Get the download URL
  const downloadURL = await getDownloadURL(storageRef);

  return { storagePath, downloadURL };
}

// Delete a book file from Firebase Storage
export async function deleteBookFile(storagePath: string): Promise<void> {
  const firebaseStorage = ensureStorage();
  const storageRef = ref(firebaseStorage, storagePath);
  try {
    await deleteObject(storageRef);
  } catch (error) {
    // File might not exist, log but don't throw
    console.warn('Error deleting file from storage:', error);
  }
}

// Get file type from file extension
export function getFileType(fileName: string): 'pdf' | 'txt' | null {
  const ext = fileName.split('.').pop()?.toLowerCase();
  if (ext === 'pdf') return 'pdf';
  if (ext === 'txt') return 'txt';
  return null;
}

// Validate file type
export function isValidFileType(file: File): boolean {
  const fileType = getFileType(file.name);
  return fileType !== null;
}

// Get file size in a readable format
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${Number.parseFloat((bytes / k ** i).toFixed(2))} ${sizes[i]}`;
}
