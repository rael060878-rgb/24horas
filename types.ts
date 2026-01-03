
export enum AppView {
  LOGIN = 'login',
  WELCOME = 'welcome',
  DASHBOARD = 'dashboard',
  CHAT = 'chat',
  CRISIS = 'crisis',
  PROFILE = 'profile'
}

export enum EmotionCategory {
  ANSIEDADE = 'ANSIEDADE',
  TOC = 'TOC',
  PANICO = 'SÍNDROME DO PÂNICO',
  INTRUSIVOS = 'PENSAMENTOS INTRUSIVOS',
  SONO = 'DORMIR MELHOR',
  DESAFIOS = 'DESAFIOS DIÁRIOS',
  OUTROS = 'DESABAFO'
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface UserStats {
  id?: string;
  name: string;
  points: number;
  exercisesCompleted: number;
  streak: number;
  lastCheckIn: string | null;
}
