// LUMIREAD — UPLOADED FILE TYPES

export type UploadedFileType = 'pdf' | 'epub' | 'txt' | 'docx' | 'html' | 'typed';
export type ContentSource = 'upload' | 'typed' | 'scan' | 'link';

export interface BookChapter {
  title: string;
  content: string;
  startPage?: number;
}

export interface UploadedBook {
  id: string;
  title: string;
  author: string;
  cover?: string;
  fileType: UploadedFileType;
  fileName: string;
  fileSize: number;
  content: string;
  chapters?: BookChapter[];
  uploadedAt: Date;
  lastReadAt?: Date;
  readingProgress: number;
  totalPages?: number;
  currentPage?: number;
  currentChapter?: number;
  wordCount?: number;
  estimatedReadTime?: number;
  isFavorite: boolean;
  source?: ContentSource; // How the content was added
}

export interface UploadProgress {
  fileName: string;
  progress: number;
  status: 'uploading' | 'processing' | 'complete' | 'error';
  error?: string;
}

export function generateId(): string {
  return `upload-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${Number.parseFloat((bytes / (k ** i)).toFixed(1))} ${sizes[i]}`;
}

export function getFileType(fileName: string): UploadedFileType | null {
  const ext = fileName.split('.').pop()?.toLowerCase();
  switch (ext) {
    case 'pdf': return 'pdf';
    case 'epub': return 'epub';
    case 'txt': return 'txt';
    case 'docx': return 'docx';
    case 'html': case 'htm': return 'html';
    default: return null;
  }
}

export function getFileTypeLabel(type: UploadedFileType): string {
  const labels: Record<UploadedFileType, string> = {
    pdf: 'PDF Document',
    epub: 'EPUB eBook',
    txt: 'Plain Text',
    docx: 'Word Document',
    html: 'HTML Document',
    typed: 'Typed Text',
  };
  return labels[type];
}

export function getFileTypeIcon(type: UploadedFileType): string {
  const icons: Record<UploadedFileType, string> = {
    pdf: '📕',
    epub: '📖',
    txt: '📄',
    docx: '📝',
    html: '🌐',
    typed: '✏️',
  };
  return icons[type];
}

export function estimateReadTime(wordCount: number): number {
  // Average reading speed: 250 words per minute
  return Math.ceil(wordCount / 250);
}

export function extractTitle(fileName: string): string {
  // Remove extension and clean up the name
  const name = fileName.replace(/\.[^/.]+$/, '');
  return name
    .replace(/[-_]/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}
