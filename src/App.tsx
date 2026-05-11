/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from './lib/firebase';
import { Sidebar, Layout } from './components/Layout';
import { Auth } from './components/Auth';
import { Dashboard } from './components/Dashboard';
import { Notes } from './components/Notes';
import { Tasks } from './components/Tasks';
import { Calendar } from './components/Calendar';
import { Flashcards } from './components/Flashcards';
import { Focus } from './components/Focus';
import { Resources } from './components/Resources';
import { Insights } from './components/Insights';
import { Loader2 } from 'lucide-react';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        // Sync user profile to Firestore
        const userDocRef = doc(db, 'users', currentUser.uid);
        const userDoc = await getDoc(userDocRef);
        if (!userDoc.exists()) {
          await setDoc(userDocRef, {
            uid: currentUser.uid,
            email: currentUser.email,
            displayName: currentUser.displayName,
            photoURL: currentUser.photoURL,
            createdAt: serverTimestamp()
          });
        }
      }
      setLoading(false);
    });
    return () => unsub();
  }, []);

  if (loading) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-slate-50 gap-4">
        <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
        <p className="text-slate-400 font-medium animate-pulse">Igniting your Study Hub...</p>
      </div>
    );
  }

  if (!user) {
    return <Auth />;
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard user={user} />;
      case 'notes': return <Notes user={user} />;
      case 'tasks':
      case 'assignments': return <Tasks user={user} />;
      case 'calendar': return <Calendar user={user} />;
      case 'flashcards': return <Flashcards user={user} />;
      case 'focus': return <Focus user={user} />;
      case 'resources': return <Resources user={user} />;
      case 'insights': return <Insights user={user} />;
      default: return <Dashboard user={user} />;
    }
  };

  return (
    <Layout 
      sidebar={
        <Sidebar 
          activeTab={activeTab} 
          setActiveTab={setActiveTab} 
          user={user} 
        />
      }
    >
      {renderContent()}
    </Layout>
  );
}
