import React, { useEffect, useState } from 'react';
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  onSnapshot,
  Timestamp,
  doc,
  updateDoc
} from 'firebase/firestore';
import { db } from '@/src/lib/firebase';
import { Assignment, Task } from '@/src/types';
import { 
  Calendar as CalendarIcon, 
  CheckCircle2, 
  Circle, 
  Clock, 
  ArrowRight,
  Plus,
  ClipboardList
} from 'lucide-react';
import { motion } from 'motion/react';
import { format, isAfter, isBefore, addDays } from 'date-fns';
import { cn } from '@/src/lib/utils';

interface DashboardProps {
  user: any;
}

export function Dashboard({ user }: DashboardProps) {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const qAssignments = query(
      collection(db, 'assignments'),
      where('ownerId', '==', user.uid),
      orderBy('deadline', 'asc')
    );

    const qTasks = query(
      collection(db, 'tasks'),
      where('ownerId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubAssignments = onSnapshot(qAssignments, (snapshot) => {
      setAssignments(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Assignment)));
      setLoading(false);
    });

    const unsubTasks = onSnapshot(qTasks, (snapshot) => {
      setTasks(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Task)));
    });

    return () => {
      unsubAssignments();
      unsubTasks();
    };
  }, [user]);

  const toggleTask = async (taskId: string, currentStatus: boolean) => {
    try {
      await updateDoc(doc(db, 'tasks', taskId), {
        completed: !currentStatus
      });
    } catch (error) {
      console.error("Error updating task:", error);
    }
  };

  const upcomingDeadlines = assignments.filter(a => a.status !== 'completed').slice(0, 3);
  const completedTasks = tasks.filter(t => t.completed).length;
  const totalTasks = tasks.length;
  const progress = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-2">
        <div>
          <h1 className="text-3xl font-serif text-natural-text">Good morning, {user?.displayName?.split(' ')[0]}.</h1>
          <p className="text-natural-muted text-sm italic">You have {assignments.filter(a => a.status !== 'completed').length} pending assignments to track.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="px-5 py-3 bg-white rounded-3xl border border-natural-border-soft flex items-center gap-3 shadow-sm">
            <CalendarIcon className="w-5 h-5 text-natural-peach" />
            <span className="text-sm font-semibold text-natural-text">{format(new Date(), 'EEEE, MMMM do')}</span>
          </div>
        </div>
      </header>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-natural-olive rounded-[32px] p-8 text-white shadow-xl shadow-natural-olive/10 flex items-center gap-6"
        >
          <div className="flex-1">
            <div className="text-[10px] font-bold uppercase tracking-widest opacity-60 mb-2">Goal Status</div>
            <div className="text-2xl font-bold">{Math.round(progress)}% <span className="text-sm font-normal opacity-70">of weekly tasks</span></div>
          </div>
          <div className="w-14 h-14 rounded-full border-4 border-white/10 border-t-white flex items-center justify-center text-[10px] font-bold">
            {Math.round(progress)}%
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-[32px] p-8 border border-natural-border-soft shadow-sm"
        >
          <div className="text-[10px] font-bold text-natural-muted uppercase tracking-widest mb-2">Deadlines</div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-natural-text">{assignments.filter(a => a.status !== 'completed').length}</span>
            <span className="text-xs font-semibold text-natural-peach uppercase tracking-tighter italic">ASSIGNMENTS DUE</span>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-natural-sidebar rounded-[32px] p-8 border border-natural-border shadow-sm"
        >
          <div className="text-[10px] font-bold text-natural-muted uppercase tracking-widest mb-2">Retention</div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-natural-olive">Active</span>
            <span className="text-xs font-semibold text-natural-muted uppercase italic">STREAK: 4 DAYS</span>
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Upcoming Section */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-serif text-natural-text">Upcoming Deadlines</h2>
            <button className="text-xs font-bold text-natural-peach uppercase tracking-widest hover:text-natural-olive flex items-center gap-1 transition-colors">
              View all <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          <div className="space-y-4">
            {upcomingDeadlines.length === 0 ? (
              <div className="p-16 text-center bg-white rounded-[32px] border border-dashed border-natural-border shadow-sm">
                <p className="text-natural-muted italic">No upcoming deadlines. Take a break!</p>
              </div>
            ) : (
              upcomingDeadlines.map((assignment) => (
                <div 
                  key={assignment.id}
                  className="bg-white p-5 rounded-[24px] border border-natural-border-soft flex items-center gap-5 hover:border-natural-olive transition-all group cursor-pointer shadow-sm shadow-natural-bg"
                >
                  <div className="w-12 h-14 bg-natural-sidebar rounded-2xl flex flex-col items-center justify-center shrink-0 border border-natural-border">
                    <span className="text-[10px] font-bold text-natural-peach uppercase">{format(assignment.deadline.toDate(), 'MMM')}</span>
                    <span className="text-lg font-bold text-natural-text leading-none">{format(assignment.deadline.toDate(), 'd')}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-natural-text truncate group-hover:text-natural-olive transition-colors">{assignment.title}</h4>
                    <p className="text-[11px] text-natural-muted truncate italic">{assignment.description || 'No description provided'}</p>
                  </div>
                  <div className="text-right">
                    <span className={cn(
                      "text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full",
                      isBefore(assignment.deadline.toDate(), addDays(new Date(), 2)) 
                        ? "bg-red-50 text-red-600" 
                        : "bg-natural-sidebar text-natural-olive"
                    )}>
                      {isBefore(assignment.deadline.toDate(), new Date()) ? 'Overdue' : format(assignment.deadline.toDate(), 'eee')}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Quick Tasks Section */}
        <section className="space-y-4 flex flex-col">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-serif text-natural-text">Priority Tasks</h2>
            <button className="p-2 bg-natural-olive text-white rounded-full hover:shadow-lg transition-all">
              <Plus className="w-4 h-4" />
            </button>
          </div>
          <div className="bg-white rounded-[32px] border border-natural-border-soft overflow-hidden shadow-sm flex-grow">
            <div className="divide-y divide-natural-border-soft">
              {tasks.filter(t => !t.completed).slice(0, 5).map((task) => (
                <div 
                  key={task.id}
                  className="flex items-center gap-4 p-5 hover:bg-natural-sidebar/30 transition-colors cursor-pointer group"
                  onClick={() => toggleTask(task.id, task.completed)}
                >
                  <div className="w-6 h-6 border-2 border-natural-border rounded-lg group-hover:border-natural-olive transition-colors flex items-center justify-center">
                    <div className="w-3 h-3 bg-natural-olive rounded-sm opacity-0 group-hover:opacity-10 transition-opacity" />
                  </div>
                  <span className="text-sm font-medium text-natural-text flex-1">{task.title}</span>
                  <span className="text-[10px] font-bold text-natural-peach uppercase tracking-tighter opacity-0 group-hover:opacity-100 italic transition-all">Action Item</span>
                </div>
              ))}
              {tasks.filter(t => !t.completed).length === 0 && (
                <div className="p-12 text-center text-natural-muted text-sm italic">
                  All caught up! Add a new task to get started.
                </div>
              )}
            </div>
            {tasks.length > 5 && (
              <button className="w-full py-4 text-xs font-bold text-natural-muted uppercase tracking-[0.2em] hover:bg-natural-sidebar/50 transition-colors border-t border-natural-border-soft">
                View full breakdown
              </button>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
