import { Timestamp } from 'firebase/firestore';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string | null;
  photoURL: string | null;
  createdAt: Timestamp;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  ownerId: string;
  folderId?: string;
  sharedWith: string[];
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface Assignment {
  id: string;
  title: string;
  description: string;
  deadline: Timestamp;
  status: 'todo' | 'in-progress' | 'completed';
  ownerId: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface Task {
  id: string;
  title: string;
  completed: boolean;
  assignmentId?: string;
  ownerId: string;
  createdAt: Timestamp;
}

export interface FlashcardSet {
  id: string;
  title: string;
  subject: string;
  ownerId: string;
  createdAt: Timestamp;
}

export interface Flashcard {
  id: string;
  front: string;
  back: string;
  setId: string;
  ownerId: string;
  createdAt: Timestamp;
}
