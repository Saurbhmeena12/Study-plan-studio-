import React, { useState, useEffect } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  LineChart, 
  Line,
  Cell,
  PieChart,
  Pie
} from 'recharts';
import { 
  TrendingUp, 
  Target, 
  Zap, 
  History,
  Calendar,
  Sparkles
} from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '@/src/lib/utils';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '@/src/lib/firebase';

const data = [
  { name: 'Mon', hours: 4 },
  { name: 'Tue', hours: 7 },
  { name: 'Wed', hours: 5 },
  { name: 'Thu', hours: 8 },
  { name: 'Fri', hours: 6 },
  { name: 'Sat', hours: 9 },
  { name: 'Sun', hours: 4 },
];

const subjectData = [
  { name: 'History', value: 40, color: '#5A5A40' },
  { name: 'Psychology', value: 30, color: '#D7A88F' },
  { name: 'Computer Sci', value: 20, color: '#e5e5df' },
  { name: 'Mathematics', value: 10, color: '#ece7e1' },
];

export function Insights({ user }: { user: any }) {
  const [stats, setStats] = useState({
    totalTasks: 0,
    completedTasks: 0,
    totalNotes: 0,
    totalSets: 0
  });

  useEffect(() => {
    const fetchStats = async () => {
      if (!user) return;
      
      const qTasks = query(collection(db, 'tasks'), where('ownerId', '==', user.uid));
      const qNotes = query(collection(db, 'notes'), where('ownerId', '==', user.uid));
      const qSets = query(collection(db, 'flashcardSets'), where('ownerId', '==', user.uid));

      const [tasksSnap, notesSnap, setsSnap] = await Promise.all([
        getDocs(qTasks),
        getDocs(qNotes),
        getDocs(qSets)
      ]);

      const tasks = tasksSnap.docs.map(d => d.data());
      setStats({
        totalTasks: tasks.length,
        completedTasks: tasks.filter(t => t.completed).length,
        totalNotes: notesSnap.size,
        totalSets: setsSnap.size
      });
    };

    fetchStats();
  }, [user]);

  return (
    <div className="space-y-10">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-1">
          <h1 className="text-4xl font-serif text-natural-text">Insights</h1>
          <p className="text-natural-muted italic">Visualizing your intellectual progression and focus patterns.</p>
        </div>
        <div className="flex items-center gap-3 px-6 py-3 bg-white border border-natural-border rounded-full text-xs font-bold uppercase tracking-widest text-natural-olive">
          <Calendar className="w-4 h-4 text-natural-peach" /> Last 7 Cycles
        </div>
      </header>

      {/* Hero Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: 'Retention Rate', value: '88%', icon: Zap, color: 'text-natural-peach' },
          { label: 'Completed Milestones', value: stats.completedTasks, icon: Target, color: 'text-natural-olive' },
          { label: 'Scholarly Notes', value: stats.totalNotes, icon: History, color: 'text-natural-muted' },
          { label: 'Flashcard Decks', value: stats.totalSets, icon: TrendingUp, color: 'text-natural-olive' },
        ].map((item, i) => (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            key={item.label}
            className="bg-white p-8 rounded-[32px] border border-natural-border-soft shadow-sm"
          >
            <div className={cn("p-3 bg-natural-sidebar rounded-2xl w-fit mb-6", item.color)}>
              <item.icon className="w-6 h-6" />
            </div>
            <div className="text-[10px] font-bold text-natural-muted uppercase tracking-[0.2em] mb-1">{item.label}</div>
            <div className="text-3xl font-bold text-natural-text">{item.value}</div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Weekly Productivity */}
        <section className="bg-white p-10 rounded-[40px] border border-natural-border shadow-sm">
          <h3 className="text-xl font-serif text-natural-text italic mb-8">Weekly Cognitive Load</h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E5DF" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontWeight: 'bold', fill: '#7A7A70' }} 
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontWeight: 'bold', fill: '#7A7A70' }} 
                />
                <Tooltip 
                  cursor={{ fill: '#F5F5F0' }}
                  contentStyle={{ borderRadius: '24px', border: '1px solid #E5E5DF', boxShadow: 'none' }}
                />
                <Bar 
                  dataKey="hours" 
                  fill="#5A5A40" 
                  radius={[10, 10, 0, 0]} 
                  barSize={40} 
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Domain Distribution */}
        <section className="bg-white p-10 rounded-[40px] border border-natural-border shadow-sm">
          <h3 className="text-xl font-serif text-natural-text italic mb-8">Domain Distribution</h3>
          <div className="flex items-center gap-8 h-80">
            <div className="flex-1 h-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={subjectData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={8}
                    dataKey="value"
                  >
                    {subjectData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-4">
              {subjectData.map((item) => (
                <div key={item.name} className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                  <div className="text-xs font-bold text-natural-text uppercase tracking-widest">{item.name}</div>
                  <div className="text-xs text-natural-muted">{item.value}%</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* AI Recommendation */}
      <section className="bg-natural-olive text-white p-10 rounded-[40px] shadow-xl shadow-natural-olive/20 flex flex-col md:flex-row items-center gap-10">
        <div className="flex-1">
          <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.3em] opacity-60 mb-4">
            <Sparkles className="w-4 h-4" /> Sapientia Artificialis
          </div>
          <h3 className="text-3xl font-serif italic mb-4">Scholarly Recommendation</h3>
          <p className="text-sm opacity-80 leading-relaxed max-w-xl">
            Based on your peak performance hours between 10:00 AM and 1:00 PM, we recommend shifting your more complex "Medieval History" review sessions to this window. Your retention in "Mathematics" has dipped by 4%—consider a quick flashcard session today.
          </p>
        </div>
        <div className="w-full md:w-auto">
          <button className="w-full md:w-auto px-10 py-5 bg-white text-natural-olive rounded-full font-bold text-sm tracking-widest shadow-lg hover:shadow-xl transition-all">
            Optimize Schedule
          </button>
        </div>
      </section>
    </div>
  );
}
