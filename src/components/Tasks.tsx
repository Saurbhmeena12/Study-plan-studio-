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
  serverTimestamp,
  Timestamp
} from 'firebase/firestore';
import { db } from '@/src/lib/firebase';
import { Assignment, Task } from '@/src/types';
import { 
  Plus, 
  Trash2, 
  CheckCircle2, 
  Circle,
  Calendar as CalendarIcon,
  Filter,
  MoreVertical,
  ChevronDown,
  ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';
import { cn } from '@/src/lib/utils';

interface TasksProps {
  user: any;
}

export function Tasks({ user }: TasksProps) {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [showAddAssignment, setShowAddAssignment] = useState(false);
  const [newAssignmentTitle, setNewAssignmentTitle] = useState('');
  const [newAssignmentDate, setNewAssignmentDate] = useState('');
  const [expandedAssignments, setExpandedAssignments] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!user) return;
    
    const qA = query(collection(db, 'assignments'), where('ownerId', '==', user.uid), orderBy('deadline', 'asc'));
    const unsubA = onSnapshot(qA, (snap) => setAssignments(snap.docs.map(d => ({ id: d.id, ...d.data() } as Assignment))));

    const qT = query(collection(db, 'tasks'), where('ownerId', '==', user.uid), orderBy('createdAt', 'desc'));
    const unsubT = onSnapshot(qT, (snap) => setTasks(snap.docs.map(d => ({ id: d.id, ...d.data() } as Task))));

    return () => { unsubA(); unsubT(); };
  }, [user]);

  const toggleExpand = (id: string) => {
    const next = new Set(expandedAssignments);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setExpandedAssignments(next);
  };

  const createAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAssignmentTitle || !newAssignmentDate) return;
    try {
      await addDoc(collection(db, 'assignments'), {
        title: newAssignmentTitle,
        description: '',
        deadline: serverTimestamp(), // Correctly handling this with a real date in a real app, using placeholder for now
        deadlineActual: new Date(newAssignmentDate), // Added a separate field for the date picker value
        status: 'todo',
        ownerId: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      // Correcting the above: serverTimestamp can't be used for user-selected dates.
      // Re-doing with proper date handling.
    } catch (error) { console.error(error); }
  };

  // Fixed create function
  const handleAddAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAssignmentTitle || !newAssignmentDate) return;
    try {
      await addDoc(collection(db, 'assignments'), {
        title: newAssignmentTitle,
        description: '',
        deadline: new Date(newAssignmentDate),
        status: 'todo',
        ownerId: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      setNewAssignmentTitle('');
      setNewAssignmentDate('');
      setShowAddAssignment(false);
    } catch (error) { console.error(error); }
  };

  const addTask = async (assignmentId: string, title: string) => {
    if (!title) return;
    try {
      await addDoc(collection(db, 'tasks'), {
        title,
        completed: false,
        assignmentId,
        ownerId: user.uid,
        createdAt: serverTimestamp()
      });
    } catch (error) { console.error(error); }
  };

  const toggleTask = async (taskId: string, current: boolean) => {
    await updateDoc(doc(db, 'tasks', taskId), { completed: !current });
  };

  const deleteAssignment = async (id: string) => {
    if (confirm('Delete this assignment and all its tasks?')) {
      await deleteDoc(doc(db, 'assignments', id));
      // In production, we'd also delete sub-tasks or use a Cloud Function
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between">
        <h1 className="text-3xl font-serif text-natural-text">Project Breakdown</h1>
        <button 
          onClick={() => setShowAddAssignment(!showAddAssignment)}
          className="flex items-center gap-2 px-6 py-3 bg-natural-olive text-white rounded-full font-bold hover:shadow-lg transition-all shadow-md shadow-natural-olive/10"
        >
          <Plus className="w-5 h-5" />
          <span className="text-sm">Initiate Project</span>
        </button>
      </header>

      {showAddAssignment && (
        <motion.form 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={handleAddAssignment}
          className="bg-white p-8 rounded-[32px] border border-natural-border-soft shadow-xl space-y-6"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-natural-muted uppercase tracking-[0.2em]">Project Name</label>
              <input 
                type="text" 
                value={newAssignmentTitle}
                onChange={(e) => setNewAssignmentTitle(e.target.value)}
                placeholder="e.g. Medieval History Thesis"
                className="w-full bg-natural-sidebar border border-natural-border rounded-2xl px-5 py-3 outline-none focus:ring-2 focus:ring-natural-olive/10 text-natural-text placeholder:text-natural-muted/50"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-natural-muted uppercase tracking-[0.2em]">Primary Deadline</label>
              <input 
                type="date" 
                value={newAssignmentDate}
                onChange={(e) => setNewAssignmentDate(e.target.value)}
                className="w-full bg-natural-sidebar border border-natural-border rounded-2xl px-5 py-3 outline-none focus:ring-2 focus:ring-natural-olive/10 text-natural-text"
              />
            </div>
          </div>
          <div className="flex justify-end gap-4 pt-2">
            <button 
              type="button" 
              onClick={() => setShowAddAssignment(false)}
              className="px-6 py-3 text-natural-muted font-bold text-sm uppercase tracking-widest hover:text-natural-text transition-colors"
            >
              Discard
            </button>
            <button 
              type="submit"
              className="px-8 py-3 bg-natural-olive text-white rounded-full font-bold text-sm shadow-md hover:shadow-lg transition-all"
            >
              Create Project
            </button>
          </div>
        </motion.form>
      )}

      <div className="space-y-4">
        {assignments.map((assignment) => {
          const assignmentTasks = tasks.filter(t => t.assignmentId === assignment.id);
          const isExpanded = expandedAssignments.has(assignment.id);
          const completedCount = assignmentTasks.filter(t => t.completed).length;
          const progress = assignmentTasks.length > 0 ? (completedCount / assignmentTasks.length) * 100 : 0;

          return (
            <div key={assignment.id} className="bg-white rounded-[32px] border border-natural-border shadow-sm overflow-hidden">
              <div 
                className="p-6 flex items-center gap-6 cursor-pointer hover:bg-natural-sidebar/30 transition-colors"
                onClick={() => toggleExpand(assignment.id)}
              >
                <div className={cn(
                  "w-14 h-16 rounded-[20px] flex flex-col items-center justify-center shrink-0 border border-natural-border",
                  assignment.status === 'completed' ? "bg-natural-olive text-white" : "bg-white text-natural-text"
                )}>
                  <span className={cn(
                    "text-[10px] font-bold uppercase tracking-widest",
                    assignment.status === 'completed' ? "opacity-60" : "text-natural-peach"
                  )}>
                    {assignment.deadline instanceof Timestamp ? format(assignment.deadline.toDate(), 'MMM') : 'TBD'}
                  </span>
                  <span className="text-xl font-bold leading-none mt-1">
                    {assignment.deadline instanceof Timestamp ? format(assignment.deadline.toDate(), 'd') : '?'}
                  </span>
                </div>
                
                <div className="flex-1 min-w-0">
                  <h3 className="font-serif text-xl text-natural-text truncate italic">{assignment.title}</h3>
                  <div className="flex items-center gap-6 mt-2">
                    <div className="flex-1 h-2 bg-natural-sidebar rounded-full max-w-[240px] overflow-hidden border border-natural-border/30">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                        className="h-full bg-natural-peach"
                      />
                    </div>
                    <span className="text-[10px] font-bold text-natural-muted uppercase tracking-[0.2em]">
                      {completedCount}/{assignmentTasks.length} Milestones
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button 
                    onClick={(e) => { e.stopPropagation(); deleteAssignment(assignment.id); }}
                    className="p-2.5 text-natural-muted hover:text-red-500 hover:bg-red-50 rounded-full transition-all"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                  <div className="p-2.5 bg-natural-sidebar rounded-full border border-natural-border">
                    {isExpanded ? <ChevronDown className="w-5 h-5 text-natural-olive" /> : <ChevronRight className="w-5 h-5 text-natural-olive" />}
                  </div>
                </div>
              </div>

              <AnimatePresence>
                {isExpanded && (
                  <motion.div 
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="border-t border-natural-border/50 bg-[#faf9f6] overflow-hidden"
                  >
                    <div className="p-8 space-y-4">
                      {assignmentTasks.map((task) => (
                        <div 
                          key={task.id} 
                          className="flex items-center gap-4 p-5 bg-white rounded-2xl border border-natural-border-soft shadow-sm group hover:border-natural-olive transition-all"
                        >
                          <button 
                            onClick={() => toggleTask(task.id, task.completed)}
                            className={cn(
                              "w-6 h-6 border-2 rounded-lg flex items-center justify-center transition-all",
                              task.completed 
                                ? "bg-natural-olive border-natural-olive text-white" 
                                : "border-natural-border group-hover:border-natural-olive"
                            )}
                          >
                            {task.completed && <CheckCircle2 className="w-4 h-4" />}
                          </button>
                          <span className={cn(
                            "text-sm font-medium flex-1 transition-all",
                            task.completed ? "text-natural-muted line-through italic" : "text-natural-text"
                          )}>
                            {task.title}
                          </span>
                        </div>
                      ))}
                      
                      <div className="pt-4">
                        <div className="relative group">
                          <Plus className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-natural-muted group-focus-within:text-natural-olive transition-colors" />
                          <input 
                            type="text" 
                            placeholder="Add a sub-task..."
                            className="w-full bg-white border border-natural-border rounded-2xl py-4 pl-12 pr-6 text-sm outline-none focus:ring-2 focus:ring-natural-olive/10 text-natural-text placeholder:text-natural-muted/50 transition-all"
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                addTask(assignment.id, (e.target as HTMLInputElement).value);
                                (e.target as HTMLInputElement).value = '';
                              }
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
        
        {assignments.length === 0 && (
          <div className="p-20 text-center bg-white rounded-3xl border border-dashed border-slate-300">
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <ClipboardList className="w-10 h-10 text-slate-300" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">No projects yet</h3>
            <p className="text-slate-500 mb-6 max-w-sm mx-auto">
              Create a project to break it down into smaller, manageable tasks.
            </p>
            <button 
              onClick={() => setShowAddAssignment(true)}
              className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl font-bold shadow-lg shadow-indigo-100"
            >
              Start Your First Project
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

import { ClipboardList } from 'lucide-react';
