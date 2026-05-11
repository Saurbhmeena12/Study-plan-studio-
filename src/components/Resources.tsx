import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  FileText, 
  Link as LinkIcon, 
  MoreVertical, 
  ExternalLink,
  Archive,
  FolderOpen,
  Trash2,
  Tag
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/src/lib/utils';
import { collection, query, where, onSnapshot, addDoc, deleteDoc, doc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/src/lib/firebase';

interface Resource {
  id: string;
  title: string;
  url?: string;
  type: 'link' | 'pdf' | 'doc' | 'image';
  tags: string[];
  createdAt: any;
}

export function Resources({ user }: { user: any }) {
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [newTags, setNewTags] = useState('');

  useEffect(() => {
    if (!user) return;

    const q = collection(db, 'resources');
    const qResources = query(
      q,
      where('ownerId', '==', user.uid)
    );

    const unsub = onSnapshot(qResources, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Resource[];
      setResources(data.sort((a, b) => b.createdAt?.seconds - a.createdAt?.seconds));
      setLoading(false);
    });

    return () => unsub();
  }, [user]);

  const addResource = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle) return;

    try {
      await addDoc(collection(db, 'resources'), {
        ownerId: user.uid,
        title: newTitle,
        url: newUrl,
        type: newUrl ? 'link' : 'pdf',
        tags: newTags.split(',').map(t => t.trim()).filter(t => t),
        createdAt: serverTimestamp(),
      });
      setNewTitle('');
      setNewUrl('');
      setNewTags('');
      setShowAddForm(false);
    } catch (error) {
      console.error("Error adding resource:", error);
    }
  };

  const deleteResource = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'resources', id));
    } catch (error) {
      console.error("Error deleting resource:", error);
    }
  };

  const filteredResources = resources.filter(r => 
    r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="space-y-10">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-1">
          <h1 className="text-4xl font-serif text-natural-text">The Vault</h1>
          <p className="text-natural-muted italic">Central repository for links, archives, and scholarly materials.</p>
        </div>
        <button 
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center gap-2 px-8 py-4 bg-natural-olive text-white rounded-full font-bold hover:shadow-xl transition-all shadow-md shadow-natural-olive/10"
        >
          <Plus className="w-5 h-5" />
          <span className="text-sm">Secure Entry</span>
        </button>
      </header>

      <div className="relative">
        <Search className="w-5 h-5 absolute left-6 top-1/2 -translate-y-1/2 text-natural-muted" />
        <input 
          type="text" 
          placeholder="Filter resources by title or tag..." 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-white border border-natural-border-soft rounded-full py-5 pl-14 pr-8 text-sm outline-none focus:ring-2 focus:ring-natural-olive/10 shadow-sm transition-all"
        />
      </div>

      <AnimatePresence>
        {showAddForm && (
          <motion.form 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            onSubmit={addResource}
            className="bg-white p-10 rounded-[40px] border border-natural-border shadow-2xl space-y-6"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-natural-muted uppercase tracking-[0.2em]">Resource Title</label>
                <input 
                  type="text" 
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Byzantine Economics Study"
                  className="w-full bg-natural-sidebar border border-natural-border rounded-2xl px-6 py-4 outline-none focus:ring-2 focus:ring-natural-olive/10"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-natural-muted uppercase tracking-[0.2em]">URL / Link (Optional)</label>
                <input 
                  type="text" 
                  value={newUrl}
                  onChange={(e) => setNewUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full bg-natural-sidebar border border-natural-border rounded-2xl px-6 py-4 outline-none focus:ring-2 focus:ring-natural-olive/10"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-natural-muted uppercase tracking-[0.2em]">Taxonomy Tags (Comma separated)</label>
              <input 
                type="text" 
                value={newTags}
                onChange={(e) => setNewTags(e.target.value)}
                placeholder="History, Medieval, Economy"
                className="w-full bg-natural-sidebar border border-natural-border rounded-2xl px-6 py-4 outline-none focus:ring-2 focus:ring-natural-olive/10"
              />
            </div>
            <div className="flex justify-end gap-4 pt-4">
              <button 
                type="button" 
                onClick={() => setShowAddForm(false)}
                className="px-8 py-4 text-natural-muted font-bold text-xs uppercase tracking-widest hover:text-natural-text"
              >
                Discard
              </button>
              <button 
                type="submit"
                className="px-10 py-4 bg-natural-olive text-white rounded-full font-bold text-xs uppercase tracking-widest shadow-lg shadow-natural-olive/20"
              >
                Archive in Vault
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredResources.map((resource) => (
          <motion.div 
            layout
            key={resource.id}
            className="bg-white group rounded-[32px] border border-natural-border-soft p-8 hover:border-natural-olive hover:shadow-xl transition-all shadow-sm relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 w-2 h-full bg-natural-peach/20 group-hover:bg-natural-peach transition-colors"></div>
            <div className="flex items-start justify-between mb-6">
              <div className="w-14 h-14 bg-natural-sidebar rounded-2xl flex items-center justify-center text-natural-olive shadow-inner group-hover:scale-105 transition-transform">
                {resource.type === 'link' ? <LinkIcon className="w-7 h-7" /> : <FileText className="w-7 h-7" />}
              </div>
              <div className="flex gap-2">
                {resource.url && (
                  <a 
                    href={resource.url} 
                    target="_blank" 
                    rel="noreferrer"
                    className="p-3 bg-natural-sidebar rounded-full text-natural-muted hover:text-natural-olive hover:shadow-md transition-all"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
                <button 
                  onClick={() => deleteResource(resource.id)}
                  className="p-3 bg-natural-sidebar rounded-full text-natural-muted hover:text-red-500 hover:shadow-md transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            
            <h3 className="text-xl font-serif text-natural-text italic truncate mb-4">{resource.title}</h3>
            
            <div className="flex flex-wrap gap-2">
              {resource.tags?.map(tag => (
                <span key={tag} className="flex items-center gap-1.5 px-3 py-1 bg-natural-sidebar rounded-full text-[10px] font-bold text-natural-muted uppercase tracking-wider group-hover:bg-white group-hover:border group-hover:border-natural-border transition-all">
                  <Tag className="w-3 h-3" />
                  {tag}
                </span>
              ))}
            </div>
          </motion.div>
        ))}

        {filteredResources.length === 0 && (
          <div className="col-span-full py-24 text-center bg-natural-sidebar/30 rounded-[40px] border border-dashed border-natural-border">
            <Archive className="w-16 h-16 text-natural-border/50 mx-auto mb-6" />
            <p className="text-natural-muted italic">"Knowledge is a treasure, but practice is the key to it."</p>
            <p className="text-[10px] uppercase font-bold tracking-widest mt-4 opacity-40">No entries matched your query</p>
          </div>
        )}
      </div>
    </div>
  );
}
