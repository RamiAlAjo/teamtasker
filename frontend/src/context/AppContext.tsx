// AppContext.tsx - Global state management for TeamTasker application
// This context provides centralized state management for authentication, tasks,
// workspaces, theming, notifications, and all other application data.
// It uses React Context API to share state across all components without prop drilling.

import React, { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import type { User, Task, Workspace, Notification, Message, Activity, Theme, ViewMode, TabView } from '../types';
import { teamMembers, workspaces, activities, notifications, messages } from '../data/mockData';
import { authAPI, tasksAPI } from '../api';

interface ThemeConfig {
  name: Theme;
  label: string;
  primary: string;
  secondary: string;
}

const themeConfigs: ThemeConfig[] = [
  { name: 'ocean', label: 'Ocean', primary: '#3b82f6', secondary: '#0ea5e9' },
  { name: 'purple', label: 'Purple', primary: '#8b5cf6', secondary: '#a855f7' },
  { name: 'emerald', label: 'Emerald', primary: '#10b981', secondary: '#14b8a6' },
  { name: 'sunset', label: 'Sunset', primary: '#f97316', secondary: '#f59e0b' },
  { name: 'rose', label: 'Rose', primary: '#f43f5e', secondary: '#ec4899' },
  { name: 'cyan', label: 'Cyan', primary: '#06b6d4', secondary: '#0891b2' },
  { name: 'ruby', label: 'Ruby', primary: '#dc2626', secondary: '#ef4444' },
  { name: 'golden', label: 'Golden', primary: '#eab308', secondary: '#f59e0b' },
];

interface AppContextType {
  // Auth
  isAuthenticated: boolean;
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  
  // Theme
  theme: Theme;
  setTheme: (theme: Theme) => void;
  darkMode: boolean;
  setDarkMode: (dark: boolean) => void;
  themeConfigs: ThemeConfig[];
  currentThemeConfig: ThemeConfig;
  
  // Workspace
  workspaces: Workspace[];
  currentWorkspace: Workspace;
  setCurrentWorkspace: (ws: Workspace) => void;
  
  // Tasks
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'comments' | 'attachments' | 'timeEntries' | 'totalTimeSpent'>) => Promise<void>;
  updateTask: (taskId: string, updates: Partial<Task>) => void;
  deleteTask: (taskId: string) => void;
  moveTask: (taskId: string, newStatus: Task['status']) => void;
  toggleTaskStar: (taskId: string) => void;
  
  // Team
  teamMembers: User[];
  inviteMember: (email: string, role: User['role']) => void;
  removeMember: (userId: string) => void;
  updateMemberRole: (userId: string, role: User['role']) => void;
  
  // Activity & Notifications
  activities: Activity[];
  notifications: Notification[];
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  
  // Messages
  messages: Message[];
  sendMessage: (content: string) => void;
  
  // UI State
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
  tabView: TabView;
  setTabView: (tab: TabView) => void;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  filterPriority: string;
  setFilterPriority: (priority: string) => void;
  filterAssignee: string;
  setFilterAssignee: (assignee: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Auth state
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return !!localStorage.getItem('token');
  });
  const [user, setUser] = useState<User | null>(null);

  // Load user on mount if token exists
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      Promise.all([authAPI.getUser(), tasksAPI.getTasks()])
        .then(([userResponse, tasksResponse]) => {
          setUser(userResponse.data);
          setTasks(normalizeTasks(tasksResponse.data));
          setIsAuthenticated(true);
        })
        .catch(() => {
          localStorage.removeItem('token');
          setUser(null);
          setTasks([]);
          setIsAuthenticated(false);
        });
    }
  }, []);

  // Theme state
  const [theme, setThemeState] = useState<Theme>(() => {
    return (localStorage.getItem('theme') as Theme) || 'ocean';
  });
  const [darkMode, setDarkModeState] = useState(() => {
    return localStorage.getItem('darkMode') === 'true';
  });

  // Workspace state
  const [allWorkspaces] = useState<Workspace[]>(workspaces);
  const [currentWorkspace, setCurrentWorkspace] = useState<Workspace>(workspaces[0]);

  // Tasks state
  const [tasks, setTasks] = useState<Task[]>([]);

  // Team state
  const [team, setTeam] = useState<User[]>(teamMembers);

  // Activity & Notifications
  const [activityList, setActivityList] = useState<Activity[]>(activities);
  const [notificationList, setNotificationList] = useState<Notification[]>(notifications);

  // Messages
  const [messageList, setMessageList] = useState<Message[]>(messages);

  // UI State
  const [viewMode, setViewMode] = useState<ViewMode>('board');
  const [tabView, setTabView] = useState<TabView>('tasks');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterPriority, setFilterPriority] = useState('all');
  const [filterAssignee, setFilterAssignee] = useState('all');

  // Theme effects
  useEffect(() => {
    localStorage.setItem('theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('darkMode', String(darkMode));
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const setTheme = (t: Theme) => setThemeState(t);
  const setDarkMode = (d: boolean) => setDarkModeState(d);

  const currentThemeConfig = themeConfigs.find(t => t.name === theme) || themeConfigs[0];

  const normalizeTask = (task: any): Task => ({
    ...task,
    dueDate: task.due_date ?? task.dueDate ?? '',
    tags: task.tags ?? [],
    subtasks: task.subtasks ?? [],
    attachments: task.attachments ?? [],
    comments: task.comments ?? [],
    timeEntries: task.time_entries ?? task.timeEntries ?? [],
    totalTimeSpent: task.total_time_spent ?? task.totalTimeSpent ?? 0,
    isStarred: task.is_starred ?? task.isStarred ?? false,
    isRecurring: task.is_recurring ?? task.isRecurring ?? false,
    recurringPattern: task.recurring_pattern ?? task.recurringPattern,
    dependencies: task.dependencies ?? [],
    createdAt: task.created_at ?? task.createdAt ?? new Date().toISOString().split('T')[0],
    updatedAt: task.updated_at ?? task.updatedAt ?? new Date().toISOString().split('T')[0],
  });

  const normalizeTasks = (tasks: any[]): Task[] => tasks.map(normalizeTask);

  // Auth functions
  const login = async (email: string, password: string) => {
    const response = await authAPI.login({ email, password });
    const { token, user: userData } = response.data;
    localStorage.setItem('token', token);
    setUser(userData);
    const tasksResponse = await tasksAPI.getTasks();
    setTasks(normalizeTasks(tasksResponse.data));
    setIsAuthenticated(true);
  };

  const register = async (name: string, email: string, password: string) => {
    const response = await authAPI.register({ name, email, password });
    const { token, user: userData } = response.data;
    localStorage.setItem('token', token);
    setUser(userData);
    const tasksResponse = await tasksAPI.getTasks();
    setTasks(normalizeTasks(tasksResponse.data));
    setIsAuthenticated(true);
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setTasks([]);
    setIsAuthenticated(false);
  };

  // Task functions
  const addTask = async (taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'comments' | 'attachments' | 'timeEntries' | 'totalTimeSpent'>) => {
    const response = await tasksAPI.createTask({
      ...taskData,
      comments: [],
      attachments: [],
      time_entries: [],
      total_time_spent: 0,
      dependencies: taskData.dependencies || [],
    });
    const newTask: Task = normalizeTask(response.data);
    setTasks(prev => [...prev, newTask]);

    const newActivity: Activity = {
      id: `act-${Date.now()}`,
      type: 'task_created',
      userId: user?.id || '',
      userName: user?.name || '',
      userAvatar: user?.avatar || '',
      taskId: newTask.id,
      taskTitle: newTask.title,
      description: 'created',
      timestamp: new Date().toISOString(),
    };
    setActivityList(prev => [newActivity, ...prev]);
  };

  const updateTask = (taskId: string, updates: Partial<Task>) => {
    setTasks(prev => prev.map(task => 
      task.id === taskId ? { ...task, ...updates, updatedAt: new Date().toISOString().split('T')[0] } : task
    ));
  };

  const deleteTask = (taskId: string) => {
    setTasks(prev => prev.filter(task => task.id !== taskId));
  };

  const moveTask = (taskId: string, newStatus: Task['status']) => {
    setTasks(prev => prev.map(task =>
      task.id === taskId ? { ...task, status: newStatus, updatedAt: new Date().toISOString().split('T')[0] } : task
    ));
    
    const task = tasks.find(t => t.id === taskId);
    if (task) {
      const statusLabels = { 'todo': 'To Do', 'in-progress': 'In Progress', 'review': 'Review', 'done': 'Done' };
      const newActivity: Activity = {
        id: `act-${Date.now()}`,
        type: 'task_moved',
        userId: user?.id || '',
        userName: user?.name || '',
        userAvatar: user?.avatar || '',
        taskId: task.id,
        taskTitle: task.title,
        description: `moved to ${statusLabels[newStatus]}`,
        timestamp: new Date().toISOString(),
      };
      setActivityList(prev => [newActivity, ...prev]);
    }
  };

  const toggleTaskStar = (taskId: string) => {
    setTasks(prev => prev.map(task =>
      task.id === taskId ? { ...task, isStarred: !task.isStarred } : task
    ));
  };

  // Team functions
  const inviteMember = (email: string, role: User['role']) => {
    const newMember: User = {
      id: `user-${Date.now()}`,
      name: email.split('@')[0],
      email,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`,
      role,
      status: 'offline',
      joinedAt: new Date().toISOString().split('T')[0],
    };
    setTeam(prev => [...prev, newMember]);
  };

  const removeMember = (userId: string) => {
    setTeam(prev => prev.filter(m => m.id !== userId));
  };

  const updateMemberRole = (userId: string, role: User['role']) => {
    setTeam(prev => prev.map(m => m.id === userId ? { ...m, role } : m));
  };

  // Notification functions
  const markNotificationRead = (id: string) => {
    setNotificationList(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const markAllNotificationsRead = () => {
    setNotificationList(prev => prev.map(n => ({ ...n, read: true })));
  };

  // Message functions
  const sendMessage = (content: string) => {
    const newMessage: Message = {
      id: `m-${Date.now()}`,
      userId: user?.id || '',
      userName: user?.name || '',
      userAvatar: user?.avatar || '',
      content,
      timestamp: new Date().toISOString(),
      isOwn: true,
    };
    setMessageList(prev => [...prev, newMessage]);
  };

  return (
    <AppContext.Provider value={{
      isAuthenticated,
      user,
      login,
      register,
      logout,
      theme,
      setTheme,
      darkMode,
      setDarkMode,
      themeConfigs,
      currentThemeConfig,
      workspaces: allWorkspaces,
      currentWorkspace,
      setCurrentWorkspace,
      tasks,
      setTasks,
      addTask,
      updateTask,
      deleteTask,
      moveTask,
      toggleTaskStar,
      teamMembers: team,
      inviteMember,
      removeMember,
      updateMemberRole,
      activities: activityList,
      notifications: notificationList,
      markNotificationRead,
      markAllNotificationsRead,
      messages: messageList,
      sendMessage,
      viewMode,
      setViewMode,
      tabView,
      setTabView,
      sidebarOpen,
      setSidebarOpen,
      searchQuery,
      setSearchQuery,
      filterPriority,
      setFilterPriority,
      filterAssignee,
      setFilterAssignee,
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
};
