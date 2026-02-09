'use client';

import { useState, useEffect } from 'react';
import {
  ChevronLeft, ChevronRight, User, Mail, CreditCard,
  SkipForward, Volume2, EyeOff, Music2, Trophy, Sparkles,
  Trash2, Share2, Star, Mic, LogOut, LogIn, Cloud, RefreshCw, Check, AlertCircle, HardDrive
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { loadSettings, saveSettings, type AppSettings, DEFAULT_SETTINGS } from '@/lib/settings-store';
import { AutoSkipContentScreen } from './settings/AutoSkipContentScreen';
import { DailyGoalScreen } from './settings/DailyGoalScreen';
import { VoiceCommandsScreen } from './settings/VoiceCommandsScreen';
import { SubscriptionScreen } from './settings/SubscriptionScreen';
import { DeletedFilesScreen } from './settings/DeletedFilesScreen';
import { AuthModal } from './AuthModal';
import { useAuth } from '@/lib/firebase-auth';
import { useCloudSync } from '@/lib/use-cloud-sync';
import { getStorageUsage } from '@/lib/upload-storage';

type SettingsScreen = 'main' | 'auto-skip' | 'daily-goal' | 'voice-commands' | 'subscription' | 'deleted-files';

interface SettingsPageProps {
  onBack?: () => void;
}

export function SettingsPage({ onBack }: SettingsPageProps) {
  const [currentScreen, setCurrentScreen] = useState<SettingsScreen>('main');
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [storageUsage, setStorageUsage] = useState({ used: 0, limit: 5000000, percent: 0 });

  const { user, loading, isConfigured, signOut } = useAuth();
  const { syncStatus, lastSyncAt, syncError, isSyncAvailable, syncNow } = useCloudSync();

  // Load settings and storage usage on mount
  useEffect(() => {
    setSettings(loadSettings());
    setStorageUsage(getStorageUsage());
  }, []);

  // Update and persist a setting
  const updateSetting = <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
    const updated = { ...settings, [key]: value };
    setSettings(updated);
    saveSettings(updated);
  };

  // Handle back navigation
  const handleBack = () => {
    if (currentScreen !== 'main') {
      setCurrentScreen('main');
    } else if (onBack) {
      onBack();
    }
  };

  // Handle sign out
  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Sign out error:', error);
    }
  };

  // Share app
  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'LumiRead',
          text: 'Check out LumiRead - AI-Powered Reading App',
          url: window.location.origin,
        });
      } catch (err) {
        console.log('Share cancelled');
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.origin);
      alert('Link copied to clipboard!');
    }
  };

  // Review on app store (simulated)
  const handleReview = () => {
    alert('This would open the App Store review page');
  };

  // Format sync time
  const formatSyncTime = (date: Date): string => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins}m ago`;

    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;

    return date.toLocaleDateString();
  };

  // Format storage size
  const formatStorageSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  // Render sub-screens
  if (currentScreen === 'auto-skip') {
    return (
      <AutoSkipContentScreen
        settings={settings}
        onUpdateSetting={updateSetting}
        onBack={() => setCurrentScreen('main')}
      />
    );
  }

  if (currentScreen === 'daily-goal') {
    return (
      <DailyGoalScreen
        settings={settings}
        onUpdateSettings={(partial) => {
          const updated = { ...settings, ...partial };
          setSettings(updated);
          saveSettings(updated);
        }}
        onBack={() => setCurrentScreen('main')}
      />
    );
  }

  if (currentScreen === 'voice-commands') {
    return (
      <VoiceCommandsScreen
        settings={settings}
        onUpdateSetting={updateSetting}
        onBack={() => setCurrentScreen('main')}
      />
    );
  }

  if (currentScreen === 'subscription') {
    return (
      <SubscriptionScreen
        settings={settings}
        onBack={() => setCurrentScreen('main')}
      />
    );
  }

  if (currentScreen === 'deleted-files') {
    return (
      <DeletedFilesScreen
        onBack={() => setCurrentScreen('main')}
      />
    );
  }

  // Main Settings Screen
  return (
    <div className="flex-1 bg-zinc-50 dark:bg-zinc-950 overflow-y-auto">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800">
        <div className="flex items-center justify-between px-4 py-3">
          {onBack && (
            <button
              onClick={handleBack}
              className="p-2 -ml-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}
          <h1 className="text-lg font-semibold flex-1 text-center">Settings</h1>
          <div className="w-10" /> {/* Spacer for centering */}
        </div>
      </header>

      <div className="px-4 py-4 space-y-6">
        {/* App Logo */}
        <div className="flex justify-center py-2">
          <div className="w-20 h-20 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center">
            <Sparkles className="w-10 h-10 text-emerald-500" />
          </div>
        </div>

        {/* ============================================ */}
        {/* ACCOUNT SECTION */}
        {/* ============================================ */}
        <section className="bg-white dark:bg-zinc-900 rounded-2xl overflow-hidden">
          {user ? (
            <>
              {/* User Avatar and Name */}
              <div className="flex items-center gap-4 px-4 py-4 border-b border-zinc-100 dark:border-zinc-800">
                <div className="w-12 h-12 rounded-full bg-emerald-500 flex items-center justify-center text-white font-bold text-lg">
                  {user.email?.charAt(0).toUpperCase() || 'U'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{user.displayName || 'LumiRead User'}</p>
                  <p className="text-sm text-zinc-500 truncate">{user.email}</p>
                </div>
              </div>

              {/* Subscription */}
              <button
                onClick={() => setCurrentScreen('subscription')}
                className="w-full flex items-center justify-between px-4 py-4 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors border-b border-zinc-100 dark:border-zinc-800"
              >
                <div className="flex items-center gap-3">
                  <CreditCard className="w-5 h-5 text-zinc-400" />
                  <span className="text-sm font-medium">Subscription</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-zinc-500">{settings.subscription}</span>
                  <ChevronRight className="w-4 h-4 text-zinc-400" />
                </div>
              </button>

              {/* Sign Out */}
              <button
                onClick={handleSignOut}
                className="w-full flex items-center gap-3 px-4 py-4 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors text-red-500"
              >
                <LogOut className="w-5 h-5" />
                <span className="text-sm font-medium">Sign Out</span>
              </button>
            </>
          ) : (
            <>
              {/* Not signed in state */}
              <div className="flex items-center gap-4 px-4 py-4 border-b border-zinc-100 dark:border-zinc-800">
                <div className="w-12 h-12 rounded-full bg-zinc-200 dark:bg-zinc-700 flex items-center justify-center">
                  <User className="w-6 h-6 text-zinc-400" />
                </div>
                <div className="flex-1">
                  <p className="font-medium">Guest User</p>
                  <p className="text-sm text-zinc-500">
                    {isConfigured ? 'Sign in to sync your data' : 'Demo Mode'}
                  </p>
                </div>
              </div>

              {/* Sign In Button */}
              {isConfigured && (
                <button
                  onClick={() => setShowAuthModal(true)}
                  className="w-full flex items-center gap-3 px-4 py-4 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors text-emerald-600"
                >
                  <LogIn className="w-5 h-5" />
                  <span className="text-sm font-medium">Sign In or Create Account</span>
                </button>
              )}

              {/* Subscription */}
              <button
                onClick={() => setCurrentScreen('subscription')}
                className="w-full flex items-center justify-between px-4 py-4 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <CreditCard className="w-5 h-5 text-zinc-400" />
                  <span className="text-sm font-medium">Subscription</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-zinc-500">{settings.subscription}</span>
                  <ChevronRight className="w-4 h-4 text-zinc-400" />
                </div>
              </button>
            </>
          )}
        </section>

        {/* ============================================ */}
        {/* CLOUD SYNC SECTION */}
        {/* ============================================ */}
        {user && isSyncAvailable && (
          <section className="bg-white dark:bg-zinc-900 rounded-2xl overflow-hidden">
            <div className="flex items-center justify-between px-4 py-4">
              <div className="flex items-center gap-3">
                <Cloud className="w-5 h-5 text-zinc-400" />
                <div>
                  <p className="text-sm font-medium">Cloud Sync</p>
                  <p className="text-xs text-zinc-500">
                    {syncStatus === 'syncing' && 'Syncing...'}
                    {syncStatus === 'success' && lastSyncAt && `Last synced ${formatSyncTime(lastSyncAt)}`}
                    {syncStatus === 'error' && (syncError || 'Sync failed')}
                    {syncStatus === 'idle' && 'Sync your library across devices'}
                  </p>
                </div>
              </div>
              <button
                onClick={syncNow}
                disabled={syncStatus === 'syncing'}
                className={cn(
                  "p-2 rounded-full transition-colors",
                  syncStatus === 'syncing'
                    ? "bg-zinc-100 dark:bg-zinc-800"
                    : "hover:bg-zinc-100 dark:hover:bg-zinc-800"
                )}
              >
                {syncStatus === 'syncing' && <RefreshCw className="w-5 h-5 text-emerald-500 animate-spin" />}
                {syncStatus === 'success' && <Check className="w-5 h-5 text-emerald-500" />}
                {syncStatus === 'error' && <AlertCircle className="w-5 h-5 text-red-500" />}
                {syncStatus === 'idle' && <RefreshCw className="w-5 h-5 text-zinc-400" />}
              </button>
            </div>
          </section>
        )}

        {/* ============================================ */}
        {/* STORAGE SECTION */}
        {/* ============================================ */}
        <section className="bg-white dark:bg-zinc-900 rounded-2xl overflow-hidden">
          <div className="px-4 py-4">
            <div className="flex items-center gap-3 mb-3">
              <HardDrive className="w-5 h-5 text-zinc-400" />
              <div className="flex-1">
                <p className="text-sm font-medium">Local Storage</p>
                <p className="text-xs text-zinc-500">
                  {formatStorageSize(storageUsage.used)} of {formatStorageSize(storageUsage.limit)} used
                </p>
              </div>
              <span className={cn(
                "text-sm font-medium",
                storageUsage.percent > 80 ? "text-red-500" :
                storageUsage.percent > 60 ? "text-amber-500" : "text-emerald-500"
              )}>
                {storageUsage.percent}%
              </span>
            </div>
            <div className="h-2 bg-zinc-200 dark:bg-zinc-700 rounded-full overflow-hidden">
              <div
                className={cn(
                  "h-full rounded-full transition-all",
                  storageUsage.percent > 80 ? "bg-red-500" :
                  storageUsage.percent > 60 ? "bg-amber-500" : "bg-emerald-500"
                )}
                style={{ width: `${Math.min(storageUsage.percent, 100)}%` }}
              />
            </div>
            {storageUsage.percent > 80 && (
              <p className="text-xs text-red-500 mt-2">
                Storage nearly full. Delete some books to free up space.
              </p>
            )}
          </div>
        </section>

        {/* ============================================ */}
        {/* READING BEHAVIOR SECTION */}
        {/* ============================================ */}
        <section className="bg-white dark:bg-zinc-900 rounded-2xl overflow-hidden">
          {/* Auto Skip Content */}
          <button
            onClick={() => setCurrentScreen('auto-skip')}
            className="w-full flex items-center justify-between px-4 py-4 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors border-b border-zinc-100 dark:border-zinc-800"
          >
            <div className="flex items-center gap-3">
              <SkipForward className="w-5 h-5 text-zinc-400" />
              <div className="text-left">
                <p className="text-sm font-medium">Auto Skip Content</p>
                <p className="text-xs text-zinc-500">Headers, footers, citations etc.</p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-zinc-400" />
          </button>

          {/* Auto-Play Audio */}
          <ToggleRow
            icon={<Volume2 className="w-5 h-5 text-zinc-400" />}
            label="Auto-Play Audio"
            subtitle="Play file as soon as it opens"
            value={settings.autoPlayAudio}
            onChange={(v) => updateSetting('autoPlayAudio', v)}
          />

          {/* Auto-Hide Player */}
          <ToggleRow
            icon={<EyeOff className="w-5 h-5 text-zinc-400" />}
            label="Auto-Hide Player"
            value={settings.autoHidePlayer}
            onChange={(v) => updateSetting('autoHidePlayer', v)}
          />

          {/* Mix With Background Music */}
          <ToggleRow
            icon={<Music2 className="w-5 h-5 text-zinc-400" />}
            label="Mix With Background Music"
            subtitle="Don't pause audio from other apps"
            value={settings.mixBackgroundMusic}
            onChange={(v) => updateSetting('mixBackgroundMusic', v)}
            isLast
          />
        </section>

        {/* ============================================ */}
        {/* GOALS & FILES SECTION */}
        {/* ============================================ */}
        <section className="bg-white dark:bg-zinc-900 rounded-2xl overflow-hidden">
          {/* Daily Goal */}
          <button
            onClick={() => setCurrentScreen('daily-goal')}
            className="w-full flex items-center justify-between px-4 py-4 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors border-b border-zinc-100 dark:border-zinc-800"
          >
            <div className="flex items-center gap-3">
              <Trophy className="w-5 h-5 text-zinc-400" />
              <span className="text-sm font-medium">Daily Goal</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-zinc-500">{settings.dailyGoalMinutes} min</span>
              <ChevronRight className="w-4 h-4 text-zinc-400" />
            </div>
          </button>

          {/* Files Suggestions */}
          <ToggleRow
            icon={<Sparkles className="w-5 h-5 text-zinc-400" />}
            label="Files Suggestions"
            value={settings.filesSuggestions}
            onChange={(v) => updateSetting('filesSuggestions', v)}
            showInfo
          />

          {/* Deleted Files */}
          <button
            onClick={() => setCurrentScreen('deleted-files')}
            className="w-full flex items-center justify-between px-4 py-4 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <Trash2 className="w-5 h-5 text-zinc-400" />
              <span className="text-sm font-medium">Deleted Files</span>
            </div>
            <ChevronRight className="w-4 h-4 text-zinc-400" />
          </button>
        </section>

        {/* ============================================ */}
        {/* VOICE COMMANDS SECTION */}
        {/* ============================================ */}
        <section className="bg-white dark:bg-zinc-900 rounded-2xl overflow-hidden">
          <button
            onClick={() => setCurrentScreen('voice-commands')}
            className="w-full flex items-center justify-between px-4 py-4 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <Mic className="w-5 h-5 text-zinc-400" />
              <div className="text-left">
                <p className="text-sm font-medium">Voice Commands</p>
                <p className="text-xs text-zinc-500">Control playback with your voice</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className={cn(
                "text-xs px-2 py-0.5 rounded-full",
                settings.voiceCommandsEnabled
                  ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
                  : "bg-zinc-100 text-zinc-500 dark:bg-zinc-800"
              )}>
                {settings.voiceCommandsEnabled ? 'On' : 'Off'}
              </span>
              <ChevronRight className="w-4 h-4 text-zinc-400" />
            </div>
          </button>
        </section>

        {/* ============================================ */}
        {/* OTHER SECTION */}
        {/* ============================================ */}
        <section className="bg-white dark:bg-zinc-900 rounded-2xl overflow-hidden">
          {/* Share LumiRead */}
          <button
            onClick={handleShare}
            className="w-full flex items-center gap-3 px-4 py-4 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors border-b border-zinc-100 dark:border-zinc-800"
          >
            <Share2 className="w-5 h-5 text-zinc-400" />
            <span className="text-sm font-medium">Share LumiRead</span>
          </button>

          {/* Review */}
          <button
            onClick={handleReview}
            className="w-full flex items-center gap-3 px-4 py-4 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors"
          >
            <Star className="w-5 h-5 text-zinc-400" />
            <span className="text-sm font-medium">Review on the App Store</span>
          </button>
        </section>

        {/* Version */}
        <p className="text-center text-xs text-zinc-400 py-4">
          LumiRead v1.0.0
        </p>
      </div>

      {/* Auth Modal */}
      <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} />
    </div>
  );
}

// Toggle Row Component
function ToggleRow({
  icon,
  label,
  subtitle,
  value,
  onChange,
  isLast = false,
  showInfo = false,
}: {
  icon: React.ReactNode;
  label: string;
  subtitle?: string;
  value: boolean;
  onChange: (value: boolean) => void;
  isLast?: boolean;
  showInfo?: boolean;
}) {
  return (
    <button
      onClick={() => onChange(!value)}
      className={cn(
        "w-full flex items-center justify-between px-4 py-4 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors",
        !isLast && "border-b border-zinc-100 dark:border-zinc-800"
      )}
    >
      <div className="flex items-center gap-3">
        {icon}
        <div className="text-left">
          <div className="flex items-center gap-1">
            <p className="text-sm font-medium">{label}</p>
            {showInfo && (
              <span className="w-4 h-4 rounded-full border border-zinc-300 dark:border-zinc-600 text-[10px] flex items-center justify-center text-zinc-400">
                ?
              </span>
            )}
          </div>
          {subtitle && <p className="text-xs text-zinc-500">{subtitle}</p>}
        </div>
      </div>
      <div className={cn(
        "w-12 h-7 rounded-full transition-colors flex items-center px-1",
        value ? "bg-blue-500" : "bg-zinc-200 dark:bg-zinc-700"
      )}>
        <div className={cn(
          "w-5 h-5 rounded-full bg-white shadow-sm transition-transform",
          value && "translate-x-5"
        )} />
      </div>
    </button>
  );
}
