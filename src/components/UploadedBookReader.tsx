'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import {
  ArrowLeft, BookOpen, Headphones, Settings, Minus, Plus,
  Play, Pause, SkipBack, SkipForward, List, X,
  ChevronLeft, ChevronRight, Volume2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { cn } from '@/lib/utils';
import type { UploadedBook } from '@/lib/upload-types';
import { updateReadingProgress } from '@/lib/upload-storage';
import { ttsService, type TTSVoice } from '@/lib/tts-service';

interface UploadedBookReaderProps {
  book: UploadedBook;
  onBack: () => void;
}

type ReaderTheme = 'light' | 'sepia' | 'dark';

export function UploadedBookReader({ book, onBack }: UploadedBookReaderProps) {
  const [mode, setMode] = useState<'read' | 'listen'>('read');
  const [fontSize, setFontSize] = useState(18);
  const [theme, setTheme] = useState<ReaderTheme>('sepia');
  const [showSettings, setShowSettings] = useState(false);
  const [showTOC, setShowTOC] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSentence, setCurrentSentence] = useState(0);
  const [currentChapter, setCurrentChapter] = useState(book.currentChapter || 0);
  const [scrollProgress, setScrollProgress] = useState(book.readingProgress || 0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [availableVoices, setAvailableVoices] = useState<TTSVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<string | null>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  const themeStyles: Record<ReaderTheme, { bg: string; text: string; accent: string }> = {
    light: { bg: 'bg-white', text: 'text-zinc-900', accent: 'bg-zinc-100' },
    sepia: { bg: 'bg-amber-50', text: 'text-amber-900', accent: 'bg-amber-100' },
    dark: { bg: 'bg-zinc-900', text: 'text-zinc-100', accent: 'bg-zinc-800' },
  };

  // Get current chapter content
  const chapters = book.chapters || [{ title: book.title, content: book.content }];
  const currentChapterData = chapters[currentChapter] || chapters[0];
  const chapterContent = currentChapterData?.content || book.content;

  // Split content into sentences for TTS
  const sentences = chapterContent
    .replace(/<[^>]*>/g, '') // Remove HTML tags
    .split(/(?<=[.!?])\s+/)
    .filter(s => s.trim().length > 0);

  // Handle scroll progress
  useEffect(() => {
    const handleScroll = () => {
      if (!contentRef.current) return;
      const { scrollTop, scrollHeight, clientHeight } = contentRef.current;
      const progress = (scrollTop / (scrollHeight - clientHeight)) * 100;
      setScrollProgress(Math.min(100, Math.max(0, progress)));
    };

    const container = contentRef.current;
    if (container) {
      container.addEventListener('scroll', handleScroll);
      return () => container.removeEventListener('scroll', handleScroll);
    }
  }, [currentChapter]);

  // Load available voices
  useEffect(() => {
    const loadVoices = () => {
      const voices = ttsService.getVoices();
      setAvailableVoices(voices);
      // Set default voice (prefer English)
      const englishVoice = voices.find(v => v.lang.startsWith('en'));
      if (englishVoice && !selectedVoice) {
        setSelectedVoice(englishVoice.id);
        ttsService.setVoice(englishVoice.id);
      }
    };

    // Load voices after a short delay (voices may load async)
    loadVoices();
    const timer = setTimeout(loadVoices, 500);
    return () => clearTimeout(timer);
  }, [selectedVoice]);

  // Save progress on unmount
  useEffect(() => {
    return () => {
      updateReadingProgress(book.id, scrollProgress, currentChapter);
      ttsService.stop();
    };
  }, [scrollProgress, book.id, currentChapter]);

  // Start TTS with the ttsService
  const startSpeech = useCallback(() => {
    if (sentences.length === 0) return;

    const textToSpeak = sentences.slice(currentSentence).join(' ');

    ttsService.setRate(playbackRate);
    if (selectedVoice) {
      ttsService.setVoice(selectedVoice);
    }

    ttsService.speakFromSentence(
      textToSpeak,
      0,
      { rate: playbackRate },
      {
        onStart: () => setIsPlaying(true),
        onEnd: () => {
          // Check if we should move to next chapter
          if (currentChapter < chapters.length - 1) {
            setCurrentChapter(prev => prev + 1);
            setCurrentSentence(0);
          } else {
            setIsPlaying(false);
            setCurrentSentence(0);
          }
        },
        onSentenceChange: (index) => {
          setCurrentSentence(currentSentence + index);
        },
        onError: (error) => {
          console.error('TTS Error:', error);
          setIsPlaying(false);
        },
      }
    );
  }, [sentences, currentSentence, playbackRate, selectedVoice, currentChapter, chapters.length]);

  // Handle play/pause state changes
  useEffect(() => {
    if (isPlaying && mode === 'listen' && !ttsService.speaking) {
      startSpeech();
    }
  }, [isPlaying, mode, startSpeech]);

  const togglePlayPause = () => {
    if (isPlaying) {
      ttsService.stop();
      setIsPlaying(false);
    } else {
      setIsPlaying(true);
      startSpeech();
    }
  };

  const skipBack = () => {
    ttsService.stop();
    setCurrentSentence(Math.max(0, currentSentence - 1));
  };

  const skipForward = () => {
    ttsService.stop();
    setCurrentSentence(Math.min(sentences.length - 1, currentSentence + 1));
  };

  // Handle voice change
  const handleVoiceChange = (voiceId: string) => {
    setSelectedVoice(voiceId);
    ttsService.setVoice(voiceId);
    if (isPlaying) {
      ttsService.stop();
      setTimeout(() => startSpeech(), 100);
    }
  };

  const goToChapter = (index: number) => {
    ttsService.stop();
    setCurrentChapter(index);
    setCurrentSentence(0);
    setShowTOC(false);
    contentRef.current?.scrollTo(0, 0);
  };

  const previousChapter = () => {
    if (currentChapter > 0) {
      goToChapter(currentChapter - 1);
    }
  };

  const nextChapter = () => {
    if (currentChapter < chapters.length - 1) {
      goToChapter(currentChapter + 1);
    }
  };

  // Render content - handle HTML or plain text
  const renderContent = () => {
    // Check if content is HTML
    const isHTML = /<[a-z][\s\S]*>/i.test(chapterContent);

    if (isHTML) {
      return (
        <div
          className={cn('prose max-w-none', themeStyles[theme].text)}
          style={{ fontSize: `${fontSize}px`, lineHeight: 1.8 }}
          dangerouslySetInnerHTML={{ __html: chapterContent }}
        />
      );
    }

    return (
      <div
        className={cn('leading-relaxed whitespace-pre-wrap', themeStyles[theme].text)}
        style={{ fontSize: `${fontSize}px`, lineHeight: 1.8 }}
      >
        {chapterContent}
      </div>
    );
  };

  return (
    <div className={cn('fixed inset-0 z-50 flex flex-col', themeStyles[theme].bg)}>
      {/* Header */}
      <header className={cn(
        'flex items-center justify-between px-4 py-3 border-b',
        theme === 'dark' ? 'border-zinc-800' : 'border-zinc-200'
      )}>
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              updateReadingProgress(book.id, scrollProgress, currentChapter);
              if (window.speechSynthesis) window.speechSynthesis.cancel();
              onBack();
            }}
            className={themeStyles[theme].text}
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="max-w-[200px] md:max-w-none">
            <h1 className={cn('font-semibold truncate text-sm md:text-base', themeStyles[theme].text)}>
              {book.title}
            </h1>
            <p className="text-xs text-zinc-500">{book.author}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* TOC Button */}
          {chapters.length > 1 && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowTOC(true)}
              className={themeStyles[theme].text}
            >
              <List className="w-5 h-5" />
            </Button>
          )}

          {/* Mode Toggle */}
          <div className={cn(
            'flex rounded-full p-1',
            themeStyles[theme].accent
          )}>
            <button
              onClick={() => {
                setMode('read');
                if (window.speechSynthesis) window.speechSynthesis.cancel();
                setIsPlaying(false);
              }}
              className={cn(
                'px-4 py-1.5 rounded-full text-sm font-medium transition-all flex items-center gap-2',
                mode === 'read'
                  ? 'bg-emerald-500 text-white shadow-sm'
                  : themeStyles[theme].text
              )}
            >
              <BookOpen className="w-4 h-4" />
              <span className="hidden md:inline">Read</span>
            </button>
            <button
              onClick={() => setMode('listen')}
              className={cn(
                'px-4 py-1.5 rounded-full text-sm font-medium transition-all flex items-center gap-2',
                mode === 'listen'
                  ? 'bg-emerald-500 text-white shadow-sm'
                  : themeStyles[theme].text
              )}
            >
              <Headphones className="w-4 h-4" />
              <span className="hidden md:inline">Listen</span>
            </button>
          </div>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setShowSettings(!showSettings)}
            className={themeStyles[theme].text}
          >
            <Settings className="w-5 h-5" />
          </Button>
        </div>
      </header>

      {/* Progress Bar */}
      <div className={cn('h-1', themeStyles[theme].accent)}>
        <div
          className="h-full bg-emerald-500 transition-all"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      {/* Chapter indicator */}
      {chapters.length > 1 && (
        <div className={cn(
          'flex items-center justify-between px-4 py-2 text-sm',
          themeStyles[theme].accent
        )}>
          <button
            onClick={previousChapter}
            disabled={currentChapter === 0}
            className={cn(
              'flex items-center gap-1',
              currentChapter === 0 ? 'opacity-30 cursor-not-allowed' : 'hover:text-emerald-600'
            )}
          >
            <ChevronLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Previous</span>
          </button>
          <span className={cn('font-medium', themeStyles[theme].text)}>
            {currentChapterData.title}
          </span>
          <button
            onClick={nextChapter}
            disabled={currentChapter === chapters.length - 1}
            className={cn(
              'flex items-center gap-1',
              currentChapter === chapters.length - 1 ? 'opacity-30 cursor-not-allowed' : 'hover:text-emerald-600'
            )}
          >
            <span className="hidden sm:inline">Next</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Settings Panel */}
      {showSettings && (
        <div className={cn(
          'absolute top-16 right-4 w-72 rounded-xl shadow-xl p-4 z-20 border',
          theme === 'dark'
            ? 'bg-zinc-800 border-zinc-700'
            : 'bg-white border-zinc-200'
        )}>
          <h3 className={cn('font-semibold mb-4', themeStyles[theme].text)}>Reading Settings</h3>

          {/* Font Size */}
          <div className="mb-4">
            <label className="text-sm text-zinc-500 mb-2 block">Font Size</label>
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setFontSize(Math.max(12, fontSize - 2))}
                className="h-9 w-9"
              >
                <Minus className="w-4 h-4" />
              </Button>
              <span className={cn('flex-1 text-center font-medium', themeStyles[theme].text)}>
                {fontSize}px
              </span>
              <Button
                variant="outline"
                size="icon"
                onClick={() => setFontSize(Math.min(32, fontSize + 2))}
                className="h-9 w-9"
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Theme */}
          <div className="mb-4">
            <label className="text-sm text-zinc-500 mb-2 block">Theme</label>
            <div className="flex gap-2">
              {(['light', 'sepia', 'dark'] as ReaderTheme[]).map(t => (
                <button
                  key={t}
                  onClick={() => setTheme(t)}
                  className={cn(
                    'flex-1 py-2 rounded-lg text-sm font-medium transition-all border-2',
                    theme === t ? 'border-emerald-500' : 'border-transparent',
                    t === 'light' && 'bg-white text-zinc-900',
                    t === 'sepia' && 'bg-amber-50 text-amber-900',
                    t === 'dark' && 'bg-zinc-900 text-zinc-100'
                  )}
                >
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Playback Speed (for listen mode) */}
          {mode === 'listen' && (
            <div>
              <label className="text-sm text-zinc-500 mb-2 block">Playback Speed</label>
              <div className="flex gap-2">
                {[0.75, 1, 1.25, 1.5, 2].map(rate => (
                  <button
                    key={rate}
                    onClick={() => setPlaybackRate(rate)}
                    className={cn(
                      'flex-1 py-2 rounded-lg text-sm font-medium transition-all',
                      playbackRate === rate
                        ? 'bg-emerald-500 text-white'
                        : themeStyles[theme].accent
                    )}
                  >
                    {rate}x
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Table of Contents Modal */}
      {showTOC && (
        <div className="fixed inset-0 z-30 bg-black/50 flex items-end md:items-center justify-center" onClick={() => setShowTOC(false)}>
          <div
            className={cn(
              'w-full max-w-md max-h-[80vh] rounded-t-2xl md:rounded-2xl overflow-hidden',
              themeStyles[theme].bg
            )}
            onClick={e => e.stopPropagation()}
          >
            <div className={cn(
              'flex items-center justify-between px-4 py-3 border-b',
              theme === 'dark' ? 'border-zinc-700' : 'border-zinc-200'
            )}>
              <h3 className={cn('font-semibold', themeStyles[theme].text)}>Table of Contents</h3>
              <Button variant="ghost" size="icon" onClick={() => setShowTOC(false)}>
                <X className="w-5 h-5" />
              </Button>
            </div>
            <div className="overflow-y-auto max-h-[60vh]">
              {chapters.map((chapter, index) => (
                <button
                  key={index}
                  onClick={() => goToChapter(index)}
                  className={cn(
                    'w-full px-4 py-3 text-left border-b transition-colors',
                    theme === 'dark' ? 'border-zinc-800 hover:bg-zinc-800' : 'border-zinc-100 hover:bg-zinc-50',
                    currentChapter === index && 'bg-emerald-50 dark:bg-emerald-900/20'
                  )}
                >
                  <p className={cn(
                    'font-medium text-sm',
                    currentChapter === index ? 'text-emerald-600' : themeStyles[theme].text
                  )}>
                    {chapter.title}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Content Area */}
      <div
        ref={contentRef}
        className="flex-1 overflow-y-auto"
        onClick={() => showSettings && setShowSettings(false)}
      >
        <div className="max-w-3xl mx-auto px-6 py-8">
          {mode === 'read' ? (
            renderContent()
          ) : (
            <div className="space-y-4">
              {sentences.map((sentence, index) => (
                <p
                  key={index}
                  className={cn(
                    'transition-all duration-200 cursor-pointer rounded-lg p-2 -mx-2',
                    themeStyles[theme].text,
                    index === currentSentence && 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400',
                    index < currentSentence && 'opacity-50'
                  )}
                  style={{ fontSize: `${fontSize}px`, lineHeight: 1.8 }}
                  onClick={() => {
                    window.speechSynthesis.cancel();
                    setCurrentSentence(index);
                    if (isPlaying) {
                      setTimeout(startSpeech, 100);
                    }
                  }}
                >
                  {sentence}
                </p>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Audio Controls (Listen Mode) */}
      {mode === 'listen' && (
        <div className={cn(
          'border-t p-4',
          theme === 'dark' ? 'border-zinc-800 bg-zinc-900' : 'border-zinc-200 bg-white'
        )}>
          <div className="max-w-xl mx-auto">
            {/* Progress */}
            <div className="mb-4">
              <Slider
                value={[currentSentence]}
                max={Math.max(0, sentences.length - 1)}
                step={1}
                onValueChange={([value]) => {
                  window.speechSynthesis.cancel();
                  setCurrentSentence(value);
                  if (isPlaying) {
                    setTimeout(startSpeech, 100);
                  }
                }}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-zinc-500 mt-1">
                <span>Sentence {currentSentence + 1}</span>
                <span>of {sentences.length}</span>
              </div>
            </div>

            {/* Controls */}
            <div className="flex items-center justify-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={skipBack}
                className={themeStyles[theme].text}
              >
                <SkipBack className="w-6 h-6" />
              </Button>

              <Button
                size="icon"
                onClick={togglePlayPause}
                className="w-14 h-14 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white"
              >
                {isPlaying ? (
                  <Pause className="w-7 h-7" />
                ) : (
                  <Play className="w-7 h-7 ml-1" />
                )}
              </Button>

              <Button
                variant="ghost"
                size="icon"
                onClick={skipForward}
                className={themeStyles[theme].text}
              >
                <SkipForward className="w-6 h-6" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
