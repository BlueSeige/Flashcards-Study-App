import { useState, useEffect } from 'react';
import { DeckManager } from './components/DeckManager';
import { StudySession } from './components/StudySession';
import { ProgressDashboard } from './components/ProgressDashboard';
import { Button } from './components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { Brain } from 'lucide-react';
import { Deck, Card, StudyStats } from './types';

export default function App() {
  const [decks, setDecks] = useState<Deck[]>([]);
  const [activeStudyDeck, setActiveStudyDeck] = useState<Deck | null>(null);
  const [studyStats, setStudyStats] = useState<StudyStats>({
    totalCards: 0,
    cardsStudiedToday: 0,
    totalReviews: 0,
    streak: 0,
    lastStudyDate: null,
  });

  // Load data from localStorage
  useEffect(() => {
    const savedDecks = localStorage.getItem('flashcard-decks');
    const savedStats = localStorage.getItem('flashcard-stats');
    
    if (savedDecks) {
      setDecks(JSON.parse(savedDecks));
    }
    
    if (savedStats) {
      setStudyStats(JSON.parse(savedStats));
    }
  }, []);

  // Save decks to localStorage
  useEffect(() => {
    if (decks.length > 0) {
      localStorage.setItem('flashcard-decks', JSON.stringify(decks));
    }
  }, [decks]);

  // Save stats to localStorage
  useEffect(() => {
    localStorage.setItem('flashcard-stats', JSON.stringify(studyStats));
  }, [studyStats]);

  const handleStartStudy = (deck: Deck) => {
    setActiveStudyDeck(deck);
  };

  const handleEndStudy = (updatedCards: Card[], reviewCount: number) => {
    if (!activeStudyDeck) return;

    // Update deck with new card data
    const updatedDecks = decks.map(d => 
      d.id === activeStudyDeck.id 
        ? { ...d, cards: updatedCards }
        : d
    );
    setDecks(updatedDecks);

    // Update study stats
    const today = new Date().toDateString();
    const isToday = studyStats.lastStudyDate === today;
    
    setStudyStats({
      totalCards: updatedDecks.reduce((sum, d) => sum + d.cards.length, 0),
      cardsStudiedToday: isToday ? studyStats.cardsStudiedToday + reviewCount : reviewCount,
      totalReviews: studyStats.totalReviews + reviewCount,
      streak: isToday ? studyStats.streak : studyStats.streak + 1,
      lastStudyDate: today,
    });

    setActiveStudyDeck(null);
  };

  if (activeStudyDeck) {
    return (
      <StudySession
        deck={activeStudyDeck}
        onEndStudy={handleEndStudy}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="flex items-center gap-3 mb-8">
          <div className="p-3 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl shadow-lg">
            <Brain className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-gray-900">Flashcard Master</h1>
            <p className="text-gray-600">Learn smarter with spaced repetition</p>
          </div>
        </div>

        <Tabs defaultValue="decks" className="space-y-6">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="decks">My Decks</TabsTrigger>
            <TabsTrigger value="progress">Progress</TabsTrigger>
          </TabsList>

          <TabsContent value="decks">
            <DeckManager
              decks={decks}
              setDecks={setDecks}
              onStartStudy={handleStartStudy}
            />
          </TabsContent>

          <TabsContent value="progress">
            <ProgressDashboard
              stats={studyStats}
              decks={decks}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
