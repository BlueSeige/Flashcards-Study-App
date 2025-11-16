import { useState, useEffect } from 'react';
import { Deck, Card, Rating } from '../types';
import { Button } from './ui/button';
import { Card as CardUI } from './ui/card';
import { Progress } from './ui/progress';
import { Badge } from './ui/badge';
import { X, RotateCcw } from 'lucide-react';
import { calculateNextReview } from '../utils/spacedRepetition';

interface StudySessionProps {
  deck: Deck;
  onEndStudy: (updatedCards: Card[], reviewCount: number) => void;
}

export function StudySession({ deck, onEndStudy }: StudySessionProps) {
  const [cards, setCards] = useState<Card[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [reviewCount, setReviewCount] = useState(0);
  const [sessionStats, setSessionStats] = useState({
    again: 0,
    hard: 0,
    good: 0,
    easy: 0,
  });

  useEffect(() => {
    // Get cards due for review
    const now = new Date();
    const dueCards = deck.cards
      .filter(card => new Date(card.nextReviewDate) <= now)
      .sort((a, b) => new Date(a.nextReviewDate).getTime() - new Date(b.nextReviewDate).getTime());
    
    setCards(dueCards);
  }, [deck]);

  const handleRating = (rating: Rating) => {
    if (currentIndex >= cards.length) return;

    const currentCard = cards[currentIndex];
    const updatedCard = calculateNextReview(currentCard, rating);

    const updatedCards = cards.map((card, i) => 
      i === currentIndex ? updatedCard : card
    );

    setCards(updatedCards);
    setReviewCount(prev => prev + 1);
    setSessionStats(prev => ({
      ...prev,
      [rating]: prev[rating] + 1,
    }));

    // Move to next card
    if (currentIndex < cards.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setIsFlipped(false);
    } else {
      // Session complete
      const allCards = deck.cards.map(card => {
        const updated = updatedCards.find(c => c.id === card.id);
        return updated || card;
      });
      onEndStudy(allCards, reviewCount + 1);
    }
  };

  const handleEndEarly = () => {
    const allCards = deck.cards.map(card => {
      const updated = cards.find(c => c.id === card.id);
      return updated || card;
    });
    onEndStudy(allCards, reviewCount);
  };

  if (cards.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4">
        <CardUI className="max-w-md w-full p-8 text-center">
          <h2 className="text-gray-900 mb-4">No Cards Due</h2>
          <p className="text-gray-600 mb-6">All cards in this deck have been reviewed. Come back later!</p>
          <Button onClick={() => onEndStudy(deck.cards, 0)}>
            Back to Decks
          </Button>
        </CardUI>
      </div>
    );
  }

  const currentCard = cards[currentIndex];
  const progress = ((currentIndex) / cards.length) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4">
      <div className="max-w-4xl mx-auto py-8 space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-gray-900">{deck.name}</h2>
            <p className="text-gray-600">
              Card {currentIndex + 1} of {cards.length}
            </p>
          </div>
          <Button variant="ghost" onClick={handleEndEarly}>
            <X className="w-4 h-4 mr-2" />
            End Session
          </Button>
        </div>

        {/* Progress */}
        <div className="space-y-2">
          <Progress value={progress} />
          <div className="flex gap-2 text-sm">
            <Badge variant="secondary">Again: {sessionStats.again}</Badge>
            <Badge variant="secondary">Hard: {sessionStats.hard}</Badge>
            <Badge variant="secondary">Good: {sessionStats.good}</Badge>
            <Badge variant="secondary">Easy: {sessionStats.easy}</Badge>
          </div>
        </div>

        {/* Flashcard */}
        <div className="perspective-1000">
          <div
            className={`relative w-full h-96 transition-transform duration-500 transform-style-3d cursor-pointer ${
              isFlipped ? 'rotate-y-180' : ''
            }`}
            onClick={() => setIsFlipped(!isFlipped)}
          >
            {/* Front */}
            <CardUI
              className={`absolute inset-0 backface-hidden p-8 flex flex-col items-center justify-center text-center ${
                isFlipped ? 'invisible' : 'visible'
              }`}
            >
              <p className="text-sm text-gray-500 mb-4">Question</p>
              <p className="text-gray-900 text-xl">{currentCard.front}</p>
              <Button variant="ghost" className="mt-8 gap-2">
                <RotateCcw className="w-4 h-4" />
                Click to reveal answer
              </Button>
            </CardUI>

            {/* Back */}
            <CardUI
              className={`absolute inset-0 backface-hidden rotate-y-180 p-8 flex flex-col items-center justify-center text-center bg-gradient-to-br from-blue-500 to-indigo-600 text-white ${
                isFlipped ? 'visible' : 'invisible'
              }`}
            >
              <p className="text-sm text-white/80 mb-4">Answer</p>
              <p className="text-xl">{currentCard.back}</p>
            </CardUI>
          </div>
        </div>

        {/* Rating Buttons */}
        {isFlipped && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Button
              variant="outline"
              className="h-20 flex flex-col gap-1"
              onClick={() => handleRating('again')}
            >
              <span>Again</span>
              <span className="text-xs text-gray-500">{'<10m'}</span>
            </Button>
            <Button
              variant="outline"
              className="h-20 flex flex-col gap-1"
              onClick={() => handleRating('hard')}
            >
              <span>Hard</span>
              <span className="text-xs text-gray-500">~1d</span>
            </Button>
            <Button
              variant="outline"
              className="h-20 flex flex-col gap-1"
              onClick={() => handleRating('good')}
            >
              <span>Good</span>
              <span className="text-xs text-gray-500">~3d</span>
            </Button>
            <Button
              className="h-20 flex flex-col gap-1"
              onClick={() => handleRating('easy')}
            >
              <span>Easy</span>
              <span className="text-xs text-gray-500">~1w</span>
            </Button>
          </div>
        )}

        {!isFlipped && (
          <p className="text-center text-gray-500 text-sm">
            Click the card to flip and see the answer
          </p>
        )}
      </div>
    </div>
  );
}