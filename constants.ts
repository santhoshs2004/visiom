import { LanguageOption, VoiceOption } from "./types";

export const LANGUAGES: LanguageOption[] = [
  { code: 'en', name: 'English', label: 'English' },
  { code: 'es', name: 'Español', label: 'Spanish' },
  { code: 'fr', name: 'Français', label: 'French' },
  { code: 'de', name: 'Deutsch', label: 'German' },
  { code: 'it', name: 'Italiano', label: 'Italian' },
  { code: 'pt', name: 'Português', label: 'Portuguese' },
  { code: 'hi', name: 'हिन्दी', label: 'Hindi' },
  { code: 'ta', name: 'தமிழ்', label: 'Tamil' },
  { code: 'ja', name: '日本語', label: 'Japanese' },
  { code: 'zh', name: '中文', label: 'Chinese (Mandarin)' },
  { code: 'ko', name: '한국어', label: 'Korean' },
];

export const VOICES: VoiceOption[] = [
  { name: 'Kore', label: 'Kore (Female)' },
  { name: 'Puck', label: 'Puck (Male)' },
  { name: 'Fenrir', label: 'Fenrir (Deep Male)' },
  { name: 'Zephyr', label: 'Zephyr (Soft Female)' },
];