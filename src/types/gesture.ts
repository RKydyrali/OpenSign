export interface HandLandmark {
  x: number;
  y: number;
  z: number;
}

export type NormalizedLandmarks = HandLandmark[];

export const LANDMARK_COUNT = 21 as const;
export const FEATURES_PER_FRAME = LANDMARK_COUNT * 3;

export type LetterLabel =
  | "A"
  | "B"
  | "C"
  | "D"
  | "E"
  | "F"
  | "G"
  | "H"
  | "I"
  | "J"
  | "K"
  | "L"
  | "M"
  | "N"
  | "O"
  | "P"
  | "Q"
  | "R"
  | "S"
  | "T"
  | "U"
  | "V"
  | "W"
  | "X"
  | "Y"
  | "Z";

export type WordLabel =
  | "hello"
  | "thanks"
  | "yes"
  | "no"
  | "please"
  | "sorry"
  | "help"
  | "water"
  | "food"
  | "bathroom"
  | "good"
  | "bad"
  | "more"
  | "stop"
  | "wait"
  | "name"
  | "understand"
  | "learn"
  | "friend"
  | "love";

export type CustomLabel = string;

export type GestureLabel = LetterLabel | WordLabel | CustomLabel;

export type PredictionSource = "rule" | "lstm" | "custom";

export interface PredictionResult {
  label: GestureLabel;
  confidence: number;
  source: PredictionSource;
}

export interface GestureSample {
  id: string;
  label: CustomLabel;
  frames: number[][];
  createdAt: number;
}

export interface GesturePack {
  version: number;
  label: CustomLabel;
  samples: GestureSample[];
  metadata?: Record<string, string | number | boolean>;
}

export interface ConversationEntry {
  id: string;
  text: string;
  timestamp: number;
  source: "recognition" | "quick-reply" | "tts";
}

export type ThemeMode = "light" | "dark" | "system";
export type LanguageCode = "en" | "ru" | "kz";

export interface AppSettings {
  language: LanguageCode;
  cameraDeviceId: string | null;
  ttsRate: number;
  recognitionSensitivity: number;
  showSkeleton: boolean;
  theme: ThemeMode;
  highContrast: boolean;
  reducedMotion: boolean;
}

export const DEFAULT_SETTINGS: AppSettings = {
  language: "en",
  cameraDeviceId: null,
  ttsRate: 1,
  recognitionSensitivity: 0.65,
  showSkeleton: true,
  theme: "system",
  highContrast: false,
  reducedMotion: false,
};

export const SEQUENCE_LENGTH = 30 as const;
