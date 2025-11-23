
export enum Role {
  USER = 'user',
  MODEL = 'model',
}

export enum FocusMode {
  CASUAL = 'Casual',
  ACADEMIC = 'Academic',
  PROFESSIONAL = 'Professional',
  PRO_MAX = 'Pro Max',
  CREATIVE = 'Creative',
  CODER = 'Dev/Coder',
  AR_VR = 'Holographic (AR/VR)',
}

export interface GroundingSource {
  uri: string;
  title: string;
}

export interface Message {
  id: string;
  role: Role;
  text: string;
  timestamp: Date;
  images?: string[]; // Base64 strings
  videos?: string[]; // Base64 strings (User uploads)
  generatedImage?: string; // Base64 string (AI generated)
  generatedVideo?: string; // URI (AI generated)
  sources?: GroundingSource[];
  isThinking?: boolean;
  isMediaGenerating?: boolean;
}

export interface ChatSession {
  id: string;
  title: string;
  date: string; // ISO Date string
  preview: string;
  messageCount: number;
  messages: Message[];
}

export interface CallLog {
  id: string;
  date: string;
  durationSeconds: number;
  status: 'completed' | 'missed' | 'failed';
}

export interface UsageStats {
  date: string;
  imageCount: number;
  videoCount: number;
}

export interface CustomPersona {
  name: string;
  description: string;
  voiceName?: string; // For Live API
}

export interface UserProfile {
  id: string;
  name: string;
  username?: string;
  email?: string;
  phone?: string;
  avatar: string; // Base64 or URL
  bio: string;
  joinDate: string;
}

export interface MoodAnalysis {
  mood: string;
  emoji: string;
  action: string; // The suggested action
  toneInstruction: string; // How AI should adapt
  colorHex: string; // UI accent color
}

export interface StickyNote {
  id: string;
  text: string;
  color: string; // Tailwinc bg class or hex
  author: 'user' | 'ai';
  rotation: number;
  likes: number;
}
