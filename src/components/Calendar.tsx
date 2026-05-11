import React, { useState, useEffect } from 'react';
import { 
  collection, 
  query, 
  where, 
  onSnapshot,
  Timestamp
} from 'firebase/firestore';
import { db } from '@/src/lib/firebase';
import { Assignment } from '@/src/types';
import { 
  format, 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  eachDayOfInterval, 
  isSameMonth, 
  isSameDay, 
  addMonths, 
  subMonths,
} from 'date-fns';
import { ChevronLeft, ChevronRight, BookOpen } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { motion } from 'motion/react';

interface CalendarProps {
  user: any;
}

export function Calendar({ user }: CalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [assignments, setAssignments] = useState<Assignment[]>([]);

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'assignments'), where('ownerId', '==', user.uid));
    const unsub = onSnapshot(q, (snap) => {
      setAssignments(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Assignment)));
    });
    return () => unsub();
  }, [user]);

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);

  const days = eachDayOfInterval({ start: startDate, end: endDate });

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between py-4">
        <div className="flex items-center gap-8">
          <div className="relative">
             <h1 className="text-9xl font-serif font-black text-natural-olive/5 leading-none select-none absolute -top-12 -left-8 pointer-events-none">
               {format(currentDate, 'MM')}
             </h1>
             <div className="relative z-10">
               <h2 className="text-4xl font-serif text-natural-olive italic leading-none">{format(currentDate, 'MMMM')}</h2>
               <p className="text-natural-muted font-bold uppercase tracking-[0.4em] text-xs mt-2">{format(currentDate, 'yyyy')}</p>
             </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setCurrentDate(subMonths(currentDate, 1))}
            className="p-3 bg-natural-sidebar border border-natural-border rounded-full hover:bg-white text-natural-olive transition-all"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button 
             onClick={() => setCurrentDate(new Date())}
             className="px-6 py-2.5 text-xs font-bold uppercase tracking-widest text-natural-olive border border-natural-border rounded-full hover:shadow-md transition-all"
          >
            Present
          </button>
          <button 
            onClick={() => setCurrentDate(addMonths(currentDate, 1))}
            className="p-3 bg-natural-sidebar border border-natural-border rounded-full hover:bg-white text-natural-olive transition-all"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </header>

      <div className="bg-white rounded-[40px] border border-natural-border shadow-2xl shadow-natural-olive/5 overflow-hidden">
        <div className="grid grid-cols-7 border-b border-natural-border bg-natural-sidebar/50">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
            <div key={day} className="py-5 text-center">
              <span className="text-[10px] font-bold text-natural-muted uppercase tracking-[0.3em]">{day}</span>
            </div>
          ))}
        </div>
        
        <div className="grid grid-cols-7 divide-x divide-y divide-natural-border/50">
          {days.map((day, idx) => {
            const dayAssignments = assignments.filter(a => a.deadline instanceof Timestamp && isSameDay(a.deadline.toDate(), day));
            const isToday = isSameDay(day, new Date());
            const isCurrentMonth = isSameMonth(day, monthStart);

            return (
              <div 
                key={day.toString()} 
                className={cn(
                  "min-h-[160px] p-5 group transition-all",
                  !isCurrentMonth ? "bg-natural-sidebar/10" : "bg-white hover:bg-[#faf9f6]",
                  idx < 7 && "border-t-0",
                  idx % 7 === 0 && "border-l-0"
                )}
              >
                <div className="flex justify-between items-start mb-4">
                  <span className={cn(
                    "w-9 h-9 flex items-center justify-center rounded-2xl text-sm font-bold transition-all",
                    isToday 
                      ? "bg-natural-olive text-white shadow-lg shadow-natural-olive/20 scale-110" 
                      : "text-natural-muted group-hover:text-natural-text",
                    !isCurrentMonth && "opacity-10"
                  )}>
                    {format(day, 'd')}
                  </span>
                  {dayAssignments.length > 0 && isCurrentMonth && (
                    <div className="w-2 h-2 rounded-full bg-natural-peach animate-pulse" />
                  )}
                </div>
                
                <div className="space-y-1.5">
                  {dayAssignments.map((a) => (
                    <motion.div 
                      key={a.id}
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={cn(
                        "px-3 py-2 rounded-xl text-[10px] font-bold truncate shadow-sm border transition-all cursor-pointer hover:scale-[1.02]",
                        a.status === 'completed' 
                          ? "bg-natural-sidebar text-natural-muted border-natural-border/50 line-through italic" 
                          : "bg-white text-natural-olive border-natural-border shadow-sm group-hover:border-natural-olive"
                      )}
                    >
                      {a.title}
                    </motion.div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
