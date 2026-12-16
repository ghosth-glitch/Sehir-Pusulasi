import type { IconName } from '@/core/ui';

export type ModuleId = 'solunum' | 'beslenme' | 'ilac' | 'cihaz' | 'genel' | 'psikososyal';

export interface GuideStep {
  title?: string;
  text: string;
  warning?: string;
}

export interface Guide {
  id: string;
  module: ModuleId;
  title: string;
  summary: string;
  icon: IconName;
  /** Hangi profil özelliğinde öne çıkarılacağı */
  relevantFor?: ('trakeostomi' | 'homevent' | 'bipap' | 'cpap' | 'oksijen' | 'ng' | 'peg' | 'nobet')[];
  prepare?: string[];
  steps: GuideStep[];
  redFlags?: string[];
  /** Eğitim videosu (uzak URL veya yerel varlık) */
  videoUrl?: string;
  /** Beceri kontrol listesi — "önce izle, sonra uygula" */
  skillChecklist?: string[];
  quizId?: string;
}

export interface EmergencyStep {
  text: string;
  critical?: boolean;
  /** Bu adım için geri sayım/sayaç (saniye) */
  timerSeconds?: number;
}

export interface EmergencyProtocol {
  id: string;
  title: string;
  icon: IconName;
  /** Bu durumda 112 hemen aranmalı mı */
  call112: 'hemen' | 'duzelmezse' | 'gerekirse';
  recognize: string[];
  steps: EmergencyStep[];
  after: string[];
  relevantFor?: Guide['relevantFor'];
}

export interface QuizQuestion {
  q: string;
  options: string[];
  answer: number;
  explain: string;
}

export interface Quiz {
  id: string;
  title: string;
  questions: QuizQuestion[];
}

export interface FaqItem {
  q: string;
  a: string;
  tags?: string[];
}
