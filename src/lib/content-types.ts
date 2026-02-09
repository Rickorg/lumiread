// LUMIREAD — CONTENT INPUT TYPES

export type ContentSource = 'upload' | 'scan' | 'typed' | 'purchased' | 'free-library';
export type ContentFormat = 'pdf' | 'epub' | 'txt' | 'doc' | 'docx' | 'scan' | 'text';
export type ContentStatus = 'processing' | 'ready' | 'error';

export interface ContentItem {
  id: string;
  title: string;
  author?: string;
  source: ContentSource;
  format: ContentFormat;
  status: ContentStatus;
  content: string; // The actual text content
  rawContent?: string; // Original before processing
  cover?: string;

  // Metadata
  language: string;
  languageDetected?: boolean;
  wordCount: number;
  estimatedReadingMinutes: number;
  estimatedListeningMinutes: number;
  pageCount?: number;

  // Timestamps
  createdAt: Date;
  lastOpenedAt?: Date;
  lastModifiedAt?: Date;

  // Reading progress
  progress: number; // 0-100
  currentPosition?: number; // Character index
  bookmarks: Bookmark[];
  highlights: Highlight[];
  notes: Note[];

  // For scanned content
  scanPages?: ScanPage[];

  // For uploaded files
  originalFileName?: string;
  fileSize?: number;

  // Tags for organization
  tags: string[];
  isFavorite: boolean;
}

export interface Bookmark {
  id: string;
  position: number;
  label?: string;
  createdAt: Date;
}

export interface Highlight {
  id: string;
  startPosition: number;
  endPosition: number;
  text: string;
  color: string;
  note?: string;
  createdAt: Date;
}

export interface Note {
  id: string;
  position?: number;
  content: string;
  createdAt: Date;
}

export interface ScanPage {
  id: string;
  pageNumber: number;
  imageData?: string; // Base64 or URL
  extractedText: string;
  confidence: number; // OCR confidence 0-1
  createdAt: Date;
}

// Content processing result
export interface ProcessingResult {
  success: boolean;
  content?: string;
  metadata?: {
    title?: string;
    author?: string;
    language?: string;
    wordCount?: number;
    pageCount?: number;
  };
  error?: string;
}

// Reading session for tracking
export interface ReadingSession {
  id: string;
  contentId: string;
  startedAt: Date;
  endedAt?: Date;
  startPosition: number;
  endPosition: number;
  duration: number; // minutes
}

// Content library state
export interface ContentLibraryState {
  items: ContentItem[];
  currentlyReading?: string; // contentId
  recentlyOpened: string[]; // contentIds
  favorites: string[]; // contentIds
}

// Filters for library view
export interface ContentFilters {
  search: string;
  sources: ContentSource[];
  formats: ContentFormat[];
  languages: string[];
  showFavoritesOnly: boolean;
  sortBy: 'title' | 'date-added' | 'last-opened' | 'progress';
  sortOrder: 'asc' | 'desc';
}

export const DEFAULT_CONTENT_FILTERS: ContentFilters = {
  search: '',
  sources: [],
  formats: [],
  languages: [],
  showFavoritesOnly: false,
  sortBy: 'last-opened',
  sortOrder: 'desc'
};

// Language detection result
export interface LanguageDetectionResult {
  language: string;
  confidence: number;
  alternatives?: { language: string; confidence: number }[];
}

// Supported languages
export const SUPPORTED_LANGUAGES = [
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'es', name: 'Spanish', flag: '🇪🇸' },
  { code: 'fr', name: 'French', flag: '🇫🇷' },
  { code: 'de', name: 'German', flag: '🇩🇪' },
  { code: 'it', name: 'Italian', flag: '🇮🇹' },
  { code: 'pt', name: 'Portuguese', flag: '🇧🇷' },
  { code: 'zh', name: 'Chinese', flag: '🇨🇳' },
  { code: 'ja', name: 'Japanese', flag: '🇯🇵' },
  { code: 'ko', name: 'Korean', flag: '🇰🇷' },
  { code: 'ar', name: 'Arabic', flag: '🇸🇦' },
  { code: 'ru', name: 'Russian', flag: '🇷🇺' },
  { code: 'hi', name: 'Hindi', flag: '🇮🇳' },
] as const;

// Helper functions
export function getSourceLabel(source: ContentSource): string {
  switch (source) {
    case 'upload': return 'Uploaded';
    case 'scan': return 'Scanned';
    case 'typed': return 'Typed';
    case 'purchased': return 'Purchased';
    case 'free-library': return 'Free Library';
  }
}

export function getSourceIcon(source: ContentSource): string {
  switch (source) {
    case 'upload': return '📤';
    case 'scan': return '📷';
    case 'typed': return '✍️';
    case 'purchased': return '🛒';
    case 'free-library': return '📚';
  }
}

export function getFormatLabel(format: ContentFormat): string {
  switch (format) {
    case 'pdf': return 'PDF';
    case 'epub': return 'EPUB';
    case 'txt': return 'Text';
    case 'doc': return 'DOC';
    case 'docx': return 'DOCX';
    case 'scan': return 'Scan';
    case 'text': return 'Text';
  }
}

export function estimateReadingTime(wordCount: number): number {
  // Average reading speed: 200-250 words per minute
  return Math.ceil(wordCount / 225);
}

export function estimateListeningTime(wordCount: number): number {
  // Average speaking speed: 150-160 words per minute
  return Math.ceil(wordCount / 155);
}

export function generateContentId(): string {
  return `content-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}
