// Folder Storage for Library Organization

export interface Folder {
  id: string;
  name: string;
  color: string;
  icon: string;
  createdAt: Date;
  updatedAt: Date;
  bookIds: string[];
  parentId: string | null; // For nested folders
}

const FOLDERS_STORAGE_KEY = 'lumiread_folders';

// Default folder colors
export const FOLDER_COLORS = [
  '#ef4444', // red
  '#f97316', // orange
  '#eab308', // yellow
  '#22c55e', // green
  '#14b8a6', // teal
  '#3b82f6', // blue
  '#8b5cf6', // violet
  '#ec4899', // pink
  '#6b7280', // gray
];

// Default folder icons
export const FOLDER_ICONS = [
  'folder',
  'book',
  'star',
  'heart',
  'bookmark',
  'briefcase',
  'graduation-cap',
  'lightbulb',
  'music',
  'film',
];

// Generate unique ID
function generateId(): string {
  return `folder_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

// Get all folders
export function getFolders(): Folder[] {
  if (typeof window === 'undefined') return [];

  const stored = localStorage.getItem(FOLDERS_STORAGE_KEY);
  if (!stored) return [];

  try {
    const folders = JSON.parse(stored);
    return folders.map((f: Folder) => ({
      ...f,
      createdAt: new Date(f.createdAt),
      updatedAt: new Date(f.updatedAt),
    }));
  } catch {
    return [];
  }
}

// Save folders
function saveFolders(folders: Folder[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(FOLDERS_STORAGE_KEY, JSON.stringify(folders));
}

// Create a new folder
export function createFolder(name: string, color?: string, icon?: string): Folder {
  const folders = getFolders();

  const newFolder: Folder = {
    id: generateId(),
    name,
    color: color || FOLDER_COLORS[Math.floor(Math.random() * FOLDER_COLORS.length)],
    icon: icon || 'folder',
    createdAt: new Date(),
    updatedAt: new Date(),
    bookIds: [],
    parentId: null,
  };

  folders.push(newFolder);
  saveFolders(folders);

  return newFolder;
}

// Update folder
export function updateFolder(id: string, updates: Partial<Pick<Folder, 'name' | 'color' | 'icon' | 'parentId'>>): Folder | null {
  const folders = getFolders();
  const index = folders.findIndex(f => f.id === id);

  if (index === -1) return null;

  folders[index] = {
    ...folders[index],
    ...updates,
    updatedAt: new Date(),
  };

  saveFolders(folders);
  return folders[index];
}

// Delete folder
export function deleteFolder(id: string): boolean {
  const folders = getFolders();
  const filtered = folders.filter(f => f.id !== id);

  if (filtered.length === folders.length) return false;

  // Also remove this folder as parent from any child folders
  const updatedFolders = filtered.map(f => ({
    ...f,
    parentId: f.parentId === id ? null : f.parentId,
  }));

  saveFolders(updatedFolders);
  return true;
}

// Add book to folder
export function addBookToFolder(folderId: string, bookId: string): boolean {
  const folders = getFolders();
  const folder = folders.find(f => f.id === folderId);

  if (!folder) return false;
  if (folder.bookIds.includes(bookId)) return true; // Already in folder

  folder.bookIds.push(bookId);
  folder.updatedAt = new Date();

  saveFolders(folders);
  return true;
}

// Remove book from folder
export function removeBookFromFolder(folderId: string, bookId: string): boolean {
  const folders = getFolders();
  const folder = folders.find(f => f.id === folderId);

  if (!folder) return false;

  folder.bookIds = folder.bookIds.filter(id => id !== bookId);
  folder.updatedAt = new Date();

  saveFolders(folders);
  return true;
}

// Get folder by ID
export function getFolder(id: string): Folder | null {
  const folders = getFolders();
  return folders.find(f => f.id === id) || null;
}

// Get folders containing a book
export function getFoldersForBook(bookId: string): Folder[] {
  const folders = getFolders();
  return folders.filter(f => f.bookIds.includes(bookId));
}

// Get root folders (no parent)
export function getRootFolders(): Folder[] {
  const folders = getFolders();
  return folders.filter(f => f.parentId === null);
}

// Get child folders
export function getChildFolders(parentId: string): Folder[] {
  const folders = getFolders();
  return folders.filter(f => f.parentId === parentId);
}

// Move book to folder (removes from other folders)
export function moveBookToFolder(bookId: string, targetFolderId: string | null): void {
  const folders = getFolders();

  // Remove book from all folders
  for (const folder of folders) {
    folder.bookIds = folder.bookIds.filter(id => id !== bookId);
  }

  // Add to target folder if specified
  if (targetFolderId) {
    const targetFolder = folders.find(f => f.id === targetFolderId);
    if (targetFolder) {
      targetFolder.bookIds.push(bookId);
      targetFolder.updatedAt = new Date();
    }
  }

  saveFolders(folders);
}

// Get books not in any folder
export function getUnfiledBookIds(allBookIds: string[]): string[] {
  const folders = getFolders();
  const filedBookIds = new Set(folders.flatMap(f => f.bookIds));
  return allBookIds.filter(id => !filedBookIds.has(id));
}
