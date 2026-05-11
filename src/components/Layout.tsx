import React from 'react';
import { 
  LayoutDashboard, 
  BookOpen, 
  ClipboardList, 
  Calendar as CalendarIcon, 
  Layers, 
  Settings,
  LogOut,
  ChevronRight,
  Plus,
  Clock,
  Archive,
  BarChart3
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { auth } from '@/src/lib/firebase';
import { cn } from '@/src/lib/utils';

interface NavItemProps {
  icon: React.ElementType;
  label: string;
  active?: boolean;
  onClick: () => void;
  collapsed?: boolean;
}

const NavItem = ({ icon: Icon, label, active, onClick, collapsed }: NavItemProps) => (
  <button
    onClick={onClick}
    className={cn(
      "w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-200 group",
      active 
        ? "bg-natural-olive text-white shadow-lg shadow-natural-olive/20" 
        : "text-natural-muted hover:bg-natural-bg/50 hover:text-natural-text"
    )}
  >
    <Icon className={cn("w-5 h-5", active ? "text-white" : "text-natural-muted group-hover:text-natural-olive")} />
    {!collapsed && <span className="text-sm font-medium">{label}</span>}
  </button>
);

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  user: any;
}

export function Sidebar({ activeTab, setActiveTab, user }: SidebarProps) {
  const [collapsed, setCollapsed] = React.useState(false);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'notes', label: 'Notes', icon: BookOpen },
    { id: 'tasks', label: 'Assignments', icon: ClipboardList },
    { id: 'calendar', label: 'Calendar', icon: CalendarIcon },
    { id: 'flashcards', label: 'Flashcards', icon: Layers },
    { id: 'focus', label: 'Focus phase', icon: Clock },
    { id: 'resources', label: 'Vault', icon: Archive },
    { id: 'insights', label: 'Insights', icon: BarChart3 },
  ];

  return (
    <aside 
      className={cn(
        "h-[calc(100vh-32px)] bg-natural-sidebar rounded-[32px] border border-natural-border flex flex-col transition-all duration-300 ease-in-out m-4 shadow-sm",
        collapsed ? "w-20" : "w-64"
      )}
    >
      <div className="p-8 flex items-center gap-3">
        <div className="w-10 h-10 bg-natural-olive rounded-full flex items-center justify-center shrink-0 shadow-lg shadow-natural-olive/10">
          <BookOpen className="text-white w-5 h-5" />
        </div>
        {!collapsed && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col"
          >
            <h1 className="font-serif text-2xl font-bold tracking-tight text-natural-olive leading-none">Sapientia</h1>
            <span className="text-[10px] text-natural-muted font-bold tracking-widest uppercase mt-1">Lumina Hub</span>
          </motion.div>
        )}
      </div>

      <nav className="flex-1 px-4 py-2 space-y-2">
        {navItems.map((item) => (
          <NavItem
            key={item.id}
            icon={item.icon}
            label={item.label}
            active={activeTab === item.id}
            onClick={() => setActiveTab(item.id)}
            collapsed={collapsed}
          />
        ))}
      </nav>

      <div className="p-4 border-t border-natural-border/50">
        <div className="flex items-center gap-3 p-3 rounded-2xl bg-natural-bg border border-natural-border-soft">
          <div className="w-10 h-10 rounded-full bg-natural-peach overflow-hidden shadow-inner">
            <img 
              src={user?.photoURL || `https://ui-avatars.com/api/?name=${user?.displayName || 'User'}&background=D7A88F&color=fff`} 
              alt="Profile" 
              className="w-full h-full object-cover"
            />
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-natural-text truncate">
                {user?.displayName || 'Student'}
              </p>
              <p className="text-[10px] text-natural-muted uppercase tracking-wider truncate">
                Cloud Synced
              </p>
            </div>
          )}
          {!collapsed && (
            <button 
              onClick={() => auth.signOut()}
              className="p-1 hover:bg-white rounded-md text-slate-400 hover:text-red-500 transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}

export function Layout({ children, sidebar }: { children: React.ReactNode; sidebar: React.ReactNode }) {
  return (
    <div className="flex h-screen bg-natural-bg overflow-hidden">
      {sidebar}
      <main className="flex-1 overflow-auto p-10 relative">
        <AnimatePresence mode="wait">
          <motion.div
            key={window.location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="max-w-6xl mx-auto h-full"
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
