import React from 'react';
import { 
  GoogleAuthProvider, 
  signInWithPopup 
} from 'firebase/auth';
import { auth } from '@/src/lib/firebase';
import { BookOpen, GraduationCap, Github } from 'lucide-react';
import { motion } from 'motion/react';

export function Auth() {
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError(null);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to sign in');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-natural-bg flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-[32px] p-10 shadow-xl border border-natural-border-soft"
        >
          <div className="flex flex-col items-center text-center mb-10">
            <div className="w-20 h-20 bg-natural-olive rounded-full flex items-center justify-center mb-8 shadow-lg shadow-natural-olive/10">
              <GraduationCap className="text-white w-10 h-10" />
            </div>
            <h1 className="text-4xl font-serif font-bold text-natural-olive mb-3">Sapientia</h1>
            <p className="text-natural-muted font-medium italic text-sm max-w-[300px]">
              "Wisdom begins in wonder."
            </p>
            <div className="h-px w-12 bg-natural-peach/30 my-6"></div>
          </div>

          <div className="space-y-6">
            <button
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="w-full flex items-center justify-center gap-3 bg-natural-sidebar border border-natural-border py-4 px-6 rounded-[24px] font-bold text-natural-text hover:bg-white hover:shadow-lg hover:border-natural-olive transition-all duration-300 active:scale-[0.98] disabled:opacity-50 group"
            >
              <div className="bg-white p-1.5 rounded-full shadow-sm group-hover:scale-110 transition-transform">
                <img src="https://www.google.com/favicon.ico" alt="Google" className="w-5 h-5" />
              </div>
              {loading ? 'Connecting to Sapientia...' : 'Sign in with Google'}
            </button>
            
            <p className="text-[10px] text-center text-natural-muted uppercase tracking-[0.3em] font-bold py-4">
              Cultivating Knowledge • Lumina Hub
            </p>
          </div>

          {error && (
            <p className="mt-6 text-xs text-red-500 font-bold uppercase tracking-widest text-center bg-red-50 py-3 rounded-2xl border border-red-100">
              {error}
            </p>
          )}
        </motion.div>
        
        <div className="mt-10 flex items-center justify-center gap-6 text-natural-muted opacity-60">
          <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest">
            <div className="w-2 h-2 rounded-full bg-natural-olive animate-pulse"></div>
            System Active
          </div>
          <span className="text-natural-border">|</span>
          <a href="#" className="text-[10px] font-bold uppercase tracking-widest hover:text-natural-olive transition-colors">Privacy</a>
          <span className="text-natural-border">|</span>
          <a href="#" className="text-[10px] font-bold uppercase tracking-widest hover:text-natural-olive transition-colors">Resources</a>
        </div>
      </div>
    </div>
  );
}
