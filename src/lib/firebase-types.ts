// Firebase book types for Firestore

export interface FirebaseBook {
  id: string;
  userId: string;
  title: string;
  fileType: 'pdf' | 'txt';
  storagePath: string;
  downloadURL: string;
  createdAt: Date;
  totalPages: number;
  lastReadPage: number;
  bookmarks: number[];
  fileSize?: number;
  fileName?: string;
}

// Data to create a new book (without id and some fields that are set automatically)
export interface CreateBookData {
  title: string;
  fileType: 'pdf' | 'txt';
  storagePath: string;
  downloadURL: string;
  totalPages: number;
  fileSize?: number;
  fileName?: string;
}

// Data to update book (partial)
export interface UpdateBookData {
  title?: string;
  lastReadPage?: number;
  bookmarks?: number[];
  totalPages?: number;
}

// Reading progress update
export interface ReadingProgressUpdate {
  lastReadPage: number;
}

// Bookmark update
export interface BookmarkUpdate {
  bookmarks: number[];
}
