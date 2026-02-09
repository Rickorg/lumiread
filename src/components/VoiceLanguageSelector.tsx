'use client';

import { useState, useMemo } from 'react';
import {
  X, Search, Star, ChevronRight, Filter, Plus, Heart, Check
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import {
  LANGUAGES, VOICES, TONE_OPTIONS, AGE_OPTIONS, CONTENT_TYPE_OPTIONS,
  getFeaturedVoices, getNewVoices, getFavoriteVoices, getVoicesByLanguage,
  type Language, type Voice, type VoiceFilters, type VoiceTone, type VoiceAge, type ContentType
} from '@/lib/voice-language-data';

interface VoiceLanguageSelectorProps {
  isOpen: boolean;
  onClose: () => void;
  currentLanguageCode: string;
  currentVoiceId?: string;
  onSelectLanguage: (language: Language) => void;
  onSelectVoice: (voice: Voice) => void;
}

type TabType = 'languages' | 'voices';

export function VoiceLanguageSelector({
  isOpen,
  onClose,
  currentLanguageCode,
  currentVoiceId,
  onSelectLanguage,
  onSelectVoice
}: VoiceLanguageSelectorProps) {
  const [activeTab, setActiveTab] = useState<TabType>('voices');
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [recentLanguages, setRecentLanguages] = useState<string[]>(['en-US', 'es-ES', 'fr-FR']);

  // Filter states
  const [selectedLanguageFilter, setSelectedLanguageFilter] = useState<string | null>(null);
  const [selectedTones, setSelectedTones] = useState<VoiceTone[]>([]);
  const [selectedGender, setSelectedGender] = useState<'female' | 'male' | null>(null);
  const [selectedAges, setSelectedAges] = useState<VoiceAge[]>([]);
  const [selectedContentTypes, setSelectedContentTypes] = useState<ContentType[]>([]);

  // Memoized filtered data
  const filteredLanguages = useMemo(() => {
    if (!searchQuery) return LANGUAGES;
    const q = searchQuery.toLowerCase();
    return LANGUAGES.filter(lang =>
      lang.name.toLowerCase().includes(q) ||
      lang.nativeName.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const recentLanguagesList = useMemo(() => {
    return LANGUAGES.filter(lang => recentLanguages.includes(lang.code));
  }, [recentLanguages]);

  const filteredVoices = useMemo(() => {
    let voices = VOICES;

    // Apply search
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      voices = voices.filter(v =>
        v.name.toLowerCase().includes(q) ||
        v.language.toLowerCase().includes(q)
      );
    }

    // Apply filters
    if (selectedLanguageFilter) {
      voices = voices.filter(v => v.languageCode === selectedLanguageFilter);
    }
    if (selectedTones.length > 0) {
      voices = voices.filter(v => selectedTones.includes(v.tone));
    }
    if (selectedGender) {
      voices = voices.filter(v => v.gender === selectedGender);
    }
    if (selectedAges.length > 0) {
      voices = voices.filter(v => selectedAges.includes(v.age));
    }
    if (selectedContentTypes.length > 0) {
      voices = voices.filter(v => v.contentTypes.some(ct => selectedContentTypes.includes(ct)));
    }

    return voices;
  }, [searchQuery, selectedLanguageFilter, selectedTones, selectedGender, selectedAges, selectedContentTypes]);

  const favoriteVoices = getFavoriteVoices();
  const featuredVoices = getFeaturedVoices();
  const newVoices = getNewVoices();

  const hasActiveFilters = selectedLanguageFilter || selectedTones.length > 0 ||
    selectedGender || selectedAges.length > 0 || selectedContentTypes.length > 0;

  const clearFilters = () => {
    setSelectedLanguageFilter(null);
    setSelectedTones([]);
    setSelectedGender(null);
    setSelectedAges([]);
    setSelectedContentTypes([]);
  };

  const toggleTone = (tone: VoiceTone) => {
    setSelectedTones(prev =>
      prev.includes(tone) ? prev.filter(t => t !== tone) : [...prev, tone]
    );
  };

  const toggleAge = (age: VoiceAge) => {
    setSelectedAges(prev =>
      prev.includes(age) ? prev.filter(a => a !== age) : [...prev, age]
    );
  };

  const toggleContentType = (ct: ContentType) => {
    setSelectedContentTypes(prev =>
      prev.includes(ct) ? prev.filter(c => c !== ct) : [...prev, ct]
    );
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-70 bg-black/50 flex items-end justify-center" onClick={onClose}>
      <div
        className="bg-white dark:bg-zinc-900 rounded-t-2xl w-full max-w-lg h-[85vh] flex flex-col animate-in slide-in-from-bottom"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-200 dark:border-zinc-800">
          <h3 className="text-lg font-semibold">Voice Library</h3>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowFilters(true)}
              className={cn(
                "p-2 rounded-full transition-colors",
                hasActiveFilters
                  ? "bg-amber-100 text-amber-600"
                  : "hover:bg-zinc-100 dark:hover:bg-zinc-800"
              )}
            >
              <Filter className="w-5 h-5" />
            </button>
            <button className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full">
              <Search className="w-5 h-5" />
            </button>
            <button
              onClick={onClose}
              className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="px-4 py-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={activeTab === 'languages' ? "Search languages..." : "Search voices..."}
              className="pl-10"
            />
          </div>
        </div>

        {/* Tabs */}
        <div className="flex px-4 border-b border-zinc-200 dark:border-zinc-800">
          <button
            onClick={() => setActiveTab('languages')}
            className={cn(
              "flex-1 py-3 text-sm font-medium border-b-2 transition-colors",
              activeTab === 'languages'
                ? "border-amber-500 text-amber-600"
                : "border-transparent text-zinc-500 hover:text-zinc-700"
            )}
          >
            Languages
          </button>
          <button
            onClick={() => setActiveTab('voices')}
            className={cn(
              "flex-1 py-3 text-sm font-medium border-b-2 transition-colors",
              activeTab === 'voices'
                ? "border-amber-500 text-amber-600"
                : "border-transparent text-zinc-500 hover:text-zinc-700"
            )}
          >
            Voices
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {activeTab === 'languages' ? (
            <div className="p-4">
              {/* Recent Languages */}
              {recentLanguagesList.length > 0 && !searchQuery && (
                <div className="mb-6">
                  <h4 className="text-sm font-medium text-zinc-500 mb-3">Recent</h4>
                  <div className="flex flex-wrap gap-2">
                    {recentLanguagesList.map((lang) => (
                      <button
                        key={lang.code}
                        onClick={() => onSelectLanguage(lang)}
                        className={cn(
                          "flex items-center gap-2 px-3 py-2 rounded-lg border transition-colors",
                          currentLanguageCode === lang.code
                            ? "border-amber-500 bg-amber-50 dark:bg-amber-900/20"
                            : "border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800"
                        )}
                      >
                        <span className="text-xl">{lang.flag}</span>
                        <span className="text-sm">{lang.name}</span>
                        {currentLanguageCode === lang.code && (
                          <Check className="w-4 h-4 text-amber-600" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* All Languages */}
              <h4 className="text-sm font-medium text-zinc-500 mb-3">All Languages</h4>
              <div className="space-y-1">
                {filteredLanguages.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => onSelectLanguage(lang)}
                    className={cn(
                      "w-full flex items-center gap-3 px-3 py-3 rounded-lg transition-colors",
                      currentLanguageCode === lang.code
                        ? "bg-amber-50 dark:bg-amber-900/20"
                        : "hover:bg-zinc-50 dark:hover:bg-zinc-800"
                    )}
                  >
                    <span className="text-2xl">{lang.flag}</span>
                    <div className="flex-1 text-left">
                      <p className="font-medium text-sm">{lang.name}</p>
                      <p className="text-xs text-zinc-500">{lang.nativeName}</p>
                    </div>
                    {currentLanguageCode === lang.code && (
                      <Check className="w-5 h-5 text-amber-600" />
                    )}
                    <ChevronRight className="w-4 h-4 text-zinc-400" />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="p-4">
              {/* Shortcuts/Favorites */}
              {favoriteVoices.length > 0 && !searchQuery && !hasActiveFilters && (
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-sm font-semibold">Shortcuts</h4>
                    <button className="p-1 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded">
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex gap-4 overflow-x-auto pb-2">
                    {favoriteVoices.map((voice) => (
                      <button
                        key={voice.id}
                        onClick={() => onSelectVoice(voice)}
                        className="flex flex-col items-center min-w-[70px]"
                      >
                        <div className={cn(
                          "relative w-16 h-16 rounded-full overflow-hidden mb-2",
                          currentVoiceId === voice.id && "ring-2 ring-amber-500"
                        )}>
                          {/* Avatar placeholder with language flag */}
                          <div className="w-full h-full bg-gradient-to-br from-zinc-100 to-zinc-200 dark:from-zinc-700 dark:to-zinc-800 flex items-center justify-center">
                            <span className="text-2xl">
                              {LANGUAGES.find(l => l.code === voice.languageCode)?.flag || '🗣️'}
                            </span>
                          </div>
                          {currentVoiceId === voice.id && (
                            <div className="absolute bottom-0 right-0 w-5 h-5 bg-amber-500 rounded-full flex items-center justify-center">
                              <Check className="w-3 h-3 text-white" />
                            </div>
                          )}
                          <Heart className="absolute top-0 right-0 w-4 h-4 text-rose-500 fill-rose-500" />
                        </div>
                        <p className="text-xs font-medium truncate max-w-[70px]">{voice.name}</p>
                        <p className="text-[10px] text-zinc-500">{voice.description}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Featured */}
              {featuredVoices.length > 0 && !searchQuery && !hasActiveFilters && (
                <div className="mb-6">
                  <h4 className="text-sm font-semibold mb-3">Featured</h4>
                  <div className="flex gap-3 overflow-x-auto pb-2">
                    {featuredVoices.map((voice) => (
                      <button
                        key={voice.id}
                        onClick={() => onSelectVoice(voice)}
                        className={cn(
                          "flex flex-col items-center p-3 rounded-xl border min-w-[100px]",
                          currentVoiceId === voice.id
                            ? "border-amber-500 bg-amber-50 dark:bg-amber-900/20"
                            : "border-zinc-200 dark:border-zinc-700"
                        )}
                      >
                        <div className="w-14 h-14 rounded-full bg-gradient-to-br from-zinc-100 to-zinc-200 dark:from-zinc-700 dark:to-zinc-800 flex items-center justify-center mb-2">
                          <span className="text-xl">
                            {LANGUAGES.find(l => l.code === voice.languageCode)?.flag || '🗣️'}
                          </span>
                        </div>
                        <p className="text-xs font-medium">{voice.name}</p>
                        <p className="text-[10px] text-zinc-500">{voice.description}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* New Voices */}
              {newVoices.length > 0 && !searchQuery && !hasActiveFilters && (
                <div className="mb-6">
                  <div className="flex items-center gap-2 mb-3">
                    <h4 className="text-sm font-semibold">New</h4>
                    <ChevronRight className="w-4 h-4 text-zinc-400" />
                  </div>
                  <div className="space-y-2">
                    {newVoices.map((voice) => (
                      <VoiceListItem
                        key={voice.id}
                        voice={voice}
                        isSelected={currentVoiceId === voice.id}
                        onSelect={() => onSelectVoice(voice)}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* All Voices or Filtered Results */}
              <div>
                <h4 className="text-sm font-semibold mb-3">
                  {hasActiveFilters || searchQuery ? 'Results' : 'Best Storytellers'}
                </h4>
                <div className="space-y-2">
                  {filteredVoices.map((voice) => (
                    <VoiceListItem
                      key={voice.id}
                      voice={voice}
                      isSelected={currentVoiceId === voice.id}
                      onSelect={() => onSelectVoice(voice)}
                    />
                  ))}
                  {filteredVoices.length === 0 && (
                    <p className="text-center text-zinc-500 py-8">No voices found</p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Filter Sheet */}
        {showFilters && (
          <div className="absolute inset-0 bg-white dark:bg-zinc-900 z-10 flex flex-col rounded-t-2xl">
            <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-200 dark:border-zinc-800">
              <button
                onClick={() => setShowFilters(false)}
                className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
              <h3 className="text-lg font-semibold">Filters</h3>
              <button
                onClick={clearFilters}
                className="text-sm text-amber-600 font-medium"
              >
                Clear
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-6">
              {/* Language Filter */}
              <div>
                <h4 className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-3">Language</h4>
                <div className="flex flex-wrap gap-2">
                  {['en-US', 'es-ES', 'fr-FR', 'zh-CN', 'ar-SA'].map((code) => {
                    const lang = LANGUAGES.find(l => l.code === code);
                    return (
                      <button
                        key={code}
                        onClick={() => setSelectedLanguageFilter(selectedLanguageFilter === code ? null : code)}
                        className={cn(
                          "px-3 py-2 rounded-full text-sm border transition-colors",
                          selectedLanguageFilter === code
                            ? "bg-zinc-900 text-white border-zinc-900 dark:bg-white dark:text-zinc-900"
                            : "border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800"
                        )}
                      >
                        {lang?.name.split(' ')[0] || code}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Timbre/Tone */}
              <div>
                <h4 className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-3">Timbre</h4>
                <div className="flex flex-wrap gap-2">
                  {TONE_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => toggleTone(opt.value)}
                      className={cn(
                        "px-3 py-2 rounded-full text-sm border transition-colors",
                        selectedTones.includes(opt.value)
                          ? "bg-zinc-900 text-white border-zinc-900 dark:bg-white dark:text-zinc-900"
                          : "border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800"
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Gender */}
              <div>
                <h4 className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-3">Gender</h4>
                <div className="flex gap-2">
                  {['female', 'male'].map((g) => (
                    <button
                      key={g}
                      onClick={() => setSelectedGender(selectedGender === g ? null : g as 'female' | 'male')}
                      className={cn(
                        "px-4 py-2 rounded-full text-sm border transition-colors capitalize",
                        selectedGender === g
                          ? "bg-zinc-900 text-white border-zinc-900 dark:bg-white dark:text-zinc-900"
                          : "border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800"
                      )}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              {/* Age */}
              <div>
                <h4 className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-3">Age</h4>
                <div className="flex flex-wrap gap-2">
                  {AGE_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => toggleAge(opt.value)}
                      className={cn(
                        "px-3 py-2 rounded-full text-sm border transition-colors",
                        selectedAges.includes(opt.value)
                          ? "bg-zinc-900 text-white border-zinc-900 dark:bg-white dark:text-zinc-900"
                          : "border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800"
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Content Type */}
              <div>
                <h4 className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-3">Content Type</h4>
                <div className="flex flex-wrap gap-2">
                  {CONTENT_TYPE_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => toggleContentType(opt.value)}
                      className={cn(
                        "px-3 py-2 rounded-full text-sm border transition-colors",
                        selectedContentTypes.includes(opt.value)
                          ? "bg-zinc-900 text-white border-zinc-900 dark:bg-white dark:text-zinc-900"
                          : "border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800"
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-zinc-200 dark:border-zinc-800">
              <Button
                onClick={() => setShowFilters(false)}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-6 rounded-full text-base"
              >
                Show All Voices
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Voice list item component
function VoiceListItem({ voice, isSelected, onSelect }: { voice: Voice; isSelected: boolean; onSelect: () => void }) {
  return (
    <button
      onClick={onSelect}
      className={cn(
        "w-full flex items-center gap-3 px-3 py-3 rounded-lg transition-colors",
        isSelected
          ? "bg-amber-50 dark:bg-amber-900/20"
          : "hover:bg-zinc-50 dark:hover:bg-zinc-800"
      )}
    >
      <div className="relative w-12 h-12 rounded-full bg-gradient-to-br from-zinc-100 to-zinc-200 dark:from-zinc-700 dark:to-zinc-800 flex items-center justify-center flex-shrink-0">
        <span className="text-lg">
          {LANGUAGES.find(l => l.code === voice.languageCode)?.flag || '🗣️'}
        </span>
        {voice.isNew && (
          <span className="absolute -top-1 -left-1 px-1.5 py-0.5 bg-amber-400 text-[8px] font-bold text-amber-900 rounded">
            NEW
          </span>
        )}
      </div>
      <div className="flex-1 text-left">
        <div className="flex items-center gap-2">
          <p className="font-medium text-sm">{voice.name}</p>
          {voice.isFeatured && <Check className="w-3 h-3 text-blue-500" />}
        </div>
        <p className="text-xs text-zinc-500">
          {voice.language.split(' ')[0]} · {voice.description}
        </p>
      </div>
      <div className="flex items-center gap-1 text-sm text-zinc-500">
        <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
        <span>{voice.rating}</span>
        <ChevronRight className="w-4 h-4 text-zinc-400 ml-1" />
      </div>
    </button>
  );
}
