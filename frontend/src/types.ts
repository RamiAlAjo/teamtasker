// types.ts - TypeScript type definitions for TeamTasker
// This file contains all the interface definitions used throughout the application
// for type safety and better development experience.

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: 'owner' | 'leader' | 'member';
  status: 'online' | 'away' | 'offline';
  joinedAt: string;
}

export interface Workspace {
  id: string;
  name: string;
  emoji: string;
  members: User[];
  tasksCount: number;
  color: string;
}

export interface Comment {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  content: string;
  createdAt: string;
  reactions: { emoji: string; count: number; users: string[] }[];
}

export interface Attachment {
  id: string;
  name: string;
  type: 'image' | 'document' | 'video' | 'other';
  size: string;
  url: string;
  uploadedBy: string;
  uploadedAt: string;
}

export interface TimeEntry {
  id: string;
  userId: string;
  userName: string;
  duration: number; // in minutes
  description: string;
  date: string;
}

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: 'todo' | 'in-progress' | 'review' | 'done';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  assignees: User[];
  dueDate: string;
  tags: string[];
  subtasks: Subtask[];
  attachments: Attachment[];
  comments: Comment[];
  timeEntries: TimeEntry[];
  totalTimeSpent: number;
  createdAt: string;
  updatedAt: string;
  isStarred: boolean;
  isRecurring: boolean;
  recurringPattern?: 'daily' | 'weekly' | 'monthly';
  dependencies: string[];
}

export interface Activity {
  id: string;
  type: 'task_created' | 'task_completed' | 'task_assigned' | 'comment_added' | 'member_joined' | 'file_uploaded' | 'task_moved';
  userId: string;
  userName: string;
  userAvatar: string;
  taskId?: string;
  taskTitle?: string;
  description: string;
  timestamp: string;
}

export interface Notification {
  id: string;
  type: 'mention' | 'assignment' | 'comment' | 'due_soon' | 'overdue' | 'invitation';
  title: string;
  message: string;
  read: boolean;
  timestamp: string;
  actionUrl?: string;
}

export interface Message {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  content: string;
  timestamp: string;
  isOwn: boolean;
}

export type Theme = 'ocean' | 'purple' | 'emerald' | 'sunset' | 'rose' | 'cyan' | 'ruby' | 'golden';
export type ViewMode = 'board' | 'list' | 'calendar' | 'timeline' | 'analytics';
export type TabView = 'tasks' | 'files' | 'team' | 'activity' | 'messages' | 'settings';
