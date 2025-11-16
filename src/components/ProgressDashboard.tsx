import { Deck, StudyStats } from '../types';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { TrendingUp, Calendar, Target, Flame, BookOpen, Clock } from 'lucide-react';

interface ProgressDashboardProps {
  stats: StudyStats;
  decks: Deck[];
}

export function ProgressDashboard({ stats, decks }: ProgressDashboardProps) {
  const getTotalDueCards = () => {
    const now = new Date();
    return decks.reduce((total, deck) => {
      return total + deck.cards.filter(card => new Date(card.nextReviewDate) <= now).length;
    }, 0);
  };

  const getMasteredCards = () => {
    return decks.reduce((total, deck) => {
      return total + deck.cards.filter(card => card.repetitions >= 5).length;
    }, 0);
  };

  const getCardsByDeck = () => {
    return decks.map(deck => ({
      name: deck.name,
      total: deck.cards.length,
      due: deck.cards.filter(card => new Date(card.nextReviewDate) <= new Date()).length,
      mastered: deck.cards.filter(card => card.repetitions >= 5).length,
      color: deck.color,
    }));
  };

  const statCards = [
    {
      label: 'Total Cards',
      value: stats.totalCards,
      icon: BookOpen,
      color: 'from-blue-500 to-indigo-600',
    },
    {
      label: 'Cards Due Today',
      value: getTotalDueCards(),
      icon: Clock,
      color: 'from-orange-500 to-red-600',
    },
    {
      label: 'Studied Today',
      value: stats.cardsStudiedToday,
      icon: Target,
      color: 'from-green-500 to-emerald-600',
    },
    {
      label: 'Study Streak',
      value: `${stats.streak} days`,
      icon: Flame,
      color: 'from-purple-500 to-pink-600',
    },
    {
      label: 'Total Reviews',
      value: stats.totalReviews,
      icon: TrendingUp,
      color: 'from-cyan-500 to-blue-600',
    },
    {
      label: 'Mastered Cards',
      value: getMasteredCards(),
      icon: Calendar,
      color: 'from-fuchsia-500 to-purple-600',
    },
  ];

  const deckStats = getCardsByDeck();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-gray-900">Your Progress</h2>
        <p className="text-gray-600">Track your learning journey</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card key={index} className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">{stat.label}</p>
                  <p className="text-gray-900">{stat.value}</p>
                </div>
                <div className={`p-3 rounded-xl bg-gradient-to-br ${stat.color}`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Deck Breakdown */}
      {deckStats.length > 0 && (
        <Card className="p-6">
          <h3 className="text-gray-900 mb-4">Deck Breakdown</h3>
          <div className="space-y-4">
            {deckStats.map((deck, index) => (
              <div key={index} className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-gray-900">{deck.name}</span>
                  <div className="flex gap-2">
                    <Badge variant="secondary">{deck.total} total</Badge>
                    {deck.due > 0 && (
                      <Badge variant="default">{deck.due} due</Badge>
                    )}
                    {deck.mastered > 0 && (
                      <Badge className="bg-green-500">{deck.mastered} mastered</Badge>
                    )}
                  </div>
                </div>
                <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full bg-gradient-to-r ${deck.color} transition-all`}
                    style={{ width: `${(deck.mastered / deck.total) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Tips */}
      <Card className="p-6 bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200">
        <h3 className="text-gray-900 mb-2">Study Tips</h3>
        <ul className="space-y-2 text-sm text-gray-700">
          <li>• Study cards consistently every day to maintain your streak</li>
          <li>• Be honest with your ratings - this helps the algorithm optimize your learning</li>
          <li>• Cards rated "Again" will appear sooner, while "Easy" cards appear much later</li>
          <li>• Mastered cards (5+ successful reviews) require less frequent review</li>
        </ul>
      </Card>
    </div>
  );
}
