'use client';

import { useState, useRef, useEffect, useMemo } from 'react';
import {
  ChevronDown, Bookmark, Type, FileText, MoreHorizontal,
  Play, Pause, RotateCcw, RotateCw, List, Sparkles, X,
  Check, ChevronRight, Minus, Plus, Volume2, Eye, Languages,
  Search, Timer, SkipForward, MessageSquare, ChevronUp, Moon, Highlighter
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { BookstoreBook } from '@/lib/bookstore-types';
import { VoiceLanguageSelector } from './VoiceLanguageSelector';
import { LANGUAGES, VOICES, type Language, type Voice } from '@/lib/voice-language-data';

interface ReaderProps {
  book: BookstoreBook;
  mode: 'read' | 'listen';
  onBack: () => void;
  isPlaying: boolean;
  onPlayPause: () => void;
  progress: number;
  onProgressChange: (progress: number) => void;
}

// Feature tabs as specified
const FEATURE_TABS = [
  { id: 'chat', label: 'Chat', icon: Sparkles },
  { id: 'summary', label: 'Summary', icon: FileText },
  { id: 'audio-summary', label: 'Audio Summary', icon: Volume2 },
  { id: 'quiz', label: 'Quiz', icon: List },
];

// Speed options
const SPEED_OPTIONS = [0.5, 0.75, 0.8, 1.0, 1.25, 1.5, 1.75, 2.0];

// Sleep timer options (in minutes)
const SLEEP_TIMER_OPTIONS = [
  { label: 'Off', value: 0 },
  { label: '5 min', value: 5 },
  { label: '15 min', value: 15 },
  { label: '30 min', value: 30 },
  { label: '45 min', value: 45 },
  { label: '1 hour', value: 60 },
  { label: 'End of chapter', value: -1 },
];

// Sample book content with chapters
const generateBookContent = (book: BookstoreBook) => {
  return [
    {
      title: 'Prologue',
      content: `${book.description}\n\nThis remarkable work by ${book.author} takes readers on an unforgettable journey through ideas that challenge and inspire. From the very first page, you'll find yourself immersed in a narrative that combines profound insights with accessible prose.`
    },
    {
      title: 'Chapter 1: The Beginning',
      content: `The story begins with a simple observation: the world around us is far more complex than we often realize. Every day, we navigate through systems and structures that shape our behavior in ways we rarely consider.\n\nConsider, for example, how our environment influences our decisions. The layout of a supermarket, the design of a city street, the interface of an app—all of these seemingly mundane elements guide our choices in subtle but powerful ways.\n\nThis is a key to understanding our history and psychology. Our position in the world was, until quite recently, solidly in the middle. For millions of years, we hunted smaller creatures and gathered what we could, all the while being hunted by larger predators.\n\nIt was only 400,000 years ago that several species began to hunt larger game on a regular basis, and only in the last 100,000 years—with the rise of our species—that we jumped to the top of the food chain.\n\nThat spectacular leap from the middle to the top had enormous consequences. Other animals at the top of the pyramid, such as lions and sharks, evolved into that position very gradually, over millions of years.`
    },
    {
      title: 'Chapter 2: A Race of Cooks',
      content: `A significant step on the way to the top was the domestication of fire. Some human species may have made occasional use of fire as early as 800,000 years ago. By about 300,000 years ago, Homo erectus, Neanderthals and the forefathers of Homo sapiens were using fire on a daily basis.\n\nHumans now had a dependable source of light and warmth, and a deadly weapon against prowling lions. Not long afterwards, humans may even have started deliberately to torch their neighbourhoods. A carefully managed fire could turn impassable barren thickets into prime grasslands teeming with game.\n\nIn addition, once the fire died down, Stone Age entrepreneurs could walk through the smoking remains and harvest charcoaled animals, nuts and tubers.\n\nBut the best thing fire did was cook. Foods that humans cannot digest in their natural forms—such as wheat, rice and potatoes—became staples of our diet thanks to cooking.\n\nFire not only changed food's chemistry, it changed its biology as well. Cooking killed germs and parasites that infested food. Humans also had a far easier time chewing and digesting old favourites such as fruits, nuts, insects and carrion if they were cooked.\n\nWhereas chimpanzees spend five hours a day chewing raw food, a single hour suffices for people eating cooked food.`
    },
    {
      title: 'Chapter 3: The Cognitive Revolution',
      content: `The advent of cooking enabled humans to eat more kinds of food, to devote less time to eating, and to make do with smaller teeth and shorter intestines. Some scholars believe there is a direct link between the advent of cooking, the shortening of the human intestinal track, and the growth of the human brain.\n\nSince long intestines and large brains are both massive energy consumers, it's hard to have both. By shortening the intestines and decreasing their energy consumption, cooking inadvertently opened the way to the jumbo brains of Neanderthals and Sapiens.\n\nFire also opened the first significant gulf between man and the other animals. The power of almost all animals depends on their bodies: the strength of their muscles, the size of their teeth, the breadth of their wings.\n\nThough they may harness winds and currents, they are unable to control these natural forces, and are always constrained by their physical design.\n\nHumans, by contrast, can control fire regardless of the size of their bodies. A single woman with a flint or fire stick could burn down an entire forest in a matter of hours.`
    },
    {
      title: 'Chapter 4: The Great Leap Forward',
      content: `Despite these advantages, humans remained marginal creatures for about 2 million years. They could not hunt large game, and they gathered only what was readily available. They lived in constant fear of predators, rarely hunted large game, and subsisted mainly by gathering plants, scooping up insects, stalking small animals, and eating the carrion left behind by more powerful predators.\n\nOne of the most common uses of early stone tools was to crack open bones in order to get at the marrow. Some researchers believe this was our original niche. Just as woodpeckers specialize in extracting insects from the trunks of trees, the first humans specialized in extracting marrow from bones.\n\nWhy marrow? Well, suppose you observe a pride of lions take down and devour a giraffe. You wait patiently until they're done. But it's still not your turn because first the hyenas and jackals scavenge the leftovers. Only then would you and your band dare approach the carcass, look cautiously left and right—and dig into the edible tissue that remained.`
    }
  ];
};

export function Reader({ book, mode, onBack, isPlaying, onPlayPause, progress, onProgressChange }: ReaderProps) {
  const [activeTab, setActiveTab] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(15);
  const [totalPages] = useState(303);
  const [speed, setSpeed] = useState(0.8);
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);
  const [showTOC, setShowTOC] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [showGoToPage, setShowGoToPage] = useState(false);
  const [goToPageInput, setGoToPageInput] = useState('');
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [fontSize, setFontSize] = useState(16);
  const [lineSpacing, setLineSpacing] = useState(1.6);
  const [dyslexicFont, setDyslexicFont] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const [currentLanguage] = useState('en-US');
  const contentRef = useRef<HTMLDivElement>(null);

  // New states for expanded menu features
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showBookmarksModal, setShowBookmarksModal] = useState(false);
  const [showSleepTimerModal, setShowSleepTimerModal] = useState(false);
  const [sleepTimer, setSleepTimer] = useState(0);
  const [sleepTimerRemaining, setSleepTimerRemaining] = useState<number | null>(null);
  const [autoPlayAudio, setAutoPlayAudio] = useState(true);
  const [autoHidePlayer, setAutoHidePlayer] = useState(false);
  const [showAutoSkipMenu, setShowAutoSkipMenu] = useState(false);
  const [skipHeaders, setSkipHeaders] = useState(false);
  const [skipFooters, setSkipFooters] = useState(false);
  const [skipCitations, setSkipCitations] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [feedbackText, setFeedbackText] = useState('');

  // Voice & Language selector states
  const [showVoiceLanguageSelector, setShowVoiceLanguageSelector] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState<Language>(LANGUAGES[0]);
  const [selectedVoice, setSelectedVoice] = useState<Voice>(VOICES[0]);

  // Highlighting states for audio sync
  const [highlightSentences, setHighlightSentences] = useState(true);
  const [highlightWords, setHighlightWords] = useState(false);
  const [currentSentenceIndex, setCurrentSentenceIndex] = useState(0);
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [currentChapterIndex, setCurrentChapterIndex] = useState(0);
  const [currentParagraphIndex, setCurrentParagraphIndex] = useState(0);

  // Sample bookmarks/highlights (simulated)
  const [bookmarks, setBookmarks] = useState<Array<{ page: number; text: string; type: 'bookmark' | 'highlight' }>>([
    { page: 15, text: 'This remarkable work...', type: 'bookmark' },
    { page: 42, text: 'The story begins with a simple observation...', type: 'highlight' },
  ]);

  const bookContent = generateBookContent(book);

  // Calculate word count (simulated based on pages)
  const estimatedWordCount = totalPages * 250;
  const formattedWordCount = estimatedWordCount > 1000
    ? `${(estimatedWordCount / 1000).toFixed(1)}k`
    : estimatedWordCount.toString();

  // Get file type display
  const getFileTypeLabel = () => {
    if (book.format === 'audiobook') return 'Audiobook';
    if (book.format === 'both') return 'Book + Audiobook';
    return 'Book';
  };

  // Calculate remaining time (simulated)
  const remainingMinutes = Math.floor((totalPages - currentPage) * 2.5);
  const remainingHours = Math.floor(remainingMinutes / 60);
  const remainingMins = remainingMinutes % 60;
  const remainingTime = `${remainingHours}:${remainingMins.toString().padStart(2, '0')}:00`;

  // Progress percentage
  const progressPercent = Math.round((currentPage / totalPages) * 100);

  // Handle go to page
  const handleGoToPage = () => {
    const page = parseInt(goToPageInput);
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      setShowGoToPage(false);
      setGoToPageInput('');
      setShowMenu(false);
      setShowTOC(false);
    }
  };

  // Language flag based on selected language
  const getLanguageFlag = () => {
    return selectedLanguage.flag || '🇺🇸';
  };

  // Handle language selection
  const handleSelectLanguage = (language: Language) => {
    setSelectedLanguage(language);
  };

  // Handle voice selection
  const handleSelectVoice = (voice: Voice) => {
    setSelectedVoice(voice);
    // Also update language to match voice
    const voiceLang = LANGUAGES.find(l => l.code === voice.languageCode);
    if (voiceLang) setSelectedLanguage(voiceLang);
    setShowVoiceLanguageSelector(false);
  };

  // Simulate audio playback progression with sentence/word highlighting
  useEffect(() => {
    if (!isPlaying) return;

    // Get current paragraph content
    const currentChapter = bookContent[currentChapterIndex];
    if (!currentChapter) return;

    const paragraphs = currentChapter.content.split('\n');
    const currentPara = paragraphs[currentParagraphIndex] || '';
    const sentences = currentPara.split(/(?<=[.!?])\s+/);
    const currentSentence = sentences[currentSentenceIndex] || '';
    const words = currentSentence.split(/\s+/);

    // Simulate word-by-word progression based on speed
    const wordInterval = setInterval(() => {
      if (highlightWords) {
        if (currentWordIndex < words.length - 1) {
          setCurrentWordIndex(prev => prev + 1);
        } else {
          // Move to next sentence
          setCurrentWordIndex(0);
          if (currentSentenceIndex < sentences.length - 1) {
            setCurrentSentenceIndex(prev => prev + 1);
          } else {
            // Move to next paragraph
            setCurrentSentenceIndex(0);
            if (currentParagraphIndex < paragraphs.length - 1) {
              setCurrentParagraphIndex(prev => prev + 1);
            } else {
              // Move to next chapter
              setCurrentParagraphIndex(0);
              if (currentChapterIndex < bookContent.length - 1) {
                setCurrentChapterIndex(prev => prev + 1);
              }
            }
          }
        }
      }
    }, (300 / speed)); // Adjust speed based on playback rate

    // Sentence progression (slower)
    const sentenceInterval = setInterval(() => {
      if (!highlightWords && highlightSentences) {
        if (currentSentenceIndex < sentences.length - 1) {
          setCurrentSentenceIndex(prev => prev + 1);
        } else {
          setCurrentSentenceIndex(0);
          if (currentParagraphIndex < paragraphs.length - 1) {
            setCurrentParagraphIndex(prev => prev + 1);
          } else {
            setCurrentParagraphIndex(0);
            if (currentChapterIndex < bookContent.length - 1) {
              setCurrentChapterIndex(prev => prev + 1);
            }
          }
        }
      }
    }, (2000 / speed));

    return () => {
      clearInterval(wordInterval);
      clearInterval(sentenceInterval);
    };
  }, [isPlaying, currentChapterIndex, currentParagraphIndex, currentSentenceIndex, currentWordIndex, highlightWords, highlightSentences, speed, bookContent]);

  // Sleep timer effect
  useEffect(() => {
    if (sleepTimerRemaining === null || sleepTimerRemaining <= 0) return;

    const interval = setInterval(() => {
      setSleepTimerRemaining(prev => {
        if (prev === null || prev <= 0) {
          // Timer ended - pause playback
          if (isPlaying) {
            onPlayPause();
          }
          return null;
        }
        return prev - 1;
      });
    }, 60000); // Check every minute

    return () => clearInterval(interval);
  }, [sleepTimerRemaining, isPlaying, onPlayPause]);

  // Handle sleep timer selection
  const handleSleepTimerSelect = (minutes: number) => {
    setSleepTimer(minutes);
    if (minutes > 0) {
      setSleepTimerRemaining(minutes);
    } else if (minutes === -1) {
      // End of chapter - would be handled separately
      setSleepTimerRemaining(null);
    } else {
      setSleepTimerRemaining(null);
    }
    setShowSleepTimerModal(false);
  };

  // Handle search
  const handleSearch = () => {
    // Simulated search - in real app would search book content
    console.log('Searching for:', searchQuery);
  };

  // Handle feedback submit
  const handleFeedbackSubmit = () => {
    console.log('Feedback submitted:', feedbackText);
    setFeedbackText('');
    setShowFeedbackModal(false);
    // Would send to backend in real app
  };

  return (
    <div className={cn(
      "fixed inset-0 z-50 flex flex-col",
      highContrast ? "bg-black text-white" : "bg-amber-50 dark:bg-zinc-950"
    )}>
      {/* ============================================ */}
      {/* TOP BAR */}
      {/* ============================================ */}
      <header className="flex items-center justify-between px-4 py-3 bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800">
        {/* Back Arrow */}
        <button
          onClick={onBack}
          className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors"
        >
          <ChevronDown className="w-6 h-6" />
        </button>

        {/* Right side icons */}
        <div className="flex items-center gap-1">
          {/* Bookmark */}
          <button
            onClick={() => setIsBookmarked(!isBookmarked)}
            className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors"
          >
            <Bookmark className={cn("w-5 h-5", isBookmarked && "fill-amber-500 text-amber-500")} />
          </button>

          {/* Aa - Reading Settings */}
          <button
            onClick={() => setShowSettings(true)}
            className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors"
          >
            <span className="font-serif text-lg font-medium">Aa</span>
          </button>

          {/* Notes/Document icon */}
          <button className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors">
            <FileText className="w-5 h-5" />
          </button>

          {/* Three-dot menu */}
          <button
            onClick={() => setShowMenu(true)}
            className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors"
          >
            <MoreHorizontal className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* ============================================ */}
      {/* FEATURE TABS */}
      {/* ============================================ */}
      <div className="flex items-center gap-2 px-4 py-3 bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 overflow-x-auto">
        {FEATURE_TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(activeTab === tab.id ? null : tab.id)}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all",
              activeTab === tab.id
                ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900"
                : "bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700"
            )}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* ============================================ */}
      {/* READING AREA */}
      {/* ============================================ */}
      <div
        ref={contentRef}
        className="flex-1 overflow-y-auto px-5 py-6 relative"
        style={{
          fontFamily: dyslexicFont ? 'OpenDyslexic, sans-serif' : 'Georgia, serif',
          fontSize: `${fontSize}px`,
          lineHeight: lineSpacing,
        }}
      >
        <div className="max-w-2xl mx-auto">
          {/* Book content with chapters and highlighting */}
          {bookContent.map((chapter, chapterIdx) => (
            <div key={chapterIdx} className="mb-8">
              {/* Chapter title */}
              <h2 className="text-amber-600 dark:text-amber-500 text-xl font-medium mb-4 text-center">
                {chapter.title}
              </h2>
              {/* Chapter content with highlighting */}
              {chapter.content.split('\n').map((para, paraIdx) => {
                const sentences = para.split(/(?<=[.!?])\s+/);
                const isCurrentParagraph = chapterIdx === currentChapterIndex && paraIdx === currentParagraphIndex;

                return (
                  <p
                    key={paraIdx}
                    className={cn(
                      "mb-4 text-justify",
                      highContrast ? "text-white" : "text-zinc-800 dark:text-zinc-200"
                    )}
                  >
                    {isPlaying && (highlightSentences || highlightWords) && isCurrentParagraph ? (
                      // Render with highlighting when playing
                      sentences.map((sentence, sentIdx) => {
                        const isCurrentSentence = sentIdx === currentSentenceIndex;
                        const words = sentence.split(/(\s+)/);

                        if (highlightWords && isCurrentSentence) {
                          // Word-by-word highlighting
                          let wordCount = 0;
                          return (
                            <span key={sentIdx}>
                              {words.map((word, wordIdx) => {
                                if (word.trim() === '') {
                                  return <span key={wordIdx}>{word}</span>;
                                }
                                const isCurrentWord = wordCount === currentWordIndex;
                                wordCount++;
                                return (
                                  <span
                                    key={wordIdx}
                                    className={cn(
                                      "transition-colors duration-150",
                                      isCurrentWord && "bg-amber-300 dark:bg-amber-600 rounded px-0.5"
                                    )}
                                  >
                                    {word}
                                  </span>
                                );
                              })}
                              {sentIdx < sentences.length - 1 && ' '}
                            </span>
                          );
                        }

                        // Sentence highlighting
                        return (
                          <span
                            key={sentIdx}
                            className={cn(
                              "transition-colors duration-300",
                              highlightSentences && isCurrentSentence && "bg-amber-200/60 dark:bg-amber-700/40 rounded"
                            )}
                          >
                            {sentence}
                            {sentIdx < sentences.length - 1 && ' '}
                          </span>
                        );
                      })
                    ) : (
                      // Regular text when not playing or no highlighting
                      para
                    )}
                  </p>
                );
              })}
            </div>
          ))}
        </div>

        {/* Page indicator - floating pill */}
        <div className="fixed top-1/2 right-4 -translate-y-1/2 bg-zinc-900/90 text-white px-4 py-2 rounded-full text-sm font-medium shadow-lg">
          {currentPage} of {totalPages}
        </div>
      </div>

      {/* ============================================ */}
      {/* BOTTOM CONTROL BAR */}
      {/* ============================================ */}
      <div className="bg-white dark:bg-zinc-900 border-t border-zinc-200 dark:border-zinc-800">
        {/* Progress bar */}
        <div className="h-1 bg-zinc-200 dark:bg-zinc-800">
          <div
            className="h-full bg-amber-500 transition-all"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Progress info row */}
        <div className="flex items-center justify-between px-4 py-2 text-sm text-zinc-500">
          <span>{progressPercent}%</span>
          <button
            onClick={() => setShowTOC(true)}
            className="flex items-center gap-1 text-zinc-700 dark:text-zinc-300 font-medium"
          >
            Table of Contents
            <ChevronRight className="w-4 h-4" />
          </button>
          <span>{remainingTime}</span>
        </div>

        {/* Playback controls */}
        <div className="flex items-center justify-between px-4 pb-6 pt-2">
          {/* Language indicator - opens Voice & Language selector */}
          <button
            onClick={() => setShowVoiceLanguageSelector(true)}
            className="w-12 h-12 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-2xl hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
          >
            {getLanguageFlag()}
          </button>

          {/* Skip back 10 sec */}
          <button className="p-3 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors relative">
            <RotateCcw className="w-6 h-6" />
            <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold mt-0.5">10</span>
          </button>

          {/* Play/Pause */}
          <button
            onClick={onPlayPause}
            className="w-16 h-16 rounded-full bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 flex items-center justify-center shadow-lg hover:scale-105 transition-transform"
          >
            {isPlaying ? (
              <Pause className="w-7 h-7" />
            ) : (
              <Play className="w-7 h-7 ml-1" />
            )}
          </button>

          {/* Skip forward 10 sec */}
          <button className="p-3 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors relative">
            <RotateCw className="w-6 h-6" />
            <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold mt-0.5">10</span>
          </button>

          {/* Speed control */}
          <button
            onClick={() => setShowSpeedMenu(!showSpeedMenu)}
            className="w-12 h-12 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-sm font-bold relative"
          >
            {speed}x

            {/* Speed menu */}
            {showSpeedMenu && (
              <div className="absolute bottom-full right-0 mb-2 bg-white dark:bg-zinc-900 rounded-xl shadow-xl border border-zinc-200 dark:border-zinc-800 py-2 min-w-[100px]">
                {SPEED_OPTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSpeed(s);
                      setShowSpeedMenu(false);
                    }}
                    className={cn(
                      "w-full px-4 py-2 text-left text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center justify-between",
                      speed === s && "text-amber-600 font-medium"
                    )}
                  >
                    {s}x
                    {speed === s && <Check className="w-4 h-4" />}
                  </button>
                ))}
              </div>
            )}
          </button>
        </div>
      </div>

      {/* ============================================ */}
      {/* TABLE OF CONTENTS MODAL */}
      {/* ============================================ */}
      {showTOC && (
        <div className="fixed inset-0 z-60 bg-black/50 flex items-end justify-center">
          <div className="bg-white dark:bg-zinc-900 rounded-t-2xl w-full max-w-lg max-h-[80vh] flex flex-col animate-in slide-in-from-bottom">
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-200 dark:border-zinc-800">
              <h3 className="text-lg font-semibold">Table of Contents</h3>
              <button
                onClick={() => setShowTOC(false)}
                className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Chapters list */}
            <div className="flex-1 overflow-y-auto">
              {bookContent.map((chapter, index) => (
                <button
                  key={index}
                  onClick={() => {
                    setCurrentPage(index * 60 + 1);
                    setShowTOC(false);
                  }}
                  className="w-full px-4 py-4 text-left hover:bg-zinc-50 dark:hover:bg-zinc-800 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between"
                >
                  <span>{chapter.title}</span>
                  <span className="text-sm text-zinc-400">p. {index * 60 + 1}</span>
                </button>
              ))}
            </div>

            {/* Go to Page */}
            <div className="p-4 border-t border-zinc-200 dark:border-zinc-800">
              <div className="flex items-center gap-3">
                <span className="text-sm text-zinc-500">Go to page:</span>
                <input
                  type="number"
                  value={goToPageInput}
                  onChange={(e) => setGoToPageInput(e.target.value)}
                  placeholder="1"
                  min={1}
                  max={totalPages}
                  className="w-20 px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg text-center bg-transparent"
                />
                <Button
                  onClick={handleGoToPage}
                  disabled={!goToPageInput}
                  className="bg-amber-500 hover:bg-amber-600"
                >
                  Go
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================ */}
      {/* THREE-DOT MENU - EXPANDED */}
      {/* ============================================ */}
      {showMenu && (
        <div className="fixed inset-0 z-60 bg-black/50" onClick={() => setShowMenu(false)}>
          <div
            className="absolute right-4 top-16 bg-white dark:bg-zinc-900 rounded-xl shadow-xl border border-zinc-200 dark:border-zinc-800 py-2 w-64 max-h-[80vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* File Info Header */}
            <div className="px-4 py-3 border-b border-zinc-200 dark:border-zinc-700 mb-2">
              <h4 className="font-medium text-sm truncate">{book.title}</h4>
              <p className="text-xs text-zinc-500 mt-1">
                {formattedWordCount} words · {getFileTypeLabel()}
              </p>
            </div>

            {/* Existing menu items */}
            <button
              onClick={() => { setShowGoToPage(true); setShowMenu(false); }}
              className="w-full px-4 py-3 text-left text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center gap-3"
            >
              <FileText className="w-4 h-4 text-zinc-500" />
              Go to Page...
            </button>
            <button
              onClick={() => { setShowTOC(true); setShowMenu(false); }}
              className="w-full px-4 py-3 text-left text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center gap-3"
            >
              <List className="w-4 h-4 text-zinc-500" />
              Table of Contents
            </button>

            {/* NEW: Search inside book */}
            <button
              onClick={() => { setShowSearchModal(true); setShowMenu(false); }}
              className="w-full px-4 py-3 text-left text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center gap-3"
            >
              <Search className="w-4 h-4 text-zinc-500" />
              Search inside book
            </button>

            {/* NEW: Bookmarks & Highlights */}
            <button
              onClick={() => { setShowBookmarksModal(true); setShowMenu(false); }}
              className="w-full px-4 py-3 text-left text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center gap-3"
            >
              <Bookmark className="w-4 h-4 text-zinc-500" />
              Bookmarks & Highlights
              {bookmarks.length > 0 && (
                <span className="ml-auto text-xs bg-zinc-200 dark:bg-zinc-700 px-2 py-0.5 rounded-full">
                  {bookmarks.length}
                </span>
              )}
            </button>

            <div className="h-px bg-zinc-200 dark:bg-zinc-700 my-2" />

            {/* Existing text settings */}
            <button
              onClick={() => { setShowSettings(true); setShowMenu(false); }}
              className="w-full px-4 py-3 text-left text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center gap-3"
            >
              <Type className="w-4 h-4 text-zinc-500" />
              Font Size
            </button>
            <button
              onClick={() => { setShowSettings(true); setShowMenu(false); }}
              className="w-full px-4 py-3 text-left text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center gap-3"
            >
              <List className="w-4 h-4 text-zinc-500" />
              Line Spacing
            </button>
            <button
              onClick={() => setShowSpeedMenu(true)}
              className="w-full px-4 py-3 text-left text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center gap-3"
            >
              <Play className="w-4 h-4 text-zinc-500" />
              Reading Speed
              <span className="ml-auto text-xs text-zinc-400">{speed}x</span>
            </button>
            <button className="w-full px-4 py-3 text-left text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center gap-3">
              <Languages className="w-4 h-4 text-zinc-500" />
              Voice / Language
            </button>

            <div className="h-px bg-zinc-200 dark:bg-zinc-700 my-2" />

            {/* NEW: Sleep Timer */}
            <button
              onClick={() => { setShowSleepTimerModal(true); setShowMenu(false); }}
              className="w-full px-4 py-3 text-left text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center gap-3"
            >
              <Moon className="w-4 h-4 text-zinc-500" />
              Sleep Timer
              {sleepTimerRemaining && sleepTimerRemaining > 0 && (
                <span className="ml-auto text-xs text-amber-600 font-medium">
                  {sleepTimerRemaining}m
                </span>
              )}
            </button>

            {/* NEW: Auto-Play Audio (toggle) */}
            <button
              onClick={() => setAutoPlayAudio(!autoPlayAudio)}
              className="w-full px-4 py-3 text-left text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center gap-3"
            >
              <Volume2 className="w-4 h-4 text-zinc-500" />
              Auto-Play Audio
              <div className={cn(
                "ml-auto w-9 h-5 rounded-full transition-colors flex items-center px-0.5",
                autoPlayAudio ? "bg-amber-500" : "bg-zinc-300 dark:bg-zinc-600"
              )}>
                <div className={cn(
                  "w-4 h-4 rounded-full bg-white transition-transform shadow-sm",
                  autoPlayAudio && "translate-x-4"
                )} />
              </div>
            </button>

            {/* NEW: Auto-Hide Player (toggle) */}
            <button
              onClick={() => setAutoHidePlayer(!autoHidePlayer)}
              className="w-full px-4 py-3 text-left text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center gap-3"
            >
              <ChevronDown className="w-4 h-4 text-zinc-500" />
              Auto-Hide Player
              <div className={cn(
                "ml-auto w-9 h-5 rounded-full transition-colors flex items-center px-0.5",
                autoHidePlayer ? "bg-amber-500" : "bg-zinc-300 dark:bg-zinc-600"
              )}>
                <div className={cn(
                  "w-4 h-4 rounded-full bg-white transition-transform shadow-sm",
                  autoHidePlayer && "translate-x-4"
                )} />
              </div>
            </button>

            {/* NEW: Auto-Skip Content (expandable) */}
            <div>
              <button
                onClick={() => setShowAutoSkipMenu(!showAutoSkipMenu)}
                className="w-full px-4 py-3 text-left text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center gap-3"
              >
                <SkipForward className="w-4 h-4 text-zinc-500" />
                Auto-Skip Content
                <ChevronRight className={cn(
                  "ml-auto w-4 h-4 text-zinc-400 transition-transform",
                  showAutoSkipMenu && "rotate-90"
                )} />
              </button>

              {showAutoSkipMenu && (
                <div className="bg-zinc-50 dark:bg-zinc-800/50 py-1">
                  {/* Headers */}
                  <button
                    onClick={() => setSkipHeaders(!skipHeaders)}
                    className="w-full px-8 py-2.5 text-left text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center gap-3"
                  >
                    Headers
                    <div className={cn(
                      "ml-auto w-8 h-4 rounded-full transition-colors flex items-center px-0.5",
                      skipHeaders ? "bg-amber-500" : "bg-zinc-300 dark:bg-zinc-600"
                    )}>
                      <div className={cn(
                        "w-3 h-3 rounded-full bg-white transition-transform shadow-sm",
                        skipHeaders && "translate-x-4"
                      )} />
                    </div>
                  </button>
                  {/* Footers */}
                  <button
                    onClick={() => setSkipFooters(!skipFooters)}
                    className="w-full px-8 py-2.5 text-left text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center gap-3"
                  >
                    Footers
                    <div className={cn(
                      "ml-auto w-8 h-4 rounded-full transition-colors flex items-center px-0.5",
                      skipFooters ? "bg-amber-500" : "bg-zinc-300 dark:bg-zinc-600"
                    )}>
                      <div className={cn(
                        "w-3 h-3 rounded-full bg-white transition-transform shadow-sm",
                        skipFooters && "translate-x-4"
                      )} />
                    </div>
                  </button>
                  {/* Citations / repeated elements */}
                  <button
                    onClick={() => setSkipCitations(!skipCitations)}
                    className="w-full px-8 py-2.5 text-left text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center gap-3"
                  >
                    Citations / repeated elements
                    <div className={cn(
                      "ml-auto w-8 h-4 rounded-full transition-colors flex items-center px-0.5",
                      skipCitations ? "bg-amber-500" : "bg-zinc-300 dark:bg-zinc-600"
                    )}>
                      <div className={cn(
                        "w-3 h-3 rounded-full bg-white transition-transform shadow-sm",
                        skipCitations && "translate-x-4"
                      )} />
                    </div>
                  </button>
                </div>
              )}
            </div>

            <div className="h-px bg-zinc-200 dark:bg-zinc-700 my-2" />

            {/* Existing Accessibility */}
            <button
              onClick={() => { setShowSettings(true); setShowMenu(false); }}
              className="w-full px-4 py-3 text-left text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center gap-3"
            >
              <Eye className="w-4 h-4 text-zinc-500" />
              Accessibility Options
            </button>

            {/* NEW: Feedback */}
            <button
              onClick={() => { setShowFeedbackModal(true); setShowMenu(false); }}
              className="w-full px-4 py-3 text-left text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center gap-3"
            >
              <MessageSquare className="w-4 h-4 text-zinc-500" />
              Feedback
            </button>
          </div>
        </div>
      )}

      {/* ============================================ */}
      {/* READING SETTINGS MODAL */}
      {/* ============================================ */}
      {showSettings && (
        <div className="fixed inset-0 z-60 bg-black/50 flex items-end justify-center" onClick={() => setShowSettings(false)}>
          <div
            className="bg-white dark:bg-zinc-900 rounded-t-2xl w-full max-w-lg animate-in slide-in-from-bottom"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-200 dark:border-zinc-800">
              <h3 className="text-lg font-semibold">Reading Settings</h3>
              <button
                onClick={() => setShowSettings(false)}
                className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 space-y-6">
              {/* Font Size */}
              <div>
                <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-3 block">
                  Font Size
                </label>
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setFontSize(Math.max(12, fontSize - 2))}
                    className="w-10 h-10 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <div className="flex-1 text-center">
                    <span className="text-2xl font-medium">{fontSize}px</span>
                  </div>
                  <button
                    onClick={() => setFontSize(Math.min(32, fontSize + 2))}
                    className="w-10 h-10 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Line Spacing */}
              <div>
                <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-3 block">
                  Line Spacing
                </label>
                <div className="flex gap-2">
                  {[1.2, 1.4, 1.6, 1.8, 2.0].map((spacing) => (
                    <button
                      key={spacing}
                      onClick={() => setLineSpacing(spacing)}
                      className={cn(
                        "flex-1 py-2 rounded-lg text-sm font-medium transition-all",
                        lineSpacing === spacing
                          ? "bg-amber-500 text-white"
                          : "bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300"
                      )}
                    >
                      {spacing}
                    </button>
                  ))}
                </div>
              </div>

              {/* Speed */}
              <div>
                <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-3 block">
                  Reading Speed
                </label>
                <div className="flex gap-2 flex-wrap">
                  {SPEED_OPTIONS.map((s) => (
                    <button
                      key={s}
                      onClick={() => setSpeed(s)}
                      className={cn(
                        "px-4 py-2 rounded-lg text-sm font-medium transition-all",
                        speed === s
                          ? "bg-amber-500 text-white"
                          : "bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300"
                      )}
                    >
                      {s}x
                    </button>
                  ))}
                </div>
              </div>

              {/* Accessibility Options */}
              <div className="space-y-3">
                <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300 block">
                  Accessibility Options
                </label>

                {/* Dyslexic Font */}
                <button
                  onClick={() => setDyslexicFont(!dyslexicFont)}
                  className="w-full flex items-center justify-between p-3 bg-zinc-50 dark:bg-zinc-800 rounded-xl"
                >
                  <span className="text-sm">Dyslexic-friendly font</span>
                  <div className={cn(
                    "w-10 h-6 rounded-full transition-colors flex items-center px-1",
                    dyslexicFont ? "bg-amber-500" : "bg-zinc-300 dark:bg-zinc-600"
                  )}>
                    <div className={cn(
                      "w-4 h-4 rounded-full bg-white transition-transform",
                      dyslexicFont && "translate-x-4"
                    )} />
                  </div>
                </button>

                {/* High Contrast */}
                <button
                  onClick={() => setHighContrast(!highContrast)}
                  className="w-full flex items-center justify-between p-3 bg-zinc-50 dark:bg-zinc-800 rounded-xl"
                >
                  <span className="text-sm">High contrast mode</span>
                  <div className={cn(
                    "w-10 h-6 rounded-full transition-colors flex items-center px-1",
                    highContrast ? "bg-amber-500" : "bg-zinc-300 dark:bg-zinc-600"
                  )}>
                    <div className={cn(
                      "w-4 h-4 rounded-full bg-white transition-transform",
                      highContrast && "translate-x-4"
                    )} />
                  </div>
                </button>
              </div>

              {/* Audio Sync Highlighting */}
              <div className="space-y-3">
                <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300 block">
                  Audio Sync Highlighting
                </label>

                {/* Highlight Sentences */}
                <button
                  onClick={() => setHighlightSentences(!highlightSentences)}
                  className="w-full flex items-center justify-between p-3 bg-zinc-50 dark:bg-zinc-800 rounded-xl"
                >
                  <span className="text-sm">Highlight Sentences</span>
                  <div className={cn(
                    "w-10 h-6 rounded-full transition-colors flex items-center px-1",
                    highlightSentences ? "bg-amber-500" : "bg-zinc-300 dark:bg-zinc-600"
                  )}>
                    <div className={cn(
                      "w-4 h-4 rounded-full bg-white transition-transform",
                      highlightSentences && "translate-x-4"
                    )} />
                  </div>
                </button>

                {/* Highlight Words */}
                <button
                  onClick={() => setHighlightWords(!highlightWords)}
                  className="w-full flex items-center justify-between p-3 bg-zinc-50 dark:bg-zinc-800 rounded-xl"
                >
                  <span className="text-sm">Highlight Words</span>
                  <div className={cn(
                    "w-10 h-6 rounded-full transition-colors flex items-center px-1",
                    highlightWords ? "bg-amber-500" : "bg-zinc-300 dark:bg-zinc-600"
                  )}>
                    <div className={cn(
                      "w-4 h-4 rounded-full bg-white transition-transform",
                      highlightWords && "translate-x-4"
                    )} />
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================ */}
      {/* GO TO PAGE MODAL */}
      {/* ============================================ */}
      {showGoToPage && (
        <div className="fixed inset-0 z-60 bg-black/50 flex items-center justify-center" onClick={() => setShowGoToPage(false)}>
          <div
            className="bg-white dark:bg-zinc-900 rounded-2xl p-6 w-80 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-semibold mb-4">Go to Page</h3>
            <input
              type="number"
              value={goToPageInput}
              onChange={(e) => setGoToPageInput(e.target.value)}
              placeholder={`1 - ${totalPages}`}
              min={1}
              max={totalPages}
              className="w-full px-4 py-3 border border-zinc-300 dark:border-zinc-700 rounded-xl text-center text-lg bg-transparent mb-4"
              autoFocus
            />
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setShowGoToPage(false)}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                onClick={handleGoToPage}
                disabled={!goToPageInput}
                className="flex-1 bg-amber-500 hover:bg-amber-600"
              >
                Go
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================ */}
      {/* SEARCH MODAL */}
      {/* ============================================ */}
      {showSearchModal && (
        <div className="fixed inset-0 z-60 bg-black/50 flex items-start justify-center pt-20" onClick={() => setShowSearchModal(false)}>
          <div
            className="bg-white dark:bg-zinc-900 rounded-2xl p-4 w-full max-w-md mx-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 mb-4">
              <Search className="w-5 h-5 text-zinc-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search inside book..."
                className="flex-1 bg-transparent text-lg outline-none"
                autoFocus
              />
              <button
                onClick={() => setShowSearchModal(false)}
                className="p-1 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {searchQuery && (
              <div className="border-t border-zinc-200 dark:border-zinc-700 pt-3">
                <p className="text-sm text-zinc-500 text-center py-4">
                  Search results will appear here...
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ============================================ */}
      {/* BOOKMARKS & HIGHLIGHTS MODAL */}
      {/* ============================================ */}
      {showBookmarksModal && (
        <div className="fixed inset-0 z-60 bg-black/50 flex items-end justify-center" onClick={() => setShowBookmarksModal(false)}>
          <div
            className="bg-white dark:bg-zinc-900 rounded-t-2xl w-full max-w-lg max-h-[80vh] flex flex-col animate-in slide-in-from-bottom"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-200 dark:border-zinc-800">
              <h3 className="text-lg font-semibold">Bookmarks & Highlights</h3>
              <button
                onClick={() => setShowBookmarksModal(false)}
                className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              {bookmarks.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <Bookmark className="w-12 h-12 text-zinc-300 mb-3" />
                  <p className="text-zinc-500">No bookmarks or highlights yet</p>
                  <p className="text-sm text-zinc-400 mt-1">
                    Tap the bookmark icon to save your place
                  </p>
                </div>
              ) : (
                bookmarks.map((item, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      setCurrentPage(item.page);
                      setShowBookmarksModal(false);
                    }}
                    className="w-full px-4 py-4 text-left hover:bg-zinc-50 dark:hover:bg-zinc-800 border-b border-zinc-100 dark:border-zinc-800"
                  >
                    <div className="flex items-start gap-3">
                      <div className={cn(
                        "w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0",
                        item.type === 'bookmark' ? "bg-amber-100 text-amber-600" : "bg-yellow-100 text-yellow-600"
                      )}>
                        <Bookmark className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">Page {item.page}</p>
                        <p className="text-xs text-zinc-500 mt-0.5 truncate">{item.text}</p>
                      </div>
                      <span className="text-xs text-zinc-400 uppercase">
                        {item.type}
                      </span>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* ============================================ */}
      {/* SLEEP TIMER MODAL */}
      {/* ============================================ */}
      {showSleepTimerModal && (
        <div className="fixed inset-0 z-60 bg-black/50 flex items-end justify-center" onClick={() => setShowSleepTimerModal(false)}>
          <div
            className="bg-white dark:bg-zinc-900 rounded-t-2xl w-full max-w-lg animate-in slide-in-from-bottom"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-200 dark:border-zinc-800">
              <h3 className="text-lg font-semibold">Sleep Timer</h3>
              <button
                onClick={() => setShowSleepTimerModal(false)}
                className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-2">
              {SLEEP_TIMER_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  onClick={() => handleSleepTimerSelect(option.value)}
                  className={cn(
                    "w-full px-4 py-3 text-left text-sm rounded-lg flex items-center justify-between",
                    sleepTimer === option.value
                      ? "bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400"
                      : "hover:bg-zinc-100 dark:hover:bg-zinc-800"
                  )}
                >
                  <span>{option.label}</span>
                  {sleepTimer === option.value && <Check className="w-4 h-4" />}
                </button>
              ))}
            </div>
            {sleepTimerRemaining && sleepTimerRemaining > 0 && (
              <div className="px-4 pb-4">
                <p className="text-sm text-center text-amber-600 dark:text-amber-400">
                  Audio will stop in {sleepTimerRemaining} minutes
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ============================================ */}
      {/* FEEDBACK MODAL */}
      {/* ============================================ */}
      {showFeedbackModal && (
        <div className="fixed inset-0 z-60 bg-black/50 flex items-center justify-center p-4" onClick={() => setShowFeedbackModal(false)}>
          <div
            className="bg-white dark:bg-zinc-900 rounded-2xl w-full max-w-md shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-200 dark:border-zinc-800">
              <h3 className="text-lg font-semibold">Send Feedback</h3>
              <button
                onClick={() => setShowFeedbackModal(false)}
                className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4">
              <textarea
                value={feedbackText}
                onChange={(e) => setFeedbackText(e.target.value)}
                placeholder="Tell us what you think about this reading experience..."
                rows={4}
                className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded-xl bg-transparent resize-none"
              />
              <div className="flex gap-3 mt-4">
                <Button
                  variant="outline"
                  onClick={() => setShowFeedbackModal(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleFeedbackSubmit}
                  disabled={!feedbackText.trim()}
                  className="flex-1 bg-amber-500 hover:bg-amber-600"
                >
                  Submit
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Close speed menu when clicking outside */}
      {showSpeedMenu && (
        <div
          className="fixed inset-0 z-50"
          onClick={() => setShowSpeedMenu(false)}
        />
      )}

      {/* ============================================ */}
      {/* VOICE & LANGUAGE SELECTOR */}
      {/* ============================================ */}
      <VoiceLanguageSelector
        isOpen={showVoiceLanguageSelector}
        onClose={() => setShowVoiceLanguageSelector(false)}
        currentLanguageCode={selectedLanguage.code}
        currentVoiceId={selectedVoice.id}
        onSelectLanguage={handleSelectLanguage}
        onSelectVoice={handleSelectVoice}
      />
    </div>
  );
}
