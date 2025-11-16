import { useState } from 'react';
import { Deck, Card } from '../types';
import { Button } from './ui/button';
import { Card as CardUI } from './ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { Plus, BookOpen, Clock, Trash2, Edit } from 'lucide-react';
import { Badge } from './ui/badge';

interface DeckManagerProps {
  decks: Deck[];
  setDecks: (decks: Deck[]) => void;
  onStartStudy: (deck: Deck) => void;
}

const DECK_COLORS = [
  'from-blue-500 to-indigo-600',
  'from-purple-500 to-pink-600',
  'from-green-500 to-emerald-600',
  'from-orange-500 to-red-600',
  'from-cyan-500 to-blue-600',
  'from-fuchsia-500 to-purple-600',
];

export function DeckManager({ decks, setDecks, onStartStudy }: DeckManagerProps) {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingDeck, setEditingDeck] = useState<Deck | null>(null);
  const [deckName, setDeckName] = useState('');
  const [deckDescription, setDeckDescription] = useState('');
  const [cardFronts, setCardFronts] = useState<string[]>(['']);
  const [cardBacks, setCardBacks] = useState<string[]>(['']);

  const handleCreateDeck = () => {
    if (!deckName.trim()) return;

    const validCards = cardFronts
      .map((front, i) => ({ front: front.trim(), back: cardBacks[i]?.trim() || '' }))
      .filter(card => card.front && card.back);

    if (validCards.length === 0) return;

    const newDeck: Deck = {
      id: Date.now().toString(),
      name: deckName,
      description: deckDescription,
      cards: validCards.map(({ front, back }) => ({
        id: `${Date.now()}-${Math.random()}`,
        front,
        back,
        interval: 0,
        easeFactor: 2.5,
        repetitions: 0,
        nextReviewDate: new Date(),
        lastReviewed: null,
      })),
      createdAt: new Date(),
      color: DECK_COLORS[Math.floor(Math.random() * DECK_COLORS.length)],
    };

    setDecks([...decks, newDeck]);
    resetForm();
    setIsCreateOpen(false);
  };

  const handleEditDeck = () => {
    if (!editingDeck || !deckName.trim()) return;

    const validCards = cardFronts
      .map((front, i) => ({ front: front.trim(), back: cardBacks[i]?.trim() || '' }))
      .filter(card => card.front && card.back);

    const updatedDeck: Deck = {
      ...editingDeck,
      name: deckName,
      description: deckDescription,
      cards: validCards.map((card, index) => {
        const existingCard = editingDeck.cards[index];
        return existingCard?.front === card.front && existingCard?.back === card.back
          ? existingCard
          : {
              id: `${Date.now()}-${Math.random()}`,
              front: card.front,
              back: card.back,
              interval: 0,
              easeFactor: 2.5,
              repetitions: 0,
              nextReviewDate: new Date(),
              lastReviewed: null,
            };
      }),
    };

    setDecks(decks.map(d => d.id === editingDeck.id ? updatedDeck : d));
    resetForm();
    setEditingDeck(null);
  };

  const handleDeleteDeck = (deckId: string) => {
    if (confirm('Are you sure you want to delete this deck?')) {
      setDecks(decks.filter(d => d.id !== deckId));
    }
  };

  const openEditDialog = (deck: Deck) => {
    setEditingDeck(deck);
    setDeckName(deck.name);
    setDeckDescription(deck.description);
    setCardFronts(deck.cards.map(c => c.front));
    setCardBacks(deck.cards.map(c => c.back));
  };

  const resetForm = () => {
    setDeckName('');
    setDeckDescription('');
    setCardFronts(['']);
    setCardBacks(['']);
    setEditingDeck(null);
  };

  const addCardField = () => {
    setCardFronts([...cardFronts, '']);
    setCardBacks([...cardBacks, '']);
  };

  const removeCardField = (index: number) => {
    setCardFronts(cardFronts.filter((_, i) => i !== index));
    setCardBacks(cardBacks.filter((_, i) => i !== index));
  };

  const getDueCards = (deck: Deck) => {
    const now = new Date();
    return deck.cards.filter(card => new Date(card.nextReviewDate) <= now).length;
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-gray-900">Your Study Decks</h2>
          <p className="text-gray-600">Create and manage your flashcard collections</p>
        </div>
        <Dialog open={isCreateOpen} onOpenChange={(open) => { setIsCreateOpen(open); if (!open) resetForm(); }}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              Create Deck
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create New Deck</DialogTitle>
            </DialogHeader>
            <DeckForm
              deckName={deckName}
              setDeckName={setDeckName}
              deckDescription={deckDescription}
              setDeckDescription={setDeckDescription}
              cardFronts={cardFronts}
              setCardFronts={setCardFronts}
              cardBacks={cardBacks}
              setCardBacks={setCardBacks}
              addCardField={addCardField}
              removeCardField={removeCardField}
              onSubmit={handleCreateDeck}
              submitLabel="Create Deck"
            />
          </DialogContent>
        </Dialog>
      </div>

      {editingDeck && (
        <Dialog open={!!editingDeck} onOpenChange={(open) => { if (!open) resetForm(); }}>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Edit Deck</DialogTitle>
            </DialogHeader>
            <DeckForm
              deckName={deckName}
              setDeckName={setDeckName}
              deckDescription={deckDescription}
              setDeckDescription={setDeckDescription}
              cardFronts={cardFronts}
              setCardFronts={setCardFronts}
              cardBacks={cardBacks}
              setCardBacks={setCardBacks}
              addCardField={addCardField}
              removeCardField={removeCardField}
              onSubmit={handleEditDeck}
              submitLabel="Save Changes"
            />
          </DialogContent>
        </Dialog>
      )}

      {decks.length === 0 ? (
        <CardUI className="p-12 text-center border-2 border-dashed">
          <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-gray-900 mb-2">No decks yet</h3>
          <p className="text-gray-600 mb-4">Create your first flashcard deck to start learning</p>
          <Button onClick={() => setIsCreateOpen(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Create Your First Deck
          </Button>
        </CardUI>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {decks.map(deck => {
            const dueCards = getDueCards(deck);
            return (
              <CardUI key={deck.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                <div className={`h-32 bg-gradient-to-br ${deck.color} p-6 text-white`}>
                  <h3 className="mb-2">{deck.name}</h3>
                  <p className="text-white/90 text-sm line-clamp-2">{deck.description}</p>
                </div>
                <div className="p-6 space-y-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600 flex items-center gap-1">
                      <BookOpen className="w-4 h-4" />
                      {deck.cards.length} cards
                    </span>
                    {dueCards > 0 && (
                      <Badge variant="default" className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {dueCards} due
                      </Badge>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      className="flex-1"
                      onClick={() => onStartStudy(deck)}
                      disabled={dueCards === 0}
                    >
                      {dueCards > 0 ? 'Study Now' : 'No Cards Due'}
                    </Button>
                    <Button variant="outline" size="icon" onClick={() => openEditDialog(deck)}>
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button variant="outline" size="icon" onClick={() => handleDeleteDeck(deck.id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardUI>
            );
          })}
        </div>
      )}
    </div>
  );
}

interface DeckFormProps {
  deckName: string;
  setDeckName: (name: string) => void;
  deckDescription: string;
  setDeckDescription: (desc: string) => void;
  cardFronts: string[];
  setCardFronts: (fronts: string[]) => void;
  cardBacks: string[];
  setCardBacks: (backs: string[]) => void;
  addCardField: () => void;
  removeCardField: (index: number) => void;
  onSubmit: () => void;
  submitLabel: string;
}

function DeckForm({
  deckName,
  setDeckName,
  deckDescription,
  setDeckDescription,
  cardFronts,
  setCardFronts,
  cardBacks,
  setCardBacks,
  addCardField,
  removeCardField,
  onSubmit,
  submitLabel,
}: DeckFormProps) {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="deck-name">Deck Name</Label>
        <Input
          id="deck-name"
          value={deckName}
          onChange={(e) => setDeckName(e.target.value)}
          placeholder="e.g., Spanish Vocabulary"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="deck-description">Description</Label>
        <Textarea
          id="deck-description"
          value={deckDescription}
          onChange={(e) => setDeckDescription(e.target.value)}
          placeholder="Brief description of this deck"
          rows={2}
        />
      </div>

      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <Label>Flashcards</Label>
          <Button type="button" variant="outline" size="sm" onClick={addCardField}>
            <Plus className="w-4 h-4 mr-2" />
            Add Card
          </Button>
        </div>

        {cardFronts.map((front, index) => (
          <div key={index} className="p-4 border rounded-lg space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm">Card {index + 1}</span>
              {cardFronts.length > 1 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => removeCardField(index)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              )}
            </div>
            <div className="space-y-2">
              <Label>Front</Label>
              <Input
                value={front}
                onChange={(e) => {
                  const newFronts = [...cardFronts];
                  newFronts[index] = e.target.value;
                  setCardFronts(newFronts);
                }}
                placeholder="Question or term"
              />
            </div>
            <div className="space-y-2">
              <Label>Back</Label>
              <Textarea
                value={cardBacks[index] || ''}
                onChange={(e) => {
                  const newBacks = [...cardBacks];
                  newBacks[index] = e.target.value;
                  setCardBacks(newBacks);
                }}
                placeholder="Answer or definition"
                rows={2}
              />
            </div>
          </div>
        ))}
      </div>

      <Button onClick={onSubmit} className="w-full">
        {submitLabel}
      </Button>
    </div>
  );
}
