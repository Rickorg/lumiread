'use client';

import { useState, useRef, useCallback } from 'react';
import {
  ChevronLeft, ChevronDown, Mic, Volume2, Check, Loader2,
  Play, Pause, SkipForward, SkipBack, BookOpen, Search, Bookmark
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  type AppSettings,
  parseVoiceCommand,
  SUPPORTED_COMMANDS,
  type VoiceCommandResult
} from '@/lib/settings-store';

interface VoiceCommandsScreenProps {
  settings: AppSettings;
  onUpdateSetting: <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => void;
  onBack: () => void;
}

const LANGUAGE_OPTIONS: AppSettings['commandLanguage'][] = ['English', 'French', 'Spanish'];
const ACTIVATION_MODES: { value: AppSettings['voiceActivationMode']; label: string; description: string }[] = [
  { value: 'hold-to-talk', label: 'Hold-to-Talk', description: 'Press and hold button to speak commands' },
  { value: 'wake-word', label: 'Wake Word', description: 'Hands-free activation with wake phrase' },
];

export function VoiceCommandsScreen({
  settings,
  onUpdateSetting,
  onBack
}: VoiceCommandsScreenProps) {
  const [showLanguageDropdown, setShowLanguageDropdown] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingProgress, setRecordingProgress] = useState(0);
  const [testResult, setTestResult] = useState<{ transcript: string; command: VoiceCommandResult } | null>(null);
  const recordingTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Test command recording simulation
  const handleTestCommand = useCallback(() => {
    setIsRecording(true);
    setTestResult(null);
    setRecordingProgress(0);

    // Simulate 3 second recording
    const startTime = Date.now();
    const updateProgress = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / 3000, 1);
      setRecordingProgress(progress);

      if (progress < 1) {
        recordingTimerRef.current = setTimeout(updateProgress, 50);
      } else {
        // Recording complete - simulate recognition
        setIsRecording(false);

        // Simulate a random recognized command
        const testPhrases = [
          'play',
          'pause',
          'next chapter',
          'speed up',
          'bookmark this',
          'open library',
          'search for atomic habits',
        ];
        const randomPhrase = testPhrases[Math.floor(Math.random() * testPhrases.length)];
        const command = parseVoiceCommand(randomPhrase);

        setTestResult({ transcript: randomPhrase, command });
      }
    };

    updateProgress();
  }, []);

  // Cancel recording
  const cancelRecording = () => {
    if (recordingTimerRef.current) {
      clearTimeout(recordingTimerRef.current);
    }
    setIsRecording(false);
    setRecordingProgress(0);
  };

  return (
    <div className="flex-1 bg-zinc-50 dark:bg-zinc-950 overflow-y-auto">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800">
        <div className="flex items-center px-4 py-3">
          <button
            onClick={onBack}
            className="p-2 -ml-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <h1 className="text-lg font-semibold flex-1 text-center pr-10">Voice Commands</h1>
        </div>
      </header>

      <div className="px-4 py-4 space-y-4">
        {/* Main Toggle */}
        <div className="bg-white dark:bg-zinc-900 rounded-2xl overflow-hidden">
          <button
            onClick={() => onUpdateSetting('voiceCommandsEnabled', !settings.voiceCommandsEnabled)}
            className="w-full flex items-center justify-between px-4 py-4"
          >
            <div className="flex items-center gap-3">
              <div className={cn(
                "w-10 h-10 rounded-xl flex items-center justify-center",
                settings.voiceCommandsEnabled
                  ? "bg-emerald-100 dark:bg-emerald-900/30"
                  : "bg-zinc-100 dark:bg-zinc-800"
              )}>
                <Mic className={cn(
                  "w-5 h-5",
                  settings.voiceCommandsEnabled ? "text-emerald-600" : "text-zinc-400"
                )} />
              </div>
              <div className="text-left">
                <p className="text-sm font-medium">Enable Voice Commands</p>
                <p className="text-xs text-zinc-500">Control playback with your voice</p>
              </div>
            </div>
            <div className={cn(
              "w-12 h-7 rounded-full transition-colors flex items-center px-1",
              settings.voiceCommandsEnabled ? "bg-emerald-500" : "bg-zinc-200 dark:bg-zinc-700"
            )}>
              <div className={cn(
                "w-5 h-5 rounded-full bg-white shadow-sm transition-transform",
                settings.voiceCommandsEnabled && "translate-x-5"
              )} />
            </div>
          </button>
        </div>

        {/* Voice Command Settings (only shown when enabled) */}
        {settings.voiceCommandsEnabled && (
          <>
            {/* Activation Mode */}
            <div className="bg-white dark:bg-zinc-900 rounded-2xl overflow-hidden">
              <div className="px-4 py-3 border-b border-zinc-100 dark:border-zinc-800">
                <p className="text-sm font-medium text-zinc-500">Activation Mode</p>
              </div>
              {ACTIVATION_MODES.map((mode, index) => (
                <button
                  key={mode.value}
                  onClick={() => onUpdateSetting('voiceActivationMode', mode.value)}
                  className={cn(
                    "w-full flex items-center justify-between px-4 py-4",
                    index < ACTIVATION_MODES.length - 1 && "border-b border-zinc-100 dark:border-zinc-800"
                  )}
                >
                  <div className="text-left">
                    <p className="text-sm font-medium">{mode.label}</p>
                    <p className="text-xs text-zinc-500">{mode.description}</p>
                  </div>
                  <div className={cn(
                    "w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors",
                    settings.voiceActivationMode === mode.value
                      ? "border-emerald-500 bg-emerald-500"
                      : "border-zinc-300 dark:border-zinc-600"
                  )}>
                    {settings.voiceActivationMode === mode.value && (
                      <div className="w-2 h-2 rounded-full bg-white" />
                    )}
                  </div>
                </button>
              ))}
            </div>

            {/* Wake Word Settings (only shown when wake-word mode) */}
            {settings.voiceActivationMode === 'wake-word' && (
              <div className="bg-white dark:bg-zinc-900 rounded-2xl overflow-hidden">
                <div className="px-4 py-4 border-b border-zinc-100 dark:border-zinc-800">
                  <label className="text-sm font-medium text-zinc-500 block mb-2">Wake Phrase</label>
                  <Input
                    value={settings.wakePhrase}
                    onChange={(e) => onUpdateSetting('wakePhrase', e.target.value)}
                    placeholder="Hey LumiRead"
                    className="bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700"
                  />
                </div>

                <div className="px-4 py-4">
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm font-medium">Sensitivity</label>
                    <span className="text-sm text-zinc-500">{settings.wakeSensitivity}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={settings.wakeSensitivity}
                    onChange={(e) => onUpdateSetting('wakeSensitivity', parseInt(e.target.value))}
                    className="w-full h-2 bg-zinc-200 dark:bg-zinc-700 rounded-full appearance-none cursor-pointer accent-emerald-500"
                  />
                  <div className="flex justify-between text-xs text-zinc-400 mt-1">
                    <span>Low</span>
                    <span>High</span>
                  </div>
                </div>
              </div>
            )}

            {/* Language Selection */}
            <div className="bg-white dark:bg-zinc-900 rounded-2xl overflow-hidden relative">
              <button
                onClick={() => setShowLanguageDropdown(!showLanguageDropdown)}
                className="w-full flex items-center justify-between px-4 py-4"
              >
                <span className="text-sm font-medium">Command Language</span>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-zinc-500">{settings.commandLanguage}</span>
                  <ChevronDown className={cn(
                    "w-4 h-4 text-zinc-400 transition-transform",
                    showLanguageDropdown && "rotate-180"
                  )} />
                </div>
              </button>

              {showLanguageDropdown && (
                <div className="absolute right-4 top-full mt-1 z-20 bg-white dark:bg-zinc-900 rounded-xl shadow-xl border border-zinc-200 dark:border-zinc-800 py-1 w-40">
                  {LANGUAGE_OPTIONS.map((lang) => (
                    <button
                      key={lang}
                      onClick={() => {
                        onUpdateSetting('commandLanguage', lang);
                        setShowLanguageDropdown(false);
                      }}
                      className={cn(
                        "w-full flex items-center justify-between px-4 py-2 text-sm hover:bg-zinc-50 dark:hover:bg-zinc-800",
                        settings.commandLanguage === lang && "text-emerald-600"
                      )}
                    >
                      {lang}
                      {settings.commandLanguage === lang && <Check className="w-4 h-4" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Confirmation Sound */}
            <div className="bg-white dark:bg-zinc-900 rounded-2xl overflow-hidden">
              <button
                onClick={() => onUpdateSetting('confirmSound', !settings.confirmSound)}
                className="w-full flex items-center justify-between px-4 py-4"
              >
                <div className="flex items-center gap-3">
                  <Volume2 className="w-5 h-5 text-zinc-400" />
                  <div className="text-left">
                    <p className="text-sm font-medium">Play confirmation sound</p>
                    <p className="text-xs text-zinc-500">Audio feedback when command is recognized</p>
                  </div>
                </div>
                <div className={cn(
                  "w-12 h-7 rounded-full transition-colors flex items-center px-1",
                  settings.confirmSound ? "bg-emerald-500" : "bg-zinc-200 dark:bg-zinc-700"
                )}>
                  <div className={cn(
                    "w-5 h-5 rounded-full bg-white shadow-sm transition-transform",
                    settings.confirmSound && "translate-x-5"
                  )} />
                </div>
              </button>
            </div>

            {/* Test Command */}
            <div className="bg-white dark:bg-zinc-900 rounded-2xl overflow-hidden p-4">
              <p className="text-sm font-medium mb-3">Test Command</p>

              {isRecording ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-center gap-3 py-4">
                    <div className="w-16 h-16 rounded-full bg-red-500 flex items-center justify-center animate-pulse">
                      <Mic className="w-8 h-8 text-white" />
                    </div>
                  </div>
                  <div className="h-2 bg-zinc-200 dark:bg-zinc-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-red-500 transition-all duration-100"
                      style={{ width: `${recordingProgress * 100}%` }}
                    />
                  </div>
                  <p className="text-sm text-center text-zinc-500">Listening...</p>
                  <Button
                    variant="outline"
                    onClick={cancelRecording}
                    className="w-full"
                  >
                    Cancel
                  </Button>
                </div>
              ) : testResult ? (
                <div className="space-y-3">
                  <div className={cn(
                    "p-4 rounded-xl",
                    testResult.command.type !== 'unknown'
                      ? "bg-emerald-50 dark:bg-emerald-900/20"
                      : "bg-amber-50 dark:bg-amber-900/20"
                  )}>
                    <p className="text-sm font-medium mb-1">Recognized:</p>
                    <p className="text-lg font-semibold">"{testResult.transcript}"</p>
                    <p className={cn(
                      "text-sm mt-2",
                      testResult.command.type !== 'unknown'
                        ? "text-emerald-600"
                        : "text-amber-600"
                    )}>
                      {testResult.command.type !== 'unknown'
                        ? `✓ Command: ${testResult.command.action}`
                        : '✗ Command not recognized'
                      }
                    </p>
                  </div>
                  <Button
                    onClick={handleTestCommand}
                    className="w-full bg-emerald-500 hover:bg-emerald-600"
                  >
                    <Mic className="w-4 h-4 mr-2" />
                    Try Again
                  </Button>
                </div>
              ) : (
                <Button
                  onClick={handleTestCommand}
                  className="w-full bg-emerald-500 hover:bg-emerald-600"
                >
                  <Mic className="w-4 h-4 mr-2" />
                  Test Command (3 seconds)
                </Button>
              )}
            </div>

            {/* Supported Commands */}
            <div className="bg-white dark:bg-zinc-900 rounded-2xl overflow-hidden">
              <div className="px-4 py-3 border-b border-zinc-100 dark:border-zinc-800">
                <p className="text-sm font-medium text-zinc-500">Supported Commands</p>
              </div>
              <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {SUPPORTED_COMMANDS.map((cmd, index) => (
                  <div key={index} className="px-4 py-3 flex items-start gap-3">
                    <CommandIcon type={cmd.action} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-emerald-600">{cmd.phrase}</p>
                      <p className="text-xs text-zinc-500">{cmd.action}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* Bottom spacing */}
        <div className="h-8" />
      </div>

      {/* Click outside to close dropdown */}
      {showLanguageDropdown && (
        <div
          className="fixed inset-0 z-10"
          onClick={() => setShowLanguageDropdown(false)}
        />
      )}
    </div>
  );
}

// Command icon helper
function CommandIcon({ type }: { type: string }) {
  const iconClass = "w-4 h-4 text-zinc-400";

  if (type.includes('Start') || type.includes('audio')) return <Play className={iconClass} />;
  if (type.includes('Pause')) return <Pause className={iconClass} />;
  if (type.includes('next') || type.includes('Forward')) return <SkipForward className={iconClass} />;
  if (type.includes('previous') || type.includes('Back') || type.includes('Rewind')) return <SkipBack className={iconClass} />;
  if (type.includes('chapter') || type.includes('Jump')) return <BookOpen className={iconClass} />;
  if (type.includes('search') || type.includes('query')) return <Search className={iconClass} />;
  if (type.includes('bookmark') || type.includes('Bookmark')) return <Bookmark className={iconClass} />;
  if (type.includes('volume') || type.includes('Volume')) return <Volume2 className={iconClass} />;
  if (type.includes('speed')) return <span className="text-xs text-zinc-400 font-mono">1.5x</span>;
  if (type.includes('library')) return <BookOpen className={iconClass} />;

  return <Mic className={iconClass} />;
}
