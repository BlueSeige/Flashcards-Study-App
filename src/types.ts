export interface Card {
  id: string;
  front: string;
  back: string;
  interval: number; // Days until next review
  easeFactor: number; // Difficulty multiplier
  repetitions: number; // Number of successful repetitions
  nextReviewDate: Date;
  lastReviewed: Date | null;
}

export interface Deck {
  id: string;
  name: string;
  description: string;
  cards: Card[];
  createdAt: Date;
  color: string;
}

export interface StudyStats {
  totalCards: number;
  cardsStudiedToday: number;
  totalReviews: number;
  streak: number;
  lastStudyDate: string | null;
}

export type Rating = 'again' | 'hard' | 'good' | 'easy';
