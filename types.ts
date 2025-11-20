export enum AppState {
  IDLE = 'IDLE',
  CAMERA_ACTIVE = 'CAMERA_ACTIVE',
  CAPTURED = 'CAPTURED',
  ANALYZING = 'ANALYZING',
  SPEAKING = 'SPEAKING',
  ERROR = 'ERROR'
}

export interface LanguageOption {
  code: string;
  name: string;
  label: string; // Prompt friendly name
}

export interface VoiceOption {
  name: string;
  label: string;
}
