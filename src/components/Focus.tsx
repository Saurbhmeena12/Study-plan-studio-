import React, { useState, useEffect } from 'react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Coffee, 
  Brain, 
  CheckCircle2,
  Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/src/lib/utils';

export function Focus({ user }: { user: any }) {
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const [mode, setMode] = useState<'work' | 'break'>('work');
  const [sessionsCompleted, setSessionsCompleted] = useState(0);

  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setIsActive(false);
      if (mode === 'work') {
        setSessionsCompleted(s => s + 1);
        // Play sound or notification could go here
      }
    }

    return () => clearInterval(interval);
  }, [isActive, timeLeft, mode]);

  const toggleTimer = () => setIsActive(!isActive);

  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(mode === 'work' ? 25 * 60 : 5 * 60);
  };

  const switchMode = (newMode: 'work' | 'break') => {
    setIsActive(false);
    setMode(newMode);
    setTimeLeft(newMode === 'work' ? 25 * 60 : 5 * 60);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = (timeLeft / (mode === 'work' ? 25 * 60 : 5 * 60)) * 100;

  return (
    <div className="max-w-4xl mx-auto space-y-12">
      <header className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-natural-sidebar rounded-full border border-natural-border text-[10px] font-bold text-natural-olive uppercase tracking-[0.2em] mb-4">
          <Sparkles className="w-3 h-3" /> Silent Work Environment
        </div>
        <h1 className="text-5xl font-serif text-natural-text">Focus Phase</h1>
        <p className="text-natural-muted italic">"Deep work is the superpower of the 21st century."</p>
      </header>

      <div className="flex flex-col items-center gap-10">
        <div className="relative w-80 h-80 flex items-center justify-center">
          {/* Progress Ring */}
          <svg className="absolute inset-0 w-full h-full -rotate-90">
            <circle
              cx="160"
              cy="160"
              r="150"
              fill="transparent"
              stroke="currentColor"
              strokeWidth="4"
              className="text-natural-border/30"
            />
            <motion.circle
              cx="160"
              cy="160"
              r="150"
              fill="transparent"
              stroke="currentColor"
              strokeWidth="6"
              strokeDasharray="942.48"
              animate={{ strokeDashoffset: 942.48 * (progress / 100) }}
              className="text-natural-olive"
              strokeLinecap="round"
            />
          </svg>

          <div className="relative z-10 flex flex-col items-center">
            <span className="text-7xl font-mono font-medium text-natural-text tabular-nums">
              {formatTime(timeLeft)}
            </span>
            <span className={cn(
              "text-xs font-bold uppercase tracking-[0.3em] mt-2",
              mode === 'work' ? "text-natural-peach" : "text-emerald-600"
            )}>
              {mode === 'work' ? 'Deep Work' : 'Refinement Break'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <button 
            onClick={() => switchMode('work')}
            className={cn(
              "p-4 rounded-3xl transition-all border",
              mode === 'work' ? "bg-natural-olive text-white border-natural-olive shadow-lg" : "bg-white text-natural-muted border-natural-border hover:border-natural-olive"
            )}
          >
            <Brain className="w-6 h-6" />
          </button>
          <button 
            onClick={toggleTimer}
            className="w-20 h-20 rounded-full bg-natural-olive text-white shadow-xl shadow-natural-olive/20 flex items-center justify-center hover:scale-105 active:scale-95 transition-all"
          >
            {isActive ? <Pause className="w-8 h-8" /> : <Play className="w-8 h-8 fill-current ml-1" />}
          </button>
          <button 
            onClick={() => switchMode('break')}
            className={cn(
              "p-4 rounded-3xl transition-all border",
              mode === 'break' ? "bg-natural-olive text-white border-natural-olive shadow-lg" : "bg-white text-natural-muted border-natural-border hover:border-natural-olive"
            )}
          >
            <Coffee className="w-6 h-6" />
          </button>
          <button 
            onClick={resetTimer}
            className="p-4 bg-white border border-natural-border rounded-3xl text-natural-muted hover:text-red-500 hover:border-red-200 transition-all"
          >
            <RotateCcw className="w-6 h-6" />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-8 w-full max-w-2xl mt-8">
          <div className="bg-white p-6 rounded-[32px] border border-natural-border-soft text-center shadow-sm">
            <div className="text-[10px] font-bold text-natural-muted uppercase tracking-widest mb-2">Sessions</div>
            <div className="text-2xl font-bold text-natural-text">{sessionsCompleted}</div>
          </div>
          <div className="bg-natural-olive p-6 rounded-[32px] text-white text-center shadow-lg shadow-natural-olive/10">
            <div className="text-[10px] font-bold opacity-60 uppercase tracking-widest mb-2">Total Focus</div>
            <div className="text-2xl font-bold">{sessionsCompleted * 25}m</div>
          </div>
          <div className="bg-white p-6 rounded-[32px] border border-natural-border-soft text-center shadow-sm">
            <div className="text-[10px] font-bold text-natural-muted uppercase tracking-widest mb-2">Efficiency</div>
            <div className="text-2xl font-bold text-natural-text">High</div>
          </div>
        </div>
      </div>
    </div>
  );
}
