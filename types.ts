
export type ViewState = 'WELCOME' | 'MAP' | 'LESSON' | 'PROFILE' | 'TEXTBOOKS' | 'EXAM_PREP' | 'ALL_PROGRESS' | 'AI_GUIDANCE';

export interface User {
  username: string;
  grade: number;
  coins: number;
  streak: number;
  lastLoginDate: string; // ISO Date string
  xp: number;
  completedLevels: string[]; // IDs of completed levels
  hasStreakFreeze: boolean;
  selectedSubject: string;
  avatar: string; // New field for user avatar
  selectedTextbook?: string; // ID of selected textbook
}

export interface LevelNode {
  id: string;
  title: string;
  topic: string;
  description: string;
  position: 'left' | 'center' | 'right';
  icon: string;
  isPractice?: boolean; // New flag for practice nodes
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LessonContent {
  title: string;
  theory: string; // The reading material
  questions: QuizQuestion[];
}

export enum Subject {
  HISTORY = 'История',
  MATH = 'Математика',
  PHYSICS = 'Физика',
  BIOLOGY = 'Биология'
}

export interface CareerQuestion {
  id: number;
  question: string;
  options: string[];
}

export interface CareerResult {
  profession: string;
  description: string;
  skills: string[];
  roadmap: string[];
}
