import React from 'react';
import { LANGUAGES, VOICES } from '../constants';
import { LanguageOption, VoiceOption } from '../types';
import { Globe, Mic } from 'lucide-react';

interface LanguageSelectorProps {
  selectedLanguage: LanguageOption;
  onLanguageChange: (lang: LanguageOption) => void;
  selectedVoice: VoiceOption;
  onVoiceChange: (voice: VoiceOption) => void;
  disabled?: boolean;
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  selectedLanguage,
  onLanguageChange,
  selectedVoice,
  onVoiceChange,
  disabled
}) => {
  return (
    <div className="flex flex-col gap-4 w-full max-w-md mx-auto bg-slate-800/80 backdrop-blur-sm p-4 rounded-xl border border-slate-700">
      
      {/* Language Select */}
      <div className="flex items-center gap-3">
        <Globe className="w-5 h-5 text-indigo-400" />
        <div className="flex-1">
          <label className="text-xs text-slate-400 font-semibold uppercase tracking-wider block mb-1">
            Output Language
          </label>
          <select
            value={selectedLanguage.code}
            onChange={(e) => {
              const lang = LANGUAGES.find(l => l.code === e.target.value);
              if (lang) onLanguageChange(lang);
            }}
            disabled={disabled}
            className="w-full bg-slate-900 border border-slate-700 text-white text-sm rounded-lg p-2.5 focus:ring-indigo-500 focus:border-indigo-500 block disabled:opacity-50"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Voice Select */}
      <div className="flex items-center gap-3">
        <Mic className="w-5 h-5 text-pink-400" />
        <div className="flex-1">
          <label className="text-xs text-slate-400 font-semibold uppercase tracking-wider block mb-1">
            Narrator Voice
          </label>
          <select
            value={selectedVoice.name}
            onChange={(e) => {
              const voice = VOICES.find(v => v.name === e.target.value);
              if (voice) onVoiceChange(voice);
            }}
            disabled={disabled}
            className="w-full bg-slate-900 border border-slate-700 text-white text-sm rounded-lg p-2.5 focus:ring-pink-500 focus:border-pink-500 block disabled:opacity-50"
          >
            {VOICES.map((voice) => (
              <option key={voice.name} value={voice.name}>
                {voice.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
};
