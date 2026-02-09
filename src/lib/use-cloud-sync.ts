'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from './firebase-auth';
import {
  isSyncAvailable,
  getSyncState,
  addSyncListener,
  performFullSync,
  saveBookAndSync,
  deleteBookAndSync,
  updateProgressAndSync,
  type SyncStatus,
} from './cloud-sync';
import type { UploadedBook } from './upload-types';

interface UseCloudSyncReturn {
  // Sync status
  syncStatus: SyncStatus;
  lastSyncAt: Date | null;
  syncError: string | null;
  isSyncAvailable: boolean;

  // Sync actions
  syncNow: () => Promise<void>;
  saveBook: (book: UploadedBook) => Promise<void>;
  deleteBook: (bookId: string) => Promise<void>;
  updateProgress: (bookId: string, progress: number, chapter?: number) => Promise<void>;
}

export function useCloudSync(): UseCloudSyncReturn {
  const { user } = useAuth();
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('idle');
  const [lastSyncAt, setLastSyncAt] = useState<Date | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);

  // Subscribe to sync state changes
  useEffect(() => {
    const unsubscribe = addSyncListener((state) => {
      setSyncStatus(state.status);
      setLastSyncAt(state.lastSyncAt);
      setSyncError(state.error);
    });

    // Initialize with current state
    const currentState = getSyncState();
    setSyncStatus(currentState.status);
    setLastSyncAt(currentState.lastSyncAt);
    setSyncError(currentState.error);

    return unsubscribe;
  }, []);

  // Auto-sync when user logs in
  useEffect(() => {
    if (user && isSyncAvailable()) {
      performFullSync(user.uid);
    }
  }, [user]);

  // Sync now
  const syncNow = useCallback(async () => {
    if (!user) return;
    await performFullSync(user.uid);
  }, [user]);

  // Save book with sync
  const saveBook = useCallback(async (book: UploadedBook) => {
    await saveBookAndSync(user?.uid || null, book);
  }, [user]);

  // Delete book with sync
  const deleteBook = useCallback(async (bookId: string) => {
    await deleteBookAndSync(user?.uid || null, bookId);
  }, [user]);

  // Update progress with sync
  const updateProgress = useCallback(async (bookId: string, progress: number, chapter?: number) => {
    await updateProgressAndSync(user?.uid || null, bookId, progress, chapter);
  }, [user]);

  return {
    syncStatus,
    lastSyncAt,
    syncError,
    isSyncAvailable: isSyncAvailable(),
    syncNow,
    saveBook,
    deleteBook,
    updateProgress,
  };
}
