import React, { useState, useEffect } from 'react';
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  onSnapshot, 
  addDoc, 
  deleteDoc,
  doc,
  serverTimestamp
} from 'firebase/firestore';
import { db } from '@/src/lib/firebase';
import { FlashcardSet, Flashcard } from '@/src/types';
import { 
  Plus, 
  BookMarked, 
  ChevronRight, 
  Trash2, 
  RotateCw, 
  ChevronLeft,
  Search,
  Sparkles,
  Loader2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/src/lib/utils';

interface FlashcardsProps {
  user: any;
}

export function Flashcards({ user }: FlashcardsProps) {
  const [sets, setSets] = useState<FlashcardSet[]>([]);
  const [selectedSetId, setSelectedSetId] = useState<string | null>(null);
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [showAddSet, setShowAddSet] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newSubject, setNewSubject] = useState('');
  const [isStudying, setIsStudying] = useState(false);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isAiGenerating, setIsAiGenerating] = useState(false);
  const [isFlipped, setIsFlipped] = useState(false);

  const generateWithAi = async () => {
    if (!selectedSetId) return;
    const notesContent = prompt("Paste notes content to generate flashcards from:");
    if (!notesContent) return;

    setIsAiGenerating(true);
    try {
      const res = await fetch('/api/ai/generate-flashcards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: notesContent })
      });
      const data = await res.json();
      if (data.cards) {
        for (const card of data.cards) {
          await addCard(card.front, card.back);
        }
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsAiGenerating(false);
    }
  };

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'flashcardSets'), where('ownerId', '==', user.uid), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(q, (snap) => setSets(snap.docs.map(d => ({ id: d.id, ...d.data() } as FlashcardSet))));
    return () => unsub();
  }, [user]);

  useEffect(() => {
    if (!selectedSetId) {
      setCards([]);
      return;
    }
    const q = query(collection(db, `flashcardSets/${selectedSetId}/cards`), orderBy('createdAt', 'asc'));
    const unsub = onSnapshot(q, (snap) => setCards(snap.docs.map(d => ({ id: d.id, ...d.data() } as Flashcard))));
    return () => unsub();
  }, [selectedSetId]);

  const addSet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle) return;
    try {
      await addDoc(collection(db, 'flashcardSets'), {
        title: newTitle,
        subject: newSubject,
        ownerId: user.uid,
        createdAt: serverTimestamp()
      });
      setNewTitle('');
      setNewSubject('');
      setShowAddSet(false);
    } catch (e) { console.error(e); }
  };

  const addCard = async (front: string, back: string) => {
    if (!selectedSetId || !front || !back) return;
    try {
      await addDoc(collection(db, `flashcardSets/${selectedSetId}/cards`), {
        front,
        back,
        setId: selectedSetId,
        ownerId: user.uid,
        createdAt: serverTimestamp()
      });
    } catch (e) { console.error(e); }
  };

  const deleteSet = async (id: string) => {
    if (confirm('Delete this set?')) {
      await deleteDoc(doc(db, 'flashcardSets', id));
      if (selectedSetId === id) setSelectedSetId(null);
    }
  };

  const startStudying = () => {
    if (cards.length === 0) return;
    setIsStudying(true);
    setCurrentCardIndex(0);
    setIsFlipped(false);
  };

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between">
        <h1 className="text-3xl font-serif text-natural-text">Flashcards & Revision</h1>
        {!isStudying && !selectedSetId && (
          <button 
            onClick={() => setShowAddSet(true)}
            className="flex items-center gap-2 px-6 py-3 bg-natural-olive text-white rounded-full font-bold hover:shadow-lg transition-all shadow-md shadow-natural-olive/10"
          >
            <Plus className="w-5 h-5" />
            <span className="text-sm">Create Deck</span>
          </button>
        )}
        {(selectedSetId || isStudying) && (
          <button 
            onClick={() => { setSelectedSetId(null); setIsStudying(false); }}
            className="flex items-center gap-2 px-4 py-2 text-natural-muted font-bold hover:text-natural-olive uppercase tracking-widest text-xs transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            Library
          </button>
        )}
      </header>

      {isStudying ? (
        <div className="flex flex-col items-center gap-10 py-12">
          <div className="w-full max-w-md h-96 perspective-1000">
            <motion.div
              className="relative w-full h-full cursor-pointer preserve-3d transition-transform duration-700"
              animate={{ rotateY: isFlipped ? 180 : 0 }}
              onClick={() => setIsFlipped(!isFlipped)}
            >
              {/* Front */}
              <div className="absolute w-full h-full backface-hidden bg-white border border-natural-border-soft rounded-[40px] p-10 flex flex-col items-center justify-center text-center shadow-xl shadow-natural-bg">
                <span className="absolute top-6 px-4 py-1 bg-natural-sidebar rounded-full text-[10px] font-bold text-natural-peach uppercase tracking-[0.2em]">Concept</span>
                <p className="text-2xl font-serif italic text-natural-text leading-relaxed">
                  {cards[currentCardIndex]?.front}
                </p>
                <div className="absolute bottom-6 flex items-center gap-2 text-[10px] text-natural-muted font-bold uppercase tracking-widest opacity-60">
                  <RotateCw className="w-3 h-3" /> Reveal definition
                </div>
              </div>
              {/* Back */}
              <div 
                className="absolute w-full h-full backface-hidden bg-natural-olive border border-natural-olive rounded-[40px] p-10 flex flex-col items-center justify-center text-center shadow-xl text-white transform rotate-y-180"
              >
                <span className="absolute top-6 px-4 py-1 bg-white/10 rounded-full text-[10px] font-bold text-white/60 uppercase tracking-[0.2em]">Definition</span>
                <p className="text-xl font-medium font-sans leading-relaxed">
                  {cards[currentCardIndex]?.back}
                </p>
              </div>
            </motion.div>
          </div>

          <div className="flex items-center gap-10">
            <button 
              disabled={currentCardIndex === 0}
              onClick={() => { setCurrentCardIndex(c => Math.max(0, c - 1)); setIsFlipped(false); }}
              className="p-4 bg-white border border-natural-border rounded-full text-natural-olive hover:shadow-lg disabled:opacity-30 transition-all"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <div className="text-sm font-bold text-natural-muted uppercase tracking-[0.2em]">
              Progress: <span className="text-natural-olive">{currentCardIndex + 1}</span> / {cards.length}
            </div>
            <button 
              disabled={currentCardIndex === cards.length - 1}
              onClick={() => { setCurrentCardIndex(c => Math.min(cards.length - 1, c + 1)); setIsFlipped(false); }}
              className="p-4 bg-white border border-natural-border rounded-full text-natural-olive hover:shadow-lg disabled:opacity-30 transition-all"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>

          {currentCardIndex === cards.length - 1 && (
            <button 
              onClick={() => setIsStudying(false)}
              className="px-10 py-4 bg-natural-peach text-white rounded-full font-bold shadow-lg shadow-natural-peach/10 hover:shadow-xl transition-all"
            >
              Conclude Revision
            </button>
          )}
        </div>
      ) : selectedSetId ? (
        <div className="space-y-8">
          <div className="bg-white p-10 rounded-[32px] border border-natural-border flex items-center justify-between shadow-sm">
            <div>
              <h2 className="text-2xl font-serif text-natural-text italic">{sets.find(s => s.id === selectedSetId)?.title}</h2>
              <p className="text-natural-muted text-xs font-bold uppercase tracking-[0.2em] mt-2">{cards.length} active fragments</p>
            </div>
            <div className="flex gap-4">
              <button 
                onClick={generateWithAi}
                disabled={isAiGenerating}
                className="flex items-center gap-2 px-6 py-3 bg-natural-sidebar text-natural-olive border border-natural-border rounded-full font-bold hover:bg-white transition-all disabled:opacity-50"
              >
                {isAiGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                AI Synthesis
              </button>
              <button 
                disabled={cards.length === 0}
                onClick={startStudying}
                className="px-8 py-3 bg-natural-olive text-white rounded-full font-bold shadow-lg shadow-natural-olive/20 hover:shadow-xl disabled:opacity-50 transition-all"
              >
                Deep Study
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {cards.map((card) => (
              <div key={card.id} className="bg-natural-sidebar/30 p-6 rounded-[24px] border border-natural-border flex flex-col gap-3 group">
                <div className="flex justify-between items-start">
                  <span className="text-[10px] font-bold text-natural-peach uppercase tracking-[0.2em]">Fragment</span>
                  <button className="text-natural-muted hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"><Trash2 className="w-4 h-4" /></button>
                </div>
                <p className="text-sm font-semibold text-natural-text font-serif italic">{card.front}</p>
                <div className="w-full h-px bg-natural-border/50 my-1" />
                <span className="text-[10px] font-bold text-natural-muted uppercase tracking-[0.2em]">Insight</span>
                <p className="text-sm text-natural-muted font-medium">{card.back}</p>
              </div>
            ))}

            <div className="bg-white border-2 border-dashed border-natural-border rounded-[24px] p-6 flex flex-col gap-4">
              <input 
                type="text" 
                placeholder="Front (Thematic Fragment)"
                className="bg-natural-sidebar border border-natural-border-soft rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-natural-olive/10"
                id="new-front"
              />
              <input 
                type="text" 
                placeholder="Back (Critical Insight)"
                className="bg-natural-sidebar border border-natural-border-soft rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-natural-olive/10"
                id="new-back"
              />
              <button 
                onClick={() => {
                  const front = (document.getElementById('new-front') as HTMLInputElement).value;
                  const back = (document.getElementById('new-back') as HTMLInputElement).value;
                  addCard(front, back);
                  (document.getElementById('new-front') as HTMLInputElement).value = '';
                  (document.getElementById('new-back') as HTMLInputElement).value = '';
                }}
                className="w-full py-3 bg-natural-olive/10 text-natural-olive rounded-full text-xs font-bold hover:bg-natural-olive hover:text-white transition-all uppercase tracking-widest"
              >
                Assemble Fragment
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {showAddSet && (
            <motion.form 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              onSubmit={addSet}
              className="bg-white p-8 rounded-[32px] border border-natural-olive shadow-xl space-y-6"
            >
              <h3 className="font-serif text-xl text-natural-text">New Study Deck</h3>
              <div className="space-y-4">
                <input 
                  type="text" 
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Deck Identification (e.g. History 101)"
                  className="w-full bg-natural-sidebar border border-natural-border rounded-2xl px-5 py-3 text-sm outline-none focus:ring-2 focus:ring-natural-olive/10"
                  autoFocus
                />
                <input 
                  type="text" 
                  value={newSubject}
                  onChange={(e) => setNewSubject(e.target.value)}
                  placeholder="Primary Domain (Subjet)"
                  className="w-full bg-natural-sidebar border border-natural-border rounded-2xl px-5 py-3 text-sm outline-none focus:ring-2 focus:ring-natural-olive/10"
                />
              </div>
              <div className="flex gap-3">
                <button 
                  type="submit"
                  className="flex-1 bg-natural-olive text-white py-3 rounded-full font-bold text-sm shadow-md"
                >
                  Initiate
                </button>
                <button 
                  type="button"
                  onClick={() => setShowAddSet(false)}
                  className="px-6 py-3 text-natural-muted font-bold text-xs uppercase tracking-widest"
                >
                  Discard
                </button>
              </div>
            </motion.form>
          )}

          {sets.map((set) => (
            <div 
              key={set.id}
              onClick={() => setSelectedSetId(set.id)}
              className="bg-white p-8 rounded-[32px] border border-natural-border-soft shadow-sm hover:border-natural-olive hover:shadow-lg transition-all cursor-pointer group relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-1 h-full bg-natural-peach opacity-30"></div>
              <div className="flex items-start justify-between mb-6">
                <div className="w-14 h-14 bg-natural-sidebar rounded-2xl flex items-center justify-center text-natural-olive group-hover:bg-natural-olive group-hover:text-white transition-all shadow-inner">
                  <BookMarked className="w-7 h-7" />
                </div>
                <button 
                  onClick={(e) => { e.stopPropagation(); deleteSet(set.id); }}
                  className="p-2 text-natural-muted hover:text-red-500 hover:bg-red-50 rounded-full transition-all"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
              <div>
                <h3 className="font-serif text-xl text-natural-text italic truncate mb-2">{set.title}</h3>
                <span className="text-[10px] font-bold text-natural-peach uppercase tracking-[0.2em]">{set.subject || 'Fragmentary'}</span>
              </div>
            </div>
          ))}

          {sets.length === 0 && !showAddSet && (
            <div className="col-span-full p-24 text-center bg-white rounded-[32px] border border-dashed border-natural-border shadow-inner">
              <div className="w-20 h-20 bg-natural-sidebar rounded-full flex items-center justify-center mx-auto mb-8">
                 <BookMarked className="w-10 h-10 text-natural-border" />
              </div>
              <p className="text-natural-muted italic">"Wisdom is gathered fragment by fragment."</p>
              <button 
                onClick={() => setShowAddSet(true)}
                className="mt-6 text-[10px] font-bold text-natural-olive uppercase tracking-[0.3em] hover:text-natural-peach transition-colors"
              >
                Begin Collection
              </button>
            </div>
          )}
        </div>
      )}

      <style>{`
        .perspective-1000 { perspective: 1000px; }
        .preserve-3d { transform-style: preserve-3d; }
        .backface-hidden { backface-visibility: hidden; }
        .rotate-y-180 { transform: rotateY(180deg); }
      `}</style>
    </div>
  );
}
