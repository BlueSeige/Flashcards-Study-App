import { Card, Rating } from '../types';

/**
 * Simplified SM-2 spaced repetition algorithm
 * Based on SuperMemo 2 algorithm
 */
export function calculateNextReview(card: Card, rating: Rating): Card {
  const now = new Date();
  let interval = card.interval;
  let easeFactor = card.easeFactor;
  let repetitions = card.repetitions;

  switch (rating) {
    case 'again':
      // Failed - reset progress
      interval = 0;
      repetitions = 0;
      easeFactor = Math.max(1.3, easeFactor - 0.2);
      break;

    case 'hard':
      // Difficult - slight increase
      interval = repetitions === 0 ? 1 : Math.max(1, interval * 1.2);
      repetitions += 1;
      easeFactor = Math.max(1.3, easeFactor - 0.15);
      break;

    case 'good':
      // Good recall - normal progression
      if (repetitions === 0) {
        interval = 1;
      } else if (repetitions === 1) {
        interval = 3;
      } else {
        interval = Math.round(interval * easeFactor);
      }
      repetitions += 1;
      break;

    case 'easy':
      // Easy recall - accelerated progression
      if (repetitions === 0) {
        interval = 3;
      } else if (repetitions === 1) {
        interval = 7;
      } else {
        interval = Math.round(interval * easeFactor * 1.3);
      }
      repetitions += 1;
      easeFactor = Math.min(2.5, easeFactor + 0.15);
      break;
  }

  // Calculate next review date
  const nextReviewDate = new Date(now);
  
  // For "again" cards, review in 10 minutes
  if (rating === 'again') {
    nextReviewDate.setMinutes(nextReviewDate.getMinutes() + 10);
  } else {
    nextReviewDate.setDate(nextReviewDate.getDate() + interval);
  }

  return {
    ...card,
    interval,
    easeFactor,
    repetitions,
    nextReviewDate,
    lastReviewed: now,
  };
}
