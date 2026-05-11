import React, { useState, useEffect } from 'react';
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  onSnapshot, 
  addDoc, 
  updateDoc, 
  deleteDoc,
  doc,
  Timestamp,
  serverTimestamp
} from 'firebase/firestore';
import { db } from '@/src/lib/firebase';
import { Note } from '@/src/types';
import { 
  Plus, 
  Search, 
  MoreVertical, 
  Trash2, 
  Share2, 
  FileText,
  Save,
  Maximize2,
  ChevronLeft,
  Sparkles,
  Loader2,
  Clock
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';
import { cn } from '@/src/lib/utils';

interface NotesProps {
  user: any;
}

export function Notes({ user }: NotesProps) {
  const [notes, setNotes] = useState<Note[]>([]);
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);
  const [editingContent, setEditingContent] = useState('');
  const [editingTitle, setEditingTitle] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [loading, setLoading] = useState(true);
  const [isAiSummarizing, setIsAiSummarizing] = useState(false);

  const summarizeWithAi = async () => {
    if (!editingContent) return;
    setIsAiSummarizing(true);
    try {
      const res = await fetch('/api/ai/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: editingContent })
      });
      const data = await res.json();
      if (data.summary) {
        setEditingContent(prev => prev + "\n\n---\n### AI Smart Summary\n" + data.summary);
        await saveNote();
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsAiSummarizing(false);
    }
  };

  const selectedNote = notes.find(n => n.id === selectedNoteId);

  useEffect(() => {
    if (!user) return;
    
    const q = query(
      collection(db, 'notes'),
      where('ownerId', '==', user.uid),
      orderBy('updatedAt', 'desc')
    );

    const unsub = onSnapshot(q, (snapshot) => {
      const notesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Note));
      setNotes(notesData);
      setLoading(false);
      
      if (!selectedNoteId && notesData.length > 0) {
        setSelectedNoteId(notesData[0].id);
        setEditingTitle(notesData[0].title);
        setEditingContent(notesData[0].content);
      }
    });

    return () => unsub();
  }, [user]);

  useEffect(() => {
    if (selectedNote) {
      setEditingTitle(selectedNote.title);
      setEditingContent(selectedNote.content);
    } else {
      setEditingTitle('');
      setEditingContent('');
    }
  }, [selectedNoteId]);

  const createNote = async () => {
    try {
      const newNote = {
        title: 'Untitled Note',
        content: '',
        ownerId: user.uid,
        sharedWith: [],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };
      const docRef = await addDoc(collection(db, 'notes'), newNote);
      setSelectedNoteId(docRef.id);
    } catch (error) {
      console.error("Error creating note:", error);
    }
  };

  const saveNote = async () => {
    if (!selectedNoteId) return;
    try {
      await updateDoc(doc(db, 'notes', selectedNoteId), {
        title: editingTitle,
        content: editingContent,
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      console.error("Error saving note:", error);
    }
  };

  const deleteNote = async (id: string) => {
    if (!confirm('Are you sure you want to delete this note?')) return;
    try {
      await deleteDoc(doc(db, 'notes', id));
      if (selectedNoteId === id) setSelectedNoteId(null);
    } catch (error) {
      console.error("Error deleting note:", error);
    }
  };

  return (
    <div className="h-[calc(100vh-10rem)] bg-white rounded-[32px] border border-natural-border shadow-sm overflow-hidden flex">
      {/* Internal Sidebar */}
      <motion.div 
        animate={{ width: isSidebarOpen ? 280 : 0 }}
        className={cn(
          "bg-natural-sidebar border-r border-natural-border flex flex-col transition-all overflow-hidden",
          !isSidebarOpen && "border-none"
        )}
      >
        <div className="p-6 flex items-center justify-between">
          <h2 className="font-serif text-lg text-natural-text italic">Sapientia Notes</h2>
          <button 
            onClick={createNote}
            className="p-2 bg-natural-olive text-white rounded-full hover:shadow-lg transition-all"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
        
        <div className="px-5 pb-5">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-natural-muted" />
            <input 
              type="text" 
              placeholder="Search concepts..." 
              className="w-full bg-white border border-natural-border rounded-2xl py-3 pl-10 pr-4 text-[11px] font-bold uppercase tracking-widest focus:ring-2 focus:ring-natural-olive/10 outline-none transition-all placeholder:text-natural-muted/50"
            />
          </div>
        </div>

        <div className="flex-1 overflow-auto px-3 space-y-2 pb-4">
          {notes.map((note) => (
            <button
              key={note.id}
              onClick={() => setSelectedNoteId(note.id)}
              className={cn(
                "w-full text-left p-4 rounded-2xl transition-all group",
                selectedNoteId === note.id 
                  ? "bg-white shadow-md border border-natural-border-soft" 
                  : "hover:bg-white/40"
              )}
            >
              <h3 className={cn(
                "text-sm font-semibold truncate",
                selectedNoteId === note.id ? "text-natural-olive" : "text-natural-text"
              )}>
                {note.title || 'Untitled'}
              </h3>
              <p className="text-[10px] text-natural-muted mt-1 flex items-center gap-1 uppercase tracking-tighter">
                <Clock className="w-3 h-3" />
                {note.updatedAt ? format(note.updatedAt.toDate(), 'MMM d, h:mm a') : 'Saving...'}
              </p>
            </button>
          ))}
          {notes.length === 0 && !loading && (
            <div className="p-12 text-center text-natural-muted italic text-xs">
              "Every blank page is an opportunity."
            </div>
          )}
        </div>
      </motion.div>

      {/* Editor/Viewer */}
      <div className="flex-1 flex flex-col min-w-0">
        {!selectedNoteId ? (
          <div className="flex-1 flex items-center justify-center text-slate-400">
            <div className="flex flex-col items-center gap-4">
              <div className="p-4 bg-slate-50 rounded-full">
                <FileText className="w-10 h-10 text-slate-300" />
              </div>
              <p className="text-sm font-medium">Select a note to view or create a new one.</p>
            </div>
          </div>
        ) : (
          <>
            <div className="p-5 border-b border-natural-border/30 flex items-center justify-between gap-4 bg-white/80 backdrop-blur-sm">
              <div className="flex items-center gap-4">
                <button 
                  onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                  className="p-2 bg-natural-sidebar border border-natural-border rounded-full text-natural-olive hover:shadow-md transition-all"
                >
                  <ChevronLeft className={cn("w-5 h-5 transition-transform", !isSidebarOpen && "rotate-180")} />
                </button>
                <input 
                  type="text" 
                  value={editingTitle}
                  onChange={(e) => setEditingTitle(e.target.value)}
                  onBlur={saveNote}
                  className="font-serif text-xl text-natural-text italic border-none outline-none bg-transparent focus:ring-0 w-full max-w-md"
                  placeholder="Thematic heading..."
                />
              </div>
              <div className="flex items-center gap-3">
                <button 
                  onClick={summarizeWithAi}
                  disabled={isAiSummarizing}
                  className="flex items-center gap-2 px-5 py-2.5 bg-natural-olive text-white rounded-full hover:shadow-lg text-xs font-bold uppercase tracking-widest disabled:opacity-50 transition-all"
                >
                  {isAiSummarizing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                  Synthesize
                </button>
                <button 
                  onClick={saveNote}
                  className="flex items-center gap-2 px-5 py-2.5 bg-natural-sidebar text-natural-olive rounded-full border border-natural-border hover:bg-white text-xs font-bold uppercase tracking-widest transition-all"
                >
                  <Save className="w-4 h-4" />
                  Preserve
                </button>
                <button 
                  onClick={() => deleteNote(selectedNoteId)}
                  className="p-2.5 text-natural-muted hover:text-red-500 hover:bg-red-50 rounded-full transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            
            <div className="flex-1 flex overflow-hidden">
              {/* Markdown Editor */}
              <div className="flex-1 border-r border-natural-border/30 flex flex-col">
                <div className="bg-natural-sidebar/50 px-5 py-2 flex items-center gap-4 border-b border-natural-border/30">
                  <span className="text-[10px] font-bold text-natural-muted uppercase tracking-[0.2em]">Scribe Area</span>
                </div>
                <textarea 
                  value={editingContent}
                  onChange={(e) => setEditingContent(e.target.value)}
                  onBlur={saveNote}
                  className="flex-1 w-full p-8 text-sm font-mono text-natural-text bg-white border-none outline-none resize-none focus:ring-0 leading-relaxed placeholder:italic placeholder:text-natural-muted/30"
                  placeholder="Transcribe your thoughts here..."
                />
              </div>

              {/* Markdown Preview */}
              <div className="flex-1 bg-[#fdfcfb] flex flex-col">
                <div className="bg-natural-sidebar/50 px-5 py-2 flex items-center gap-4 border-b border-natural-border/30">
                  <span className="text-[10px] font-bold text-natural-muted uppercase tracking-[0.2em]">Read View</span>
                </div>
                <div className="flex-1 overflow-auto p-8 prose prose-slate prose-sm max-w-none text-natural-text font-serif">
                  {editingContent ? (
                    <ReactMarkdown>{editingContent}</ReactMarkdown>
                  ) : (
                    <p className="text-natural-muted/50 italic font-sans">No reflections to display.</p>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
