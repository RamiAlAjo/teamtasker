export type ThemeName = 'light' | 'dark' | 'sunset' | 'ocean' | 'forest' | 'lavender' | 'rose' | 'midnight';

export interface Theme {
  name: ThemeName;
  label: string;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    surface: string;
    surfaceHover: string;
    text: string;
    textSecondary: string;
    border: string;
    gradient: string;
  };
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: 'owner' | 'leader' | 'member';
  status?: 'online' | 'offline' | 'away';
}

export interface Workspace {
  id: string;
  name: string;
  emoji: string;
  color: string;
  members: User[];
  createdAt: Date;
}

export interface Comment {
  id: string;
  userId: string;
  content: string;
  createdAt: Date;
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
  status: 'todo' | 'in-progress' | 'done';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  assignees: User[];
  dueDate?: Date;
  tags: string[];
  workspaceId: string;
  createdAt: Date;
  subtasks: Subtask[];
  comments: Comment[];
  attachments?: number;
}

export interface Notification {
  id: string;
  type: 'task' | 'mention' | 'invite' | 'comment' | 'deadline';
  title: string;
  message: string;
  read: boolean;
  createdAt: Date;
}

export type ViewMode = 'board' | 'list' | 'calendar' | 'timeline';
