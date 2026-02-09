// LUMIREAD — VOICE & LANGUAGE DATA

export type VoiceTone = 'warm' | 'crisp' | 'relaxed' | 'energetic' | 'neutral' | 'bright' | 'rich' | 'soft' | 'textured';
export type VoiceGender = 'female' | 'male';
export type VoiceAge = 'child' | 'teen' | 'young-adult' | 'middle-aged' | 'senior';
export type ContentType = 'article' | 'fiction' | 'news' | 'non-fiction' | 'research';

export interface Language {
  code: string;
  name: string;
  nativeName: string;
  flag: string;
  isRecent?: boolean;
}

export interface Voice {
  id: string;
  name: string;
  language: string;
  languageCode: string;
  tone: VoiceTone;
  gender: VoiceGender;
  age: VoiceAge;
  contentTypes: ContentType[];
  rating: number;
  isNew?: boolean;
  isFeatured?: boolean;
  isFavorite?: boolean;
  avatar?: string;
  description?: string;
}

// ~90 Languages
export const LANGUAGES: Language[] = [
  // Major languages
  { code: 'en-US', name: 'English (US)', nativeName: 'English', flag: '🇺🇸' },
  { code: 'en-GB', name: 'English (UK)', nativeName: 'English', flag: '🇬🇧' },
  { code: 'en-AU', name: 'English (Australia)', nativeName: 'English', flag: '🇦🇺' },
  { code: 'en-CA', name: 'English (Canada)', nativeName: 'English', flag: '🇨🇦' },
  { code: 'en-IN', name: 'English (India)', nativeName: 'English', flag: '🇮🇳' },
  { code: 'es-ES', name: 'Spanish (Spain)', nativeName: 'Español', flag: '🇪🇸' },
  { code: 'es-MX', name: 'Spanish (Mexico)', nativeName: 'Español', flag: '🇲🇽' },
  { code: 'es-AR', name: 'Spanish (Argentina)', nativeName: 'Español', flag: '🇦🇷' },
  { code: 'fr-FR', name: 'French (France)', nativeName: 'Français', flag: '🇫🇷' },
  { code: 'fr-CA', name: 'French (Canada)', nativeName: 'Français', flag: '🇨🇦' },
  { code: 'de-DE', name: 'German', nativeName: 'Deutsch', flag: '🇩🇪' },
  { code: 'de-AT', name: 'German (Austria)', nativeName: 'Deutsch', flag: '🇦🇹' },
  { code: 'de-CH', name: 'German (Switzerland)', nativeName: 'Deutsch', flag: '🇨🇭' },
  { code: 'it-IT', name: 'Italian', nativeName: 'Italiano', flag: '🇮🇹' },
  { code: 'pt-BR', name: 'Portuguese (Brazil)', nativeName: 'Português', flag: '🇧🇷' },
  { code: 'pt-PT', name: 'Portuguese (Portugal)', nativeName: 'Português', flag: '🇵🇹' },
  { code: 'zh-CN', name: 'Chinese (Simplified)', nativeName: '中文', flag: '🇨🇳' },
  { code: 'zh-TW', name: 'Chinese (Traditional)', nativeName: '中文', flag: '🇹🇼' },
  { code: 'zh-HK', name: 'Chinese (Hong Kong)', nativeName: '中文', flag: '🇭🇰' },
  { code: 'ja-JP', name: 'Japanese', nativeName: '日本語', flag: '🇯🇵' },
  { code: 'ko-KR', name: 'Korean', nativeName: '한국어', flag: '🇰🇷' },
  { code: 'ar-SA', name: 'Arabic (Saudi)', nativeName: 'العربية', flag: '🇸🇦' },
  { code: 'ar-EG', name: 'Arabic (Egypt)', nativeName: 'العربية', flag: '🇪🇬' },
  { code: 'ar-AE', name: 'Arabic (UAE)', nativeName: 'العربية', flag: '🇦🇪' },
  { code: 'ru-RU', name: 'Russian', nativeName: 'Русский', flag: '🇷🇺' },
  { code: 'hi-IN', name: 'Hindi', nativeName: 'हिन्दी', flag: '🇮🇳' },
  { code: 'bn-BD', name: 'Bengali', nativeName: 'বাংলা', flag: '🇧🇩' },
  { code: 'pa-IN', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', flag: '🇮🇳' },
  { code: 'ta-IN', name: 'Tamil', nativeName: 'தமிழ்', flag: '🇮🇳' },
  { code: 'te-IN', name: 'Telugu', nativeName: 'తెలుగు', flag: '🇮🇳' },
  { code: 'mr-IN', name: 'Marathi', nativeName: 'मराठी', flag: '🇮🇳' },
  { code: 'gu-IN', name: 'Gujarati', nativeName: 'ગુજરાતી', flag: '🇮🇳' },
  { code: 'kn-IN', name: 'Kannada', nativeName: 'ಕನ್ನಡ', flag: '🇮🇳' },
  { code: 'ml-IN', name: 'Malayalam', nativeName: 'മലയാളം', flag: '🇮🇳' },
  { code: 'ur-PK', name: 'Urdu', nativeName: 'اردو', flag: '🇵🇰' },
  { code: 'tr-TR', name: 'Turkish', nativeName: 'Türkçe', flag: '🇹🇷' },
  { code: 'vi-VN', name: 'Vietnamese', nativeName: 'Tiếng Việt', flag: '🇻🇳' },
  { code: 'th-TH', name: 'Thai', nativeName: 'ไทย', flag: '🇹🇭' },
  { code: 'id-ID', name: 'Indonesian', nativeName: 'Bahasa Indonesia', flag: '🇮🇩' },
  { code: 'ms-MY', name: 'Malay', nativeName: 'Bahasa Melayu', flag: '🇲🇾' },
  { code: 'fil-PH', name: 'Filipino', nativeName: 'Filipino', flag: '🇵🇭' },
  { code: 'pl-PL', name: 'Polish', nativeName: 'Polski', flag: '🇵🇱' },
  { code: 'uk-UA', name: 'Ukrainian', nativeName: 'Українська', flag: '🇺🇦' },
  { code: 'nl-NL', name: 'Dutch', nativeName: 'Nederlands', flag: '🇳🇱' },
  { code: 'nl-BE', name: 'Dutch (Belgium)', nativeName: 'Nederlands', flag: '🇧🇪' },
  { code: 'sv-SE', name: 'Swedish', nativeName: 'Svenska', flag: '🇸🇪' },
  { code: 'da-DK', name: 'Danish', nativeName: 'Dansk', flag: '🇩🇰' },
  { code: 'no-NO', name: 'Norwegian', nativeName: 'Norsk', flag: '🇳🇴' },
  { code: 'fi-FI', name: 'Finnish', nativeName: 'Suomi', flag: '🇫🇮' },
  { code: 'cs-CZ', name: 'Czech', nativeName: 'Čeština', flag: '🇨🇿' },
  { code: 'sk-SK', name: 'Slovak', nativeName: 'Slovenčina', flag: '🇸🇰' },
  { code: 'hu-HU', name: 'Hungarian', nativeName: 'Magyar', flag: '🇭🇺' },
  { code: 'ro-RO', name: 'Romanian', nativeName: 'Română', flag: '🇷🇴' },
  { code: 'bg-BG', name: 'Bulgarian', nativeName: 'Български', flag: '🇧🇬' },
  { code: 'hr-HR', name: 'Croatian', nativeName: 'Hrvatski', flag: '🇭🇷' },
  { code: 'sr-RS', name: 'Serbian', nativeName: 'Српски', flag: '🇷🇸' },
  { code: 'sl-SI', name: 'Slovenian', nativeName: 'Slovenščina', flag: '🇸🇮' },
  { code: 'el-GR', name: 'Greek', nativeName: 'Ελληνικά', flag: '🇬🇷' },
  { code: 'he-IL', name: 'Hebrew', nativeName: 'עברית', flag: '🇮🇱' },
  { code: 'fa-IR', name: 'Persian', nativeName: 'فارسی', flag: '🇮🇷' },
  { code: 'sw-KE', name: 'Swahili', nativeName: 'Kiswahili', flag: '🇰🇪' },
  { code: 'af-ZA', name: 'Afrikaans', nativeName: 'Afrikaans', flag: '🇿🇦' },
  { code: 'zu-ZA', name: 'Zulu', nativeName: 'isiZulu', flag: '🇿🇦' },
  { code: 'am-ET', name: 'Amharic', nativeName: 'አማርኛ', flag: '🇪🇹' },
  { code: 'ca-ES', name: 'Catalan', nativeName: 'Català', flag: '🇪🇸' },
  { code: 'eu-ES', name: 'Basque', nativeName: 'Euskara', flag: '🇪🇸' },
  { code: 'gl-ES', name: 'Galician', nativeName: 'Galego', flag: '🇪🇸' },
  { code: 'cy-GB', name: 'Welsh', nativeName: 'Cymraeg', flag: '🏴󠁧󠁢󠁷󠁬󠁳󠁿' },
  { code: 'ga-IE', name: 'Irish', nativeName: 'Gaeilge', flag: '🇮🇪' },
  { code: 'is-IS', name: 'Icelandic', nativeName: 'Íslenska', flag: '🇮🇸' },
  { code: 'mt-MT', name: 'Maltese', nativeName: 'Malti', flag: '🇲🇹' },
  { code: 'et-EE', name: 'Estonian', nativeName: 'Eesti', flag: '🇪🇪' },
  { code: 'lv-LV', name: 'Latvian', nativeName: 'Latviešu', flag: '🇱🇻' },
  { code: 'lt-LT', name: 'Lithuanian', nativeName: 'Lietuvių', flag: '🇱🇹' },
  { code: 'ka-GE', name: 'Georgian', nativeName: 'ქართული', flag: '🇬🇪' },
  { code: 'hy-AM', name: 'Armenian', nativeName: 'Հայերdelays', flag: '🇦🇲' },
  { code: 'az-AZ', name: 'Azerbaijani', nativeName: 'Azərbaycan', flag: '🇦🇿' },
  { code: 'kk-KZ', name: 'Kazakh', nativeName: 'Қазақ', flag: '🇰🇿' },
  { code: 'uz-UZ', name: 'Uzbek', nativeName: 'Oʻzbek', flag: '🇺🇿' },
  { code: 'km-KH', name: 'Khmer', nativeName: 'ខ្មែរ', flag: '🇰🇭' },
  { code: 'lo-LA', name: 'Lao', nativeName: 'ລາວ', flag: '🇱🇦' },
  { code: 'my-MM', name: 'Burmese', nativeName: 'မြန်မာ', flag: '🇲🇲' },
  { code: 'ne-NP', name: 'Nepali', nativeName: 'नेपाली', flag: '🇳🇵' },
  { code: 'si-LK', name: 'Sinhala', nativeName: 'සිංහල', flag: '🇱🇰' },
  { code: 'mn-MN', name: 'Mongolian', nativeName: 'Монгол', flag: '🇲🇳' },
  { code: 'bo-CN', name: 'Tibetan', nativeName: 'བོད་སྐད', flag: '🇨🇳' },
  { code: 'ps-AF', name: 'Pashto', nativeName: 'پښتو', flag: '🇦🇫' },
  { code: 'so-SO', name: 'Somali', nativeName: 'Soomaali', flag: '🇸🇴' },
  { code: 'yo-NG', name: 'Yoruba', nativeName: 'Yorùbá', flag: '🇳🇬' },
  { code: 'ig-NG', name: 'Igbo', nativeName: 'Igbo', flag: '🇳🇬' },
  { code: 'ha-NG', name: 'Hausa', nativeName: 'Hausa', flag: '🇳🇬' },
];

// Voice database with neutral names (no celebrities)
export const VOICES: Voice[] = [
  // English US voices
  { id: 'samantha', name: 'Samantha', language: 'English (US)', languageCode: 'en-US', tone: 'warm', gender: 'female', age: 'young-adult', contentTypes: ['fiction', 'non-fiction'], rating: 4.8, isFavorite: true, isFeatured: true, description: 'Narrator' },
  { id: 'henry', name: 'Henry', language: 'English (US)', languageCode: 'en-US', tone: 'crisp', gender: 'male', age: 'middle-aged', contentTypes: ['non-fiction', 'news'], rating: 4.7, isFavorite: true, description: 'Narrator' },
  { id: 'nora', name: 'Nora', language: 'English (US)', languageCode: 'en-US', tone: 'relaxed', gender: 'female', age: 'middle-aged', contentTypes: ['fiction', 'article'], rating: 4.6, description: 'Velvet Narrator' },
  { id: 'marcus', name: 'Marcus', language: 'English (US)', languageCode: 'en-US', tone: 'energetic', gender: 'male', age: 'young-adult', contentTypes: ['news', 'article'], rating: 4.5, isNew: true, description: 'Energetic' },
  { id: 'elena', name: 'Elena', language: 'English (US)', languageCode: 'en-US', tone: 'soft', gender: 'female', age: 'young-adult', contentTypes: ['fiction'], rating: 4.4, description: 'Soft & Gentle' },
  { id: 'james', name: 'James', language: 'English (US)', languageCode: 'en-US', tone: 'rich', gender: 'male', age: 'senior', contentTypes: ['fiction', 'non-fiction'], rating: 4.7, isFeatured: true, description: 'Deep & Rich' },

  // English UK voices
  { id: 'rowan', name: 'Rowan', language: 'English (UK)', languageCode: 'en-GB', tone: 'warm', gender: 'male', age: 'middle-aged', contentTypes: ['fiction', 'non-fiction'], rating: 4.8, isNew: true, description: 'Dramatic' },
  { id: 'charlotte', name: 'Charlotte', language: 'English (UK)', languageCode: 'en-GB', tone: 'crisp', gender: 'female', age: 'young-adult', contentTypes: ['news', 'article'], rating: 4.6, description: 'British Accent' },
  { id: 'caleb', name: 'Caleb', language: 'English (US)', languageCode: 'en-US', tone: 'neutral', gender: 'male', age: 'young-adult', contentTypes: ['research', 'article'], rating: 4.0, isNew: true, description: 'Sophisticated' },

  // Spanish voices
  { id: 'mateo', name: 'Mateo', language: 'Spanish (Spain)', languageCode: 'es-ES', tone: 'warm', gender: 'male', age: 'young-adult', contentTypes: ['fiction', 'non-fiction'], rating: 4.7, isFeatured: true, description: 'Spanish Narrator' },
  { id: 'lucia', name: 'Lucia', language: 'Spanish (Spain)', languageCode: 'es-ES', tone: 'energetic', gender: 'female', age: 'young-adult', contentTypes: ['news', 'article'], rating: 4.5, description: 'Vibrant' },
  { id: 'carlos', name: 'Carlos', language: 'Spanish (Mexico)', languageCode: 'es-MX', tone: 'relaxed', gender: 'male', age: 'middle-aged', contentTypes: ['fiction'], rating: 4.6, description: 'Mexican Spanish' },
  { id: 'sofia', name: 'Sofia', language: 'Spanish (Mexico)', languageCode: 'es-MX', tone: 'warm', gender: 'female', age: 'young-adult', contentTypes: ['non-fiction'], rating: 4.4, description: 'Warm & Clear' },

  // French voices
  { id: 'geffen', name: 'Geffen', language: 'French (France)', languageCode: 'fr-FR', tone: 'soft', gender: 'female', age: 'young-adult', contentTypes: ['fiction', 'article'], rating: 4.8, isFeatured: true, description: 'Velvet Narrator' },
  { id: 'pierre', name: 'Pierre', language: 'French (France)', languageCode: 'fr-FR', tone: 'crisp', gender: 'male', age: 'middle-aged', contentTypes: ['non-fiction', 'research'], rating: 4.5, description: 'Parisian' },
  { id: 'amelie', name: 'Amelie', language: 'French (Canada)', languageCode: 'fr-CA', tone: 'warm', gender: 'female', age: 'young-adult', contentTypes: ['fiction'], rating: 4.4, description: 'Québécois' },

  // German voices
  { id: 'hans', name: 'Hans', language: 'German', languageCode: 'de-DE', tone: 'rich', gender: 'male', age: 'middle-aged', contentTypes: ['non-fiction', 'research'], rating: 4.6, description: 'Authoritative' },
  { id: 'greta', name: 'Greta', language: 'German', languageCode: 'de-DE', tone: 'warm', gender: 'female', age: 'young-adult', contentTypes: ['fiction', 'article'], rating: 4.5, isFeatured: true, description: 'Warm German' },

  // Italian voices
  { id: 'marco', name: 'Marco', language: 'Italian', languageCode: 'it-IT', tone: 'energetic', gender: 'male', age: 'young-adult', contentTypes: ['fiction', 'news'], rating: 4.5, description: 'Passionate' },
  { id: 'giulia', name: 'Giulia', language: 'Italian', languageCode: 'it-IT', tone: 'warm', gender: 'female', age: 'middle-aged', contentTypes: ['fiction', 'non-fiction'], rating: 4.6, description: 'Melodic' },

  // Portuguese voices
  { id: 'rafael', name: 'Rafael', language: 'Portuguese (Brazil)', languageCode: 'pt-BR', tone: 'relaxed', gender: 'male', age: 'young-adult', contentTypes: ['fiction', 'article'], rating: 4.5, description: 'Brazilian' },
  { id: 'camila', name: 'Camila', language: 'Portuguese (Brazil)', languageCode: 'pt-BR', tone: 'energetic', gender: 'female', age: 'young-adult', contentTypes: ['news', 'non-fiction'], rating: 4.4, isNew: true, description: 'Energetic' },

  // Chinese voices
  { id: 'wei', name: 'Wei', language: 'Chinese (Simplified)', languageCode: 'zh-CN', tone: 'neutral', gender: 'male', age: 'middle-aged', contentTypes: ['non-fiction', 'research'], rating: 4.5, description: 'Mandarin' },
  { id: 'mei', name: 'Mei', language: 'Chinese (Simplified)', languageCode: 'zh-CN', tone: 'warm', gender: 'female', age: 'young-adult', contentTypes: ['fiction', 'article'], rating: 4.6, isFeatured: true, description: 'Gentle Mandarin' },

  // Japanese voices
  { id: 'kenji', name: 'Kenji', language: 'Japanese', languageCode: 'ja-JP', tone: 'crisp', gender: 'male', age: 'middle-aged', contentTypes: ['non-fiction', 'news'], rating: 4.5, description: 'Professional' },
  { id: 'yuki', name: 'Yuki', language: 'Japanese', languageCode: 'ja-JP', tone: 'soft', gender: 'female', age: 'young-adult', contentTypes: ['fiction', 'article'], rating: 4.7, isFeatured: true, description: 'Soothing' },

  // Korean voices
  { id: 'joon', name: 'Joon', language: 'Korean', languageCode: 'ko-KR', tone: 'neutral', gender: 'male', age: 'young-adult', contentTypes: ['news', 'article'], rating: 4.4, description: 'Clear Korean' },
  { id: 'soo', name: 'Soo', language: 'Korean', languageCode: 'ko-KR', tone: 'warm', gender: 'female', age: 'young-adult', contentTypes: ['fiction', 'non-fiction'], rating: 4.5, description: 'Warm & Friendly' },

  // Arabic voices
  { id: 'omar', name: 'Omar', language: 'Arabic (Saudi)', languageCode: 'ar-SA', tone: 'rich', gender: 'male', age: 'middle-aged', contentTypes: ['non-fiction', 'research'], rating: 4.5, description: 'Classical Arabic' },
  { id: 'layla', name: 'Layla', language: 'Arabic (Egypt)', languageCode: 'ar-EG', tone: 'warm', gender: 'female', age: 'young-adult', contentTypes: ['fiction', 'article'], rating: 4.4, description: 'Egyptian Arabic' },

  // Russian voice
  { id: 'dmitri', name: 'Dmitri', language: 'Russian', languageCode: 'ru-RU', tone: 'rich', gender: 'male', age: 'middle-aged', contentTypes: ['fiction', 'non-fiction'], rating: 4.5, description: 'Deep Russian' },
  { id: 'natasha', name: 'Natasha', language: 'Russian', languageCode: 'ru-RU', tone: 'soft', gender: 'female', age: 'young-adult', contentTypes: ['fiction'], rating: 4.6, isFeatured: true, description: 'Gentle Russian' },

  // Hindi voice
  { id: 'arjun', name: 'Arjun', language: 'Hindi', languageCode: 'hi-IN', tone: 'warm', gender: 'male', age: 'young-adult', contentTypes: ['fiction', 'non-fiction'], rating: 4.4, description: 'Hindi Narrator' },
  { id: 'priya', name: 'Priya', language: 'Hindi', languageCode: 'hi-IN', tone: 'soft', gender: 'female', age: 'young-adult', contentTypes: ['fiction', 'article'], rating: 4.5, description: 'Gentle Hindi' },
];

// Filter types for voice selection
export interface VoiceFilters {
  language?: string;
  tone?: VoiceTone[];
  gender?: VoiceGender;
  age?: VoiceAge[];
  contentType?: ContentType[];
  onlyFavorites?: boolean;
  onlyFree?: boolean;
}

// Helper to get filtered voices
export function getFilteredVoices(filters: VoiceFilters): Voice[] {
  return VOICES.filter(voice => {
    if (filters.language && voice.languageCode !== filters.language) return false;
    if (filters.tone && filters.tone.length > 0 && !filters.tone.includes(voice.tone)) return false;
    if (filters.gender && voice.gender !== filters.gender) return false;
    if (filters.age && filters.age.length > 0 && !filters.age.includes(voice.age)) return false;
    if (filters.contentType && filters.contentType.length > 0 && !voice.contentTypes.some(ct => filters.contentType!.includes(ct))) return false;
    if (filters.onlyFavorites && !voice.isFavorite) return false;
    return true;
  });
}

// Get featured voices
export function getFeaturedVoices(): Voice[] {
  return VOICES.filter(v => v.isFeatured);
}

// Get new voices
export function getNewVoices(): Voice[] {
  return VOICES.filter(v => v.isNew);
}

// Get favorite voices
export function getFavoriteVoices(): Voice[] {
  return VOICES.filter(v => v.isFavorite);
}

// Get voices by language
export function getVoicesByLanguage(languageCode: string): Voice[] {
  return VOICES.filter(v => v.languageCode === languageCode);
}

// Tone/Timbre options for filter UI
export const TONE_OPTIONS: { value: VoiceTone; label: string }[] = [
  { value: 'bright', label: 'Bright' },
  { value: 'crisp', label: 'Crisp' },
  { value: 'neutral', label: 'Neutral' },
  { value: 'relaxed', label: 'Relaxed' },
  { value: 'rich', label: 'Rich' },
  { value: 'soft', label: 'Soft' },
  { value: 'textured', label: 'Textured' },
  { value: 'warm', label: 'Warm' },
  { value: 'energetic', label: 'Energetic' },
];

// Age options for filter UI
export const AGE_OPTIONS: { value: VoiceAge; label: string }[] = [
  { value: 'child', label: 'Child' },
  { value: 'teen', label: 'Teen' },
  { value: 'young-adult', label: 'Young Adult' },
  { value: 'middle-aged', label: 'Middle Aged' },
  { value: 'senior', label: 'Senior' },
];

// Content type options
export const CONTENT_TYPE_OPTIONS: { value: ContentType; label: string }[] = [
  { value: 'article', label: 'Article' },
  { value: 'fiction', label: 'Fiction' },
  { value: 'news', label: 'News' },
  { value: 'non-fiction', label: 'Non-Fiction' },
  { value: 'research', label: 'Research' },
];
