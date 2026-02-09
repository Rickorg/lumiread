// LUMIREAD — SETTINGS STORE WITH PERSISTENCE

export interface AppSettings {
  // Account
  userName: string;
  userEmail: string;
  subscription: 'Basic plan' | 'Pro plan' | 'Premium plan';

  // Reading Behavior
  autoPlayAudio: boolean;
  autoHidePlayer: boolean;
  mixBackgroundMusic: boolean;

  // Auto Skip Content
  autoSkipEnabled: boolean;
  autoSkipHeaders: boolean;
  autoSkipFooters: boolean;
  autoSkipFootnotes: boolean;
  autoSkipTables: boolean;
  autoSkipFormulas: boolean;
  autoSkipCitations: boolean;
  autoSkipUrls: boolean;
  autoSkipParentheses: boolean;
  autoSkipBrackets: boolean;
  autoSkipBraces: boolean;
  autoSkipMode: 'AI Enhanced' | 'Basic' | 'Off';

  // Goals & Files
  dailyGoalMinutes: number;
  weeklyScheduleDays: boolean[]; // [Sun, Mon, Tue, Wed, Thu, Fri, Sat]
  readingReminderEnabled: boolean;
  readingReminderTime: string; // "HH:MM AM/PM"
  filesSuggestions: boolean;

  // Voice Commands
  voiceCommandsEnabled: boolean;
  voiceActivationMode: 'hold-to-talk' | 'wake-word';
  wakePhrase: string;
  wakeSensitivity: number; // 0-100
  commandLanguage: 'English' | 'French' | 'Spanish';
  confirmSound: boolean;
}

export const DEFAULT_SETTINGS: AppSettings = {
  // Account
  userName: 'User',
  userEmail: 'user@example.com',
  subscription: 'Basic plan',

  // Reading Behavior
  autoPlayAudio: true,
  autoHidePlayer: false,
  mixBackgroundMusic: false,

  // Auto Skip Content
  autoSkipEnabled: true,
  autoSkipHeaders: true,
  autoSkipFooters: true,
  autoSkipFootnotes: true,
  autoSkipTables: true,
  autoSkipFormulas: true,
  autoSkipCitations: true,
  autoSkipUrls: true,
  autoSkipParentheses: true,
  autoSkipBrackets: true,
  autoSkipBraces: true,
  autoSkipMode: 'AI Enhanced',

  // Goals & Files
  dailyGoalMinutes: 30,
  weeklyScheduleDays: [false, true, true, true, true, true, false], // Mon-Fri
  readingReminderEnabled: false,
  readingReminderTime: '10:00 AM',
  filesSuggestions: true,

  // Voice Commands
  voiceCommandsEnabled: false,
  voiceActivationMode: 'hold-to-talk',
  wakePhrase: 'Hey LumiRead',
  wakeSensitivity: 50,
  commandLanguage: 'English',
  confirmSound: true,
};

const STORAGE_KEY = 'lumiread_settings';

// Load settings from localStorage
export function loadSettings(): AppSettings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      return { ...DEFAULT_SETTINGS, ...parsed };
    }
  } catch (error) {
    console.error('Failed to load settings:', error);
  }
  return DEFAULT_SETTINGS;
}

// Save settings to localStorage
export function saveSettings(settings: AppSettings): void {
  if (typeof window === 'undefined') return;

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch (error) {
    console.error('Failed to save settings:', error);
  }
}

// Update a single setting
export function updateSetting<K extends keyof AppSettings>(
  key: K,
  value: AppSettings[K]
): AppSettings {
  const current = loadSettings();
  const updated = { ...current, [key]: value };
  saveSettings(updated);
  return updated;
}

// Update multiple settings
export function updateSettings(partial: Partial<AppSettings>): AppSettings {
  const current = loadSettings();
  const updated = { ...current, ...partial };
  saveSettings(updated);
  return updated;
}

// Voice command types
export interface VoiceCommandResult {
  type: 'playback' | 'navigation' | 'speed' | 'volume' | 'bookmark' | 'search' | 'unknown';
  action: string;
  params?: Record<string, string | number>;
}

// Voice command parser with synonyms and slot filling
export function parseVoiceCommand(transcript: string): VoiceCommandResult {
  const text = transcript.toLowerCase().trim();

  // Playback commands
  if (/^(play|resume|start|continue)$/.test(text)) {
    return { type: 'playback', action: 'play' };
  }
  if (/^(pause|stop|halt)$/.test(text)) {
    return { type: 'playback', action: 'pause' };
  }
  if (/^(repeat that|rewind|go back a bit)$/.test(text)) {
    return { type: 'playback', action: 'rewind', params: { seconds: 10 } };
  }
  if (/^(skip forward|forward|skip ahead)$/.test(text)) {
    return { type: 'playback', action: 'forward', params: { seconds: 15 } };
  }
  if (/^(skip back|back|rewind a bit)$/.test(text)) {
    return { type: 'playback', action: 'back', params: { seconds: 10 } };
  }

  // Navigation commands
  if (/^(next chapter|go to next chapter|skip chapter)$/.test(text)) {
    return { type: 'navigation', action: 'next-chapter' };
  }
  if (/^(previous chapter|go to previous chapter|last chapter)$/.test(text)) {
    return { type: 'navigation', action: 'previous-chapter' };
  }

  const chapterMatch = text.match(/^go to chapter (\d+|one|two|three|four|five|six|seven|eight|nine|ten)$/);
  if (chapterMatch) {
    const chapterMap: Record<string, number> = {
      'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5,
      'six': 6, 'seven': 7, 'eight': 8, 'nine': 9, 'ten': 10
    };
    const chapter = chapterMap[chapterMatch[1]] || parseInt(chapterMatch[1]);
    return { type: 'navigation', action: 'goto-chapter', params: { chapter } };
  }

  if (/^(open library|go to library|show library)$/.test(text)) {
    return { type: 'navigation', action: 'library' };
  }

  // Speed commands
  if (/^(faster|speed up|increase speed)$/.test(text)) {
    return { type: 'speed', action: 'increase', params: { delta: 0.1 } };
  }
  if (/^(slower|slow down|decrease speed)$/.test(text)) {
    return { type: 'speed', action: 'decrease', params: { delta: 0.1 } };
  }

  // Volume commands
  if (/^(volume up|louder|increase volume)$/.test(text)) {
    return { type: 'volume', action: 'increase' };
  }
  if (/^(volume down|quieter|decrease volume)$/.test(text)) {
    return { type: 'volume', action: 'decrease' };
  }

  // Bookmark commands
  if (/^(bookmark this|add bookmark|save bookmark|bookmark here)$/.test(text)) {
    return { type: 'bookmark', action: 'create' };
  }

  // Search commands
  const searchMatch = text.match(/^search for (.+)$/);
  if (searchMatch) {
    return { type: 'search', action: 'query', params: { query: searchMatch[1] } };
  }

  return { type: 'unknown', action: text };
}

// Supported commands list for display
export const SUPPORTED_COMMANDS = [
  { phrase: '"Play" / "Resume"', action: 'Start audio' },
  { phrase: '"Pause" / "Stop"', action: 'Pause audio' },
  { phrase: '"Next chapter"', action: 'Go to next chapter' },
  { phrase: '"Previous chapter"', action: 'Go to previous chapter' },
  { phrase: '"Go to chapter [number]"', action: 'Jump to chapter' },
  { phrase: '"Faster" / "Speed up"', action: '+0.1x speed' },
  { phrase: '"Slower"', action: '-0.1x speed' },
  { phrase: '"Volume up"', action: 'Increase volume' },
  { phrase: '"Volume down"', action: 'Decrease volume' },
  { phrase: '"Bookmark this"', action: 'Create bookmark' },
  { phrase: '"Open library"', action: 'Navigate to library' },
  { phrase: '"Search for [text]"', action: 'Open search with query' },
  { phrase: '"Repeat that"', action: 'Rewind 10 seconds' },
  { phrase: '"Skip forward"', action: 'Forward 15 seconds' },
  { phrase: '"Skip back"', action: 'Back 10 seconds' },
];
