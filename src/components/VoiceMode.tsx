'use client';

import { useState, useEffect, useCallback } from 'react';
import { Mic, MicOff, X, Volume2, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface VoiceModeProps {
  isOpen: boolean;
  onClose: () => void;
  onCommand: (command: VoiceCommand) => void;
}

export type VoiceCommand = {
  type: 'navigate' | 'search' | 'playback' | 'settings' | 'reader';
  action: string;
  params?: Record<string, string>;
};

type ListeningState = 'idle' | 'listening' | 'processing' | 'result';

// Suggestion chips for quick actions
const SUGGESTION_CHIPS = [
  { label: 'Go to Library', command: { type: 'navigate', action: 'library' } as VoiceCommand },
  { label: 'Search for...', command: { type: 'search', action: 'open' } as VoiceCommand },
  { label: 'Open my last book', command: { type: 'navigate', action: 'last-book' } as VoiceCommand },
  { label: 'Start reading', command: { type: 'playback', action: 'play' } as VoiceCommand },
  { label: 'Pause', command: { type: 'playback', action: 'pause' } as VoiceCommand },
  { label: 'Change speed', command: { type: 'settings', action: 'speed' } as VoiceCommand },
  { label: 'Table of contents', command: { type: 'reader', action: 'toc' } as VoiceCommand },
  { label: 'Go to Home', command: { type: 'navigate', action: 'home' } as VoiceCommand },
];

// Simulated voice command parsing
function parseVoiceCommand(transcript: string): VoiceCommand | null {
  const text = transcript.toLowerCase();

  // Navigation commands
  if (text.includes('go to home') || text.includes('open home')) {
    return { type: 'navigate', action: 'home' };
  }
  if (text.includes('go to library') || text.includes('open library') || text.includes('my library')) {
    return { type: 'navigate', action: 'library' };
  }
  if (text.includes('go to books') || text.includes('open books') || text.includes('bookstore')) {
    return { type: 'navigate', action: 'books' };
  }
  if (text.includes('open reader') || text.includes('go to reader')) {
    return { type: 'navigate', action: 'reader' };
  }
  if (text.includes('last book') || text.includes('continue reading') || text.includes('resume')) {
    return { type: 'navigate', action: 'last-book' };
  }

  // Search commands
  if (text.includes('search for') || text.includes('find book') || text.includes('look for')) {
    const searchTermMatch = text.match(/search for (.+)|find book (.+)|look for (.+)/);
    const searchTerm = searchTermMatch?.[1] || searchTermMatch?.[2] || searchTermMatch?.[3] || '';
    return { type: 'search', action: 'query', params: { query: searchTerm.trim() } };
  }

  // Playback commands
  if (text.includes('start reading') || text.includes('play') || text.includes('start listening')) {
    return { type: 'playback', action: 'play' };
  }
  if (text.includes('pause') || text.includes('stop')) {
    return { type: 'playback', action: 'pause' };
  }
  if (text.includes('speed up') || text.includes('faster')) {
    return { type: 'playback', action: 'speed-up' };
  }
  if (text.includes('slow down') || text.includes('slower')) {
    return { type: 'playback', action: 'slow-down' };
  }
  if (text.includes('skip forward') || text.includes('next')) {
    return { type: 'playback', action: 'skip-forward' };
  }
  if (text.includes('skip back') || text.includes('go back') || text.includes('rewind')) {
    return { type: 'playback', action: 'skip-back' };
  }

  // Reader commands
  if (text.includes('table of contents') || text.includes('chapters')) {
    return { type: 'reader', action: 'toc' };
  }
  if (text.includes('go to chapter') || text.includes('open chapter')) {
    const chapterMatch = text.match(/chapter (\d+|one|two|three|four|five|six|seven|eight|nine|ten)/);
    return { type: 'reader', action: 'goto-chapter', params: { chapter: chapterMatch?.[1] || '1' } };
  }
  if (text.includes('go to page') || text.includes('page number')) {
    const pageMatch = text.match(/page (\d+)/);
    return { type: 'reader', action: 'goto-page', params: { page: pageMatch?.[1] || '1' } };
  }

  // Settings commands
  if (text.includes('change language') || text.includes('switch language')) {
    return { type: 'settings', action: 'language' };
  }
  if (text.includes('change voice') || text.includes('switch voice')) {
    return { type: 'settings', action: 'voice' };
  }
  if (text.includes('change speed') || text.includes('reading speed')) {
    return { type: 'settings', action: 'speed' };
  }

  return null;
}

export function VoiceMode({ isOpen, onClose, onCommand }: VoiceModeProps) {
  const [listeningState, setListeningState] = useState<ListeningState>('idle');
  const [transcript, setTranscript] = useState('');
  const [isHolding, setIsHolding] = useState(false);
  const [parsedCommand, setParsedCommand] = useState<VoiceCommand | null>(null);

  // Simulated voice recognition (in real app, use Web Speech API)
  const startListening = useCallback(() => {
    setListeningState('listening');
    setTranscript('');
    setParsedCommand(null);
  }, []);

  const stopListening = useCallback(() => {
    if (listeningState === 'listening') {
      setListeningState('processing');

      // Simulate processing and getting a result
      setTimeout(() => {
        // Simulated transcript - in real app this comes from Speech Recognition
        const simulatedTranscripts = [
          'Go to library',
          'Search for Atomic Habits',
          'Start reading',
          'Open table of contents',
          'Change speed',
        ];
        const randomTranscript = simulatedTranscripts[Math.floor(Math.random() * simulatedTranscripts.length)];
        setTranscript(randomTranscript);

        const command = parseVoiceCommand(randomTranscript);
        setParsedCommand(command);
        setListeningState('result');

        // Auto-execute command after short delay
        if (command) {
          setTimeout(() => {
            onCommand(command);
            onClose();
          }, 1500);
        }
      }, 1000);
    }
  }, [listeningState, onCommand, onClose]);

  // Handle push-to-talk
  const handleMicMouseDown = () => {
    setIsHolding(true);
    startListening();
  };

  const handleMicMouseUp = () => {
    setIsHolding(false);
    stopListening();
  };

  // Reset state when closed
  useEffect(() => {
    if (!isOpen) {
      setListeningState('idle');
      setTranscript('');
      setParsedCommand(null);
    }
  }, [isOpen]);

  // Handle suggestion chip click
  const handleSuggestionClick = (command: VoiceCommand) => {
    onCommand(command);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-80 bg-black/80 flex flex-col items-center justify-end pb-8" onClick={onClose}>
      <div
        className="w-full max-w-lg px-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Transcript Display */}
        <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 mb-6 min-h-[120px] flex flex-col items-center justify-center">
          {listeningState === 'idle' && (
            <p className="text-zinc-500 text-center">
              Press and hold the mic button to speak
            </p>
          )}

          {listeningState === 'listening' && (
            <div className="flex flex-col items-center">
              <div className="flex items-center gap-1 mb-3">
                <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                <span className="text-red-500 font-medium">Listening...</span>
              </div>
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <div
                    key={i}
                    className="w-1 bg-emerald-500 rounded-full animate-pulse"
                    style={{
                      height: `${Math.random() * 20 + 10}px`,
                      animationDelay: `${i * 0.1}s`
                    }}
                  />
                ))}
              </div>
            </div>
          )}

          {listeningState === 'processing' && (
            <div className="flex items-center gap-2">
              <Loader2 className="w-5 h-5 animate-spin text-emerald-500" />
              <span className="text-zinc-500">Processing...</span>
            </div>
          )}

          {listeningState === 'result' && (
            <div className="text-center">
              <p className="text-lg font-medium mb-2">"{transcript}"</p>
              {parsedCommand ? (
                <p className="text-sm text-emerald-500 flex items-center justify-center gap-1">
                  <Volume2 className="w-4 h-4" />
                  Command recognized
                </p>
              ) : (
                <p className="text-sm text-amber-500">
                  Could not understand command. Try again.
                </p>
              )}
            </div>
          )}
        </div>

        {/* Suggestion Chips */}
        {listeningState !== 'listening' && listeningState !== 'processing' && (
          <div className="flex flex-wrap gap-2 justify-center mb-6">
            {SUGGESTION_CHIPS.slice(0, 4).map((chip, index) => (
              <button
                key={index}
                onClick={() => handleSuggestionClick(chip.command)}
                className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-full text-white text-sm transition-colors"
              >
                {chip.label}
              </button>
            ))}
          </div>
        )}

        {/* Mic Button */}
        <div className="flex justify-center">
          <button
            onMouseDown={handleMicMouseDown}
            onMouseUp={handleMicMouseUp}
            onMouseLeave={handleMicMouseUp}
            onTouchStart={handleMicMouseDown}
            onTouchEnd={handleMicMouseUp}
            className={cn(
              "w-20 h-20 rounded-full flex items-center justify-center transition-all",
              isHolding || listeningState === 'listening'
                ? "bg-red-500 scale-110"
                : "bg-emerald-500 hover:bg-emerald-600"
            )}
          >
            {listeningState === 'processing' ? (
              <Loader2 className="w-8 h-8 text-white animate-spin" />
            ) : isHolding || listeningState === 'listening' ? (
              <MicOff className="w-8 h-8 text-white" />
            ) : (
              <Mic className="w-8 h-8 text-white" />
            )}
          </button>
        </div>

        {/* Close Button */}
        <button
          onClick={onClose}
          className="mt-4 mx-auto block p-2 text-white/60 hover:text-white"
        >
          <X className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
}

// Mic button component for navigation bars
export function VoiceModeButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors"
      aria-label="Voice Mode"
    >
      <Mic className="w-5 h-5 text-zinc-500" />
    </button>
  );
}
