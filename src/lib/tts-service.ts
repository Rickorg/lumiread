// Text-to-Speech Service using Web Speech API

export interface TTSVoice {
  id: string;
  name: string;
  lang: string;
  localService: boolean;
  default: boolean;
}

export interface TTSOptions {
  rate?: number; // 0.1 to 10, default 1
  pitch?: number; // 0 to 2, default 1
  volume?: number; // 0 to 1, default 1
  voice?: SpeechSynthesisVoice;
}

export interface TTSCallbacks {
  onStart?: () => void;
  onEnd?: () => void;
  onPause?: () => void;
  onResume?: () => void;
  onBoundary?: (charIndex: number, charLength: number) => void;
  onError?: (error: string) => void;
  onSentenceChange?: (sentenceIndex: number) => void;
}

class TTSService {
  private synth: SpeechSynthesis | null = null;
  private utterance: SpeechSynthesisUtterance | null = null;
  private voices: SpeechSynthesisVoice[] = [];
  private isInitialized = false;
  private callbacks: TTSCallbacks = {};
  private currentOptions: TTSOptions = {};
  private sentences: string[] = [];
  private currentSentenceIndex = 0;
  private isPaused = false;
  private isSpeaking = false;

  constructor() {
    if (typeof window !== 'undefined') {
      this.synth = window.speechSynthesis;
      this.loadVoices();
    }
  }

  private loadVoices() {
    if (!this.synth) return;

    const loadVoiceList = () => {
      this.voices = this.synth!.getVoices();
      this.isInitialized = true;
    };

    // Load voices (may be async in some browsers)
    loadVoiceList();

    if (this.synth.onvoiceschanged !== undefined) {
      this.synth.onvoiceschanged = loadVoiceList;
    }
  }

  // Get available voices
  getVoices(): TTSVoice[] {
    return this.voices.map((voice, index) => ({
      id: `voice-${index}`,
      name: voice.name,
      lang: voice.lang,
      localService: voice.localService,
      default: voice.default,
    }));
  }

  // Get voices filtered by language
  getVoicesByLanguage(langCode: string): TTSVoice[] {
    return this.getVoices().filter(v =>
      v.lang.toLowerCase().startsWith(langCode.toLowerCase())
    );
  }

  // Get the native voice object by index
  private getNativeVoice(voiceId: string): SpeechSynthesisVoice | undefined {
    const index = parseInt(voiceId.replace('voice-', ''), 10);
    return this.voices[index];
  }

  // Split text into sentences
  private splitIntoSentences(text: string): string[] {
    // Split on sentence-ending punctuation followed by space or end
    const sentences = text
      .split(/(?<=[.!?])\s+/)
      .map(s => s.trim())
      .filter(s => s.length > 0);

    return sentences.length > 0 ? sentences : [text];
  }

  // Speak a single sentence
  private speakSentence(text: string): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.synth) {
        reject('Speech synthesis not available');
        return;
      }

      this.utterance = new SpeechSynthesisUtterance(text);

      // Apply options
      if (this.currentOptions.rate) {
        this.utterance.rate = this.currentOptions.rate;
      }
      if (this.currentOptions.pitch) {
        this.utterance.pitch = this.currentOptions.pitch;
      }
      if (this.currentOptions.volume !== undefined) {
        this.utterance.volume = this.currentOptions.volume;
      }
      if (this.currentOptions.voice) {
        this.utterance.voice = this.currentOptions.voice;
      }

      this.utterance.onend = () => {
        resolve();
      };

      this.utterance.onerror = (event) => {
        // 'interrupted' is normal when we cancel
        if (event.error !== 'interrupted') {
          this.callbacks.onError?.(event.error);
          reject(event.error);
        } else {
          resolve();
        }
      };

      this.utterance.onboundary = (event) => {
        this.callbacks.onBoundary?.(event.charIndex, event.charLength || 1);
      };

      this.synth.speak(this.utterance);
    });
  }

  // Speak text with sentence-by-sentence progression
  async speak(text: string, options: TTSOptions = {}, callbacks: TTSCallbacks = {}): Promise<void> {
    if (!this.synth) {
      callbacks.onError?.('Speech synthesis not available');
      return;
    }

    // Cancel any ongoing speech
    this.stop();

    this.currentOptions = options;
    this.callbacks = callbacks;
    this.sentences = this.splitIntoSentences(text);
    this.currentSentenceIndex = 0;
    this.isPaused = false;
    this.isSpeaking = true;

    this.callbacks.onStart?.();

    try {
      while (this.currentSentenceIndex < this.sentences.length && this.isSpeaking) {
        if (this.isPaused) {
          // Wait while paused
          await new Promise(resolve => setTimeout(resolve, 100));
          continue;
        }

        this.callbacks.onSentenceChange?.(this.currentSentenceIndex);
        await this.speakSentence(this.sentences[this.currentSentenceIndex]);

        if (this.isSpeaking && !this.isPaused) {
          this.currentSentenceIndex++;
        }
      }

      if (this.isSpeaking) {
        this.callbacks.onEnd?.();
      }
    } catch (error) {
      this.callbacks.onError?.(String(error));
    } finally {
      this.isSpeaking = false;
    }
  }

  // Speak from a specific sentence index
  async speakFromSentence(text: string, startIndex: number, options: TTSOptions = {}, callbacks: TTSCallbacks = {}): Promise<void> {
    if (!this.synth) {
      callbacks.onError?.('Speech synthesis not available');
      return;
    }

    this.stop();

    this.currentOptions = options;
    this.callbacks = callbacks;
    this.sentences = this.splitIntoSentences(text);
    this.currentSentenceIndex = Math.min(startIndex, this.sentences.length - 1);
    this.isPaused = false;
    this.isSpeaking = true;

    this.callbacks.onStart?.();

    try {
      while (this.currentSentenceIndex < this.sentences.length && this.isSpeaking) {
        if (this.isPaused) {
          await new Promise(resolve => setTimeout(resolve, 100));
          continue;
        }

        this.callbacks.onSentenceChange?.(this.currentSentenceIndex);
        await this.speakSentence(this.sentences[this.currentSentenceIndex]);

        if (this.isSpeaking && !this.isPaused) {
          this.currentSentenceIndex++;
        }
      }

      if (this.isSpeaking) {
        this.callbacks.onEnd?.();
      }
    } catch (error) {
      this.callbacks.onError?.(String(error));
    } finally {
      this.isSpeaking = false;
    }
  }

  // Pause speech
  pause(): void {
    if (!this.synth || !this.isSpeaking) return;

    this.isPaused = true;
    this.synth.pause();
    this.callbacks.onPause?.();
  }

  // Resume speech
  resume(): void {
    if (!this.synth || !this.isPaused) return;

    this.isPaused = false;
    this.synth.resume();
    this.callbacks.onResume?.();
  }

  // Stop speech
  stop(): void {
    if (!this.synth) return;

    this.isSpeaking = false;
    this.isPaused = false;
    this.synth.cancel();
  }

  // Check if speaking
  get speaking(): boolean {
    return this.isSpeaking;
  }

  // Check if paused
  get paused(): boolean {
    return this.isPaused;
  }

  // Get current sentence index
  get currentSentence(): number {
    return this.currentSentenceIndex;
  }

  // Get total sentences
  get totalSentences(): number {
    return this.sentences.length;
  }

  // Set voice by ID
  setVoice(voiceId: string): boolean {
    const voice = this.getNativeVoice(voiceId);
    if (voice) {
      this.currentOptions.voice = voice;
      return true;
    }
    return false;
  }

  // Set speaking rate (0.1 to 10)
  setRate(rate: number): void {
    this.currentOptions.rate = Math.max(0.1, Math.min(10, rate));
  }

  // Set pitch (0 to 2)
  setPitch(pitch: number): void {
    this.currentOptions.pitch = Math.max(0, Math.min(2, pitch));
  }

  // Set volume (0 to 1)
  setVolume(volume: number): void {
    this.currentOptions.volume = Math.max(0, Math.min(1, volume));
  }

  // Check if TTS is available
  isAvailable(): boolean {
    return this.synth !== null && this.isInitialized;
  }
}

// Singleton instance
export const ttsService = new TTSService();
