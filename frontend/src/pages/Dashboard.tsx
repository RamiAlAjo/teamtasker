// Dashboard.tsx - Main dashboard component for TeamTasker
// This component renders the primary interface for task management,
// team collaboration, and workspace navigation.
// It integrates with the AppContext for state management and provides
// multiple views (board, list, calendar, analytics) for task visualization.

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import type { Task, User } from '../types';

const Dashboard: React.FC = () => {
  // Extract all necessary data and functions from the AppContext
  // This includes user info, theme settings, workspace data, tasks, team members,
  // notifications, messages, and UI state management functions
  const {
    user, logout, darkMode, setDarkMode, theme, setTheme, themeConfigs, currentThemeConfig,
    workspaces, currentWorkspace, setCurrentWorkspace,
    tasks, addTask, moveTask, toggleTaskStar, deleteTask,
    teamMembers, inviteMember, removeMember, updateMemberRole,
    activities, notifications, markNotificationRead, markAllNotificationsRead,
    messages, sendMessage,
    viewMode, setViewMode, tabView, setTabView,
    searchQuery, setSearchQuery, filterPriority, setFilterPriority, filterAssignee, setFilterAssignee,
  } = useApp();

  // Local state for UI modals and interactions
  // These control the visibility of various panels, menus, and modals throughout the dashboard
  const [showWorkspaceMenu, setShowWorkspaceMenu] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showThemePanel, setShowThemePanel] = useState(false);
  const [showCreateTask, setShowCreateTask] = useState(false);
  const [showTaskDetail, setShowTaskDetail] = useState<Task | null>(null);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [draggedTask, setDraggedTask] = useState<string | null>(null);
  const [newMessage, setNewMessage] = useState('');
  const [newComment, setNewComment] = useState('');

  // State for new task creation form
  // Holds the form data for creating a new task with default values
  const [newTask, setNewTask] = useState({
    title: '', description: '', priority: 'medium' as Task['priority'],
    status: 'todo' as Task['status'], dueDate: '', tags: '',
  });

  // State for team member invitation form
  // Stores email and role for inviting new team members
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<User['role']>('member');

  // Filter tasks based on search query, priority, and assignee
  // This creates a filtered list of tasks that match the current filter criteria
  // Used across different view modes (board, list, calendar, analytics)
  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesPriority = filterPriority === 'all' || task.priority === filterPriority;
    const matchesAssignee = filterAssignee === 'all' || task.assignees.some(a => a.id === filterAssignee);
    return matchesSearch && matchesPriority && matchesAssignee;
  });

  // Group filtered tasks by their status for the kanban board view
  // This creates separate arrays for each status column (todo, in-progress, review, done)
  const tasksByStatus = {
    todo: filteredTasks.filter(t => t.status === 'todo'),
    'in-progress': filteredTasks.filter(t => t.status === 'in-progress'),
    review: filteredTasks.filter(t => t.status === 'review'),
    done: filteredTasks.filter(t => t.status === 'done'),
  };

  // Calculate overall task completion statistics
  // Used to display progress bars and completion percentages in the dashboard
  const completedTasks = tasks.filter(t => t.status === 'done').length;
  const progressPercent = tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0;
  const unreadNotifications = notifications.filter(n => !n.read).length;

  // Drag and drop handlers for task movement between status columns
  // These functions manage the drag state and update task status when dropped
  const handleDragStart = (taskId: string) => setDraggedTask(taskId);
  const handleDragEnd = () => setDraggedTask(null);
  const handleDrop = (status: Task['status']) => {
    if (draggedTask) {
      moveTask(draggedTask, status);
      setDraggedTask(null);
    }
  };

  // Handle creation of new tasks from the form data
  // Validates required fields, processes tags, assigns default assignee,
  // and resets form after successful creation
  const handleCreateTask = () => {
    if (!newTask.title.trim()) return;
    addTask({
      title: newTask.title,
      description: newTask.description,
      priority: newTask.priority,
      status: newTask.status,
      dueDate: newTask.dueDate || new Date().toISOString().split('T')[0],
      tags: newTask.tags.split(',').map(t => t.trim()).filter(Boolean),
      assignees: [teamMembers[0]],
      subtasks: [],
      isStarred: false,
      isRecurring: false,
      dependencies: [],
    });
    setNewTask({ title: '', description: '', priority: 'medium', status: 'todo', dueDate: '', tags: '' });
    setShowCreateTask(false);
  };

  // Configuration objects for styling different priority levels and task statuses
  // These define colors, backgrounds, and icons used throughout the UI
  const priorityConfig = {
    low: { bg: 'bg-slate-100 dark:bg-slate-800', text: 'text-slate-600 dark:text-slate-400', dot: 'bg-slate-400' },
    medium: { bg: 'bg-blue-100 dark:bg-blue-900/30', text: 'text-blue-600 dark:text-blue-400', dot: 'bg-blue-500' },
    high: { bg: 'bg-amber-100 dark:bg-amber-900/30', text: 'text-amber-600 dark:text-amber-400', dot: 'bg-amber-500' },
    urgent: { bg: 'bg-red-100 dark:bg-red-900/30', text: 'text-red-600 dark:text-red-400', dot: 'bg-red-500' },
  };

  const statusConfig = {
    todo: { label: 'To Do', color: 'bg-slate-500', icon: '📋' },
    'in-progress': { label: 'In Progress', color: 'bg-blue-500', icon: '🔄' },
    review: { label: 'In Review', color: 'bg-purple-500', icon: '👀' },
    done: { label: 'Done', color: 'bg-green-500', icon: '✅' },
  };

  // Utility function to format timestamps into relative time strings
  // Converts absolute timestamps to human-readable "time ago" format
  // Used for displaying notification timestamps and activity times
  const getTimeAgo = (timestamp: string) => {
    const now = new Date();
    const date = new Date(timestamp);
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays}d ago`;
  };

  // TaskCard Component - Renders individual task cards for the kanban board
  // Handles drag-and-drop, task details display, starring, and visual styling
  // Includes task metadata like priority, tags, assignees, and subtasks
  const TaskCard: React.FC<{ task: Task }> = ({ task }) => (
    <div
      draggable
      onDragStart={() => handleDragStart(task.id)}
      onDragEnd={handleDragEnd}
      onClick={() => setShowTaskDetail(task)}
      className={`group p-4 rounded-2xl border cursor-pointer transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5 ${
        darkMode 
          ? 'bg-gray-800/80 border-gray-700/50 hover:border-gray-600' 
          : 'bg-white border-gray-200 hover:border-gray-300'
      } ${draggedTask === task.id ? 'opacity-50 scale-95' : ''}`}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className={`px-2.5 py-1 rounded-lg text-xs font-medium ${priorityConfig[task.priority].bg} ${priorityConfig[task.priority].text}`}>
          {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={(e) => { e.stopPropagation(); toggleTaskStar(task.id); }}
            className={`p-1.5 rounded-lg transition-colors ${
              task.isStarred 
                ? 'text-yellow-500' 
                : darkMode ? 'text-gray-500 hover:text-gray-300' : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            {task.isStarred ? '★' : '☆'}
          </button>
        </div>
      </div>

      {/* Title */}
      <h4 className={`font-semibold mb-2 line-clamp-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
        {task.title}
      </h4>

      {/* Description */}
      {task.description && (
        <p className={`text-sm mb-3 line-clamp-2 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
          {task.description}
        </p>
      )}

      {/* Tags */}
      {task.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-3">
          {task.tags.slice(0, 3).map((tag, i) => (
            <span
              key={i}
              className={`px-2 py-0.5 rounded-md text-xs ${
                darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'
              }`}
            >
              {tag}
            </span>
          ))}
          {task.tags.length > 3 && (
            <span className={`px-2 py-0.5 rounded-md text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
              +{task.tags.length - 3}
            </span>
          )}
        </div>
      )}

      {/* Subtasks Progress */}
      {task.subtasks.length > 0 && (
        <div className="mb-3">
          <div className="flex items-center justify-between mb-1">
            <span className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
              Subtasks
            </span>
            <span className={`text-xs font-medium ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
              {task.subtasks.filter(s => s.completed).length}/{task.subtasks.length}
            </span>
          </div>
          <div className={`h-1.5 rounded-full ${darkMode ? 'bg-gray-700' : 'bg-gray-100'}`}>
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: `${(task.subtasks.filter(s => s.completed).length / task.subtasks.length) * 100}%`,
                background: `linear-gradient(135deg, ${currentThemeConfig.primary}, ${currentThemeConfig.secondary})`
              }}
            />
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between pt-2 border-t border-dashed dark:border-gray-700">
        {/* Assignees */}
        <div className="flex -space-x-2">
          {task.assignees.slice(0, 3).map((assignee, i) => (
            <img
              key={i}
              src={assignee.avatar}
              alt={assignee.name}
              className="w-7 h-7 rounded-full border-2 dark:border-gray-800 border-white"
              title={assignee.name}
            />
          ))}
          {task.assignees.length > 3 && (
            <div className={`w-7 h-7 rounded-full border-2 flex items-center justify-center text-xs font-medium ${
              darkMode ? 'bg-gray-700 border-gray-800 text-gray-300' : 'bg-gray-100 border-white text-gray-600'
            }`}>
              +{task.assignees.length - 3}
            </div>
          )}
        </div>

        {/* Meta */}
        <div className="flex items-center gap-3">
          {task.comments.length > 0 && (
            <span className={`flex items-center gap-1 text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
              💬 {task.comments.length}
            </span>
          )}
          {task.attachments.length > 0 && (
            <span className={`flex items-center gap-1 text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
              📎 {task.attachments.length}
            </span>
          )}
          {task.dueDate && (
            <span className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
              📅 {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            </span>
          )}
        </div>
      </div>
    </div>
  );

  // Main dashboard layout with responsive navigation and content areas
  // The layout adapts between light/dark themes and includes sticky navigation
  return (
    <div className={`min-h-screen transition-colors duration-300 ${darkMode ? 'bg-gray-950' : 'bg-slate-50'}`}>
      {/* Top Navigation Bar - Contains workspace selector, tabs, search, theme, notifications, and user menu */}
      <nav className={`sticky top-0 z-40 backdrop-blur-xl border-b ${
        darkMode ? 'bg-gray-950/80 border-gray-800' : 'bg-white/80 border-gray-200'
      }`}>
        <div className="max-w-[1600px] mx-auto px-4 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Left */}
            <div className="flex items-center gap-4">
              {/* Logo */}
              <div className="flex items-center gap-3">
                <div 
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-bold shadow-lg"
                  style={{ background: `linear-gradient(135deg, ${currentThemeConfig.primary}, ${currentThemeConfig.secondary})` }}
                >
                  T
                </div>
                <span className={`text-lg font-bold hidden sm:block ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                  TeamTasker
                </span>
              </div>

              {/* Workspace Selector */}
              <div className="relative ml-4">
                <button
                  onClick={() => setShowWorkspaceMenu(!showWorkspaceMenu)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl transition-all ${
                    darkMode ? 'hover:bg-gray-800' : 'hover:bg-gray-100'
                  }`}
                >
                  <span className="text-xl">{currentWorkspace.emoji}</span>
                  <span className={`font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                    {currentWorkspace.name}
                  </span>
                  <svg className={`w-4 h-4 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {showWorkspaceMenu && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setShowWorkspaceMenu(false)} />
                    <div className={`absolute left-0 top-12 z-50 w-72 rounded-2xl shadow-2xl border overflow-hidden ${
                      darkMode ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'
                    }`}>
                      <div className={`px-4 py-3 border-b ${darkMode ? 'border-gray-800' : 'border-gray-100'}`}>
                        <p className={`text-xs font-semibold uppercase tracking-wider ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                          Workspaces
                        </p>
                      </div>
                      <div className="p-2 max-h-80 overflow-y-auto">
                        {workspaces.map(ws => (
                          <button
                            key={ws.id}
                            onClick={() => { setCurrentWorkspace(ws); setShowWorkspaceMenu(false); }}
                            className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${
                              currentWorkspace.id === ws.id
                                ? darkMode ? 'bg-gray-800' : 'bg-gray-100'
                                : darkMode ? 'hover:bg-gray-800/50' : 'hover:bg-gray-50'
                            }`}
                          >
                            <span className="text-2xl">{ws.emoji}</span>
                            <div className="flex-1 text-left">
                              <p className={`font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>{ws.name}</p>
                              <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                                {ws.members.length} members • {ws.tasksCount} tasks
                              </p>
                            </div>
                            {currentWorkspace.id === ws.id && (
                              <div className="w-2 h-2 rounded-full" style={{ background: currentThemeConfig.primary }} />
                            )}
                          </button>
                        ))}
                      </div>
                      <div className={`p-2 border-t ${darkMode ? 'border-gray-800' : 'border-gray-100'}`}>
                        <button className={`w-full flex items-center gap-2 p-3 rounded-xl transition-all ${
                          darkMode ? 'hover:bg-gray-800 text-gray-400' : 'hover:bg-gray-50 text-gray-500'
                        }`}>
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                          </svg>
                          <span className="font-medium">Create Workspace</span>
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Center - Tabs */}
            <div className={`hidden lg:flex items-center rounded-xl p-1 ${darkMode ? 'bg-gray-900' : 'bg-gray-100'}`}>
              {[
                { id: 'tasks', label: 'Tasks', icon: '📋' },
                { id: 'files', label: 'Files', icon: '📁' },
                { id: 'team', label: 'Team', icon: '👥' },
                { id: 'activity', label: 'Activity', icon: '📊' },
                { id: 'messages', label: 'Messages', icon: '💬' },
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setTabView(tab.id as typeof tabView)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    tabView === tab.id
                      ? 'text-white shadow-lg'
                      : darkMode ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-gray-900'
                  }`}
                  style={tabView === tab.id ? { background: `linear-gradient(135deg, ${currentThemeConfig.primary}, ${currentThemeConfig.secondary})` } : {}}
                >
                  <span>{tab.icon}</span>
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>

            {/* Right */}
            <div className="flex items-center gap-2">
              {/* Search */}
              <button
                onClick={() => setShowSearch(true)}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl transition-all ${
                  darkMode ? 'bg-gray-800 hover:bg-gray-750 text-gray-400' : 'bg-gray-100 hover:bg-gray-200 text-gray-500'
                }`}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <span className="text-sm hidden sm:inline">Search...</span>
                <kbd className={`hidden sm:inline px-1.5 py-0.5 rounded text-xs ${
                  darkMode ? 'bg-gray-700 text-gray-400' : 'bg-white text-gray-400'
                }`}>⌘K</kbd>
              </button>

              {/* Theme */}
              <div className="relative">
                <button
                  onClick={() => setShowThemePanel(!showThemePanel)}
                  className={`p-2.5 rounded-xl transition-all ${
                    darkMode ? 'hover:bg-gray-800' : 'hover:bg-gray-100'
                  }`}
                >
                  <div 
                    className="w-5 h-5 rounded-full"
                    style={{ background: `linear-gradient(135deg, ${currentThemeConfig.primary}, ${currentThemeConfig.secondary})` }}
                  />
                </button>

                {showThemePanel && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setShowThemePanel(false)} />
                    <div className={`absolute right-0 top-12 z-50 w-64 rounded-2xl shadow-2xl border overflow-hidden ${
                      darkMode ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'
                    }`}>
                      {/* Dark Mode Toggle */}
                      <div className={`p-4 border-b ${darkMode ? 'border-gray-800' : 'border-gray-100'}`}>
                        <div className="flex items-center justify-between">
                          <span className={`font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>Dark Mode</span>
                          <button
                            onClick={() => setDarkMode(!darkMode)}
                            className={`relative w-12 h-6 rounded-full transition-colors ${
                              darkMode ? 'bg-gray-700' : 'bg-gray-200'
                            }`}
                            style={darkMode ? { background: `linear-gradient(135deg, ${currentThemeConfig.primary}, ${currentThemeConfig.secondary})` } : {}}
                          >
                            <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-transform ${
                              darkMode ? 'translate-x-7' : 'translate-x-1'
                            }`} />
                          </button>
                        </div>
                      </div>
                      {/* Color Themes */}
                      <div className="p-4">
                        <p className={`text-xs font-semibold uppercase tracking-wider mb-3 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                          Color Theme
                        </p>
                        <div className="grid grid-cols-4 gap-2">
                          {themeConfigs.map((t) => (
                            <button
                              key={t.name}
                              onClick={() => setTheme(t.name)}
                              className={`w-10 h-10 rounded-xl transition-transform hover:scale-110 ${
                                theme === t.name ? 'ring-2 ring-white ring-offset-2 ring-offset-transparent' : ''
                              }`}
                              style={{ background: `linear-gradient(135deg, ${t.primary}, ${t.secondary})` }}
                              title={t.label}
                            >
                              {theme === t.name && (
                                <svg className="w-4 h-4 mx-auto text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                </svg>
                              )}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* Notifications */}
              <div className="relative">
                <button
                  onClick={() => setShowNotifications(!showNotifications)}
                  className={`relative p-2.5 rounded-xl transition-all ${
                    darkMode ? 'hover:bg-gray-800 text-gray-400' : 'hover:bg-gray-100 text-gray-500'
                  }`}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                  </svg>
                  {unreadNotifications > 0 && (
                    <span 
                      className="absolute -top-0.5 -right-0.5 w-5 h-5 rounded-full text-xs text-white flex items-center justify-center"
                      style={{ background: currentThemeConfig.primary }}
                    >
                      {unreadNotifications}
                    </span>
                  )}
                </button>

                {showNotifications && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setShowNotifications(false)} />
                    <div className={`absolute right-0 top-12 z-50 w-96 rounded-2xl shadow-2xl border overflow-hidden ${
                      darkMode ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'
                    }`}>
                      <div className={`flex items-center justify-between px-4 py-3 border-b ${darkMode ? 'border-gray-800' : 'border-gray-100'}`}>
                        <h3 className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Notifications</h3>
                        <button 
                          onClick={() => markAllNotificationsRead()}
                          className="text-sm font-medium"
                          style={{ color: currentThemeConfig.primary }}
                        >
                          Mark all read
                        </button>
                      </div>
                      <div className="max-h-96 overflow-y-auto">
                        {notifications.map(notif => (
                          <div
                            key={notif.id}
                            onClick={() => markNotificationRead(notif.id)}
                            className={`flex items-start gap-3 p-4 border-b transition-colors cursor-pointer ${
                              darkMode ? 'border-gray-800 hover:bg-gray-800/50' : 'border-gray-50 hover:bg-gray-50'
                            } ${!notif.read ? (darkMode ? 'bg-gray-800/30' : 'bg-blue-50/50') : ''}`}
                          >
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg ${
                              darkMode ? 'bg-gray-800' : 'bg-gray-100'
                            }`}>
                              {notif.type === 'mention' && '💬'}
                              {notif.type === 'assignment' && '📋'}
                              {notif.type === 'comment' && '💭'}
                              {notif.type === 'due_soon' && '⏰'}
                              {notif.type === 'overdue' && '🚨'}
                              {notif.type === 'invitation' && '✉️'}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className={`font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>{notif.title}</p>
                              <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{notif.message}</p>
                              <p className={`text-xs mt-1 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>{getTimeAgo(notif.timestamp)}</p>
                            </div>
                            {!notif.read && (
                              <div className="w-2 h-2 rounded-full" style={{ background: currentThemeConfig.primary }} />
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* User Menu */}
              <div className="relative">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className={`flex items-center gap-2 p-1.5 rounded-xl transition-all ${
                    darkMode ? 'hover:bg-gray-800' : 'hover:bg-gray-100'
                  }`}
                >
                  <img
                    src={user?.avatar}
                    alt={user?.name}
                    className="w-8 h-8 rounded-full"
                  />
                </button>

                {showUserMenu && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setShowUserMenu(false)} />
                    <div className={`absolute right-0 top-12 z-50 w-64 rounded-2xl shadow-2xl border overflow-hidden ${
                      darkMode ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'
                    }`}>
                      <div className={`p-4 border-b ${darkMode ? 'border-gray-800' : 'border-gray-100'}`}>
                        <div className="flex items-center gap-3">
                          <img src={user?.avatar} alt={user?.name} className="w-12 h-12 rounded-full" />
                          <div>
                            <p className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{user?.name}</p>
                            <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{user?.email}</p>
                          </div>
                        </div>
                      </div>
                      <div className="p-2">
                        {[
                          { icon: '👤', label: 'Profile' },
                          { icon: '⚙️', label: 'Settings' },
                          { icon: '❓', label: 'Help & Support' },
                        ].map((item, i) => (
                          <button
                            key={i}
                            className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${
                              darkMode ? 'hover:bg-gray-800 text-gray-300' : 'hover:bg-gray-50 text-gray-700'
                            }`}
                          >
                            <span>{item.icon}</span>
                            <span>{item.label}</span>
                          </button>
                        ))}
                      </div>
                      <div className={`p-2 border-t ${darkMode ? 'border-gray-800' : 'border-gray-100'}`}>
                        <button
                          onClick={logout}
                          className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all text-red-500 ${
                            darkMode ? 'hover:bg-red-500/10' : 'hover:bg-red-50'
                          }`}
                        >
                          <span>🚪</span>
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content Area - Contains the primary dashboard content based on selected tab */}
      <main className="max-w-[1600px] mx-auto px-4 lg:px-8 py-6">
        {/* Tasks Tab - Main task management interface with multiple view modes */}
        {tabView === 'tasks' && (
          <>
            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
              <div>
                <h1 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                  Tasks
                </h1>
                <p className={`mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  {tasks.length} total • {completedTasks} completed • {progressPercent}% done
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {/* View Mode */}
                <div className={`flex rounded-xl p-1 ${darkMode ? 'bg-gray-800' : 'bg-gray-100'}`}>
                  {[
                    { id: 'board', icon: '▦', label: 'Board' },
                    { id: 'list', icon: '☰', label: 'List' },
                    { id: 'calendar', icon: '📅', label: 'Calendar' },
                    { id: 'analytics', icon: '📊', label: 'Analytics' },
                  ].map(v => (
                    <button
                      key={v.id}
                      onClick={() => setViewMode(v.id as typeof viewMode)}
                      className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                        viewMode === v.id
                          ? 'text-white'
                          : darkMode ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-gray-900'
                      }`}
                      style={viewMode === v.id ? { background: `linear-gradient(135deg, ${currentThemeConfig.primary}, ${currentThemeConfig.secondary})` } : {}}
                    >
                      <span className="mr-1.5">{v.icon}</span>
                      <span className="hidden sm:inline">{v.label}</span>
                    </button>
                  ))}
                </div>

                {/* Filters */}
                <select
                  value={filterPriority}
                  onChange={(e) => setFilterPriority(e.target.value)}
                  className={`px-3 py-2 rounded-xl border text-sm ${
                    darkMode 
                      ? 'bg-gray-800 border-gray-700 text-white' 
                      : 'bg-white border-gray-200 text-gray-700'
                  }`}
                >
                  <option value="all">All Priorities</option>
                  <option value="urgent">Urgent</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>

                <select
                  value={filterAssignee}
                  onChange={(e) => setFilterAssignee(e.target.value)}
                  className={`px-3 py-2 rounded-xl border text-sm ${
                    darkMode 
                      ? 'bg-gray-800 border-gray-700 text-white' 
                      : 'bg-white border-gray-200 text-gray-700'
                  }`}
                >
                  <option value="all">All Members</option>
                  {teamMembers.map(m => (
                    <option key={m.id} value={m.id}>{m.name}</option>
                  ))}
                </select>

                {/* Create Task */}
                <button
                  onClick={() => setShowCreateTask(true)}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-white font-medium shadow-lg hover:shadow-xl transition-all"
                  style={{ background: `linear-gradient(135deg, ${currentThemeConfig.primary}, ${currentThemeConfig.secondary})` }}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  <span className="hidden sm:inline">New Task</span>
                </button>
              </div>
            </div>

            {/* Progress Bar */}
            <div className={`mb-6 p-4 rounded-2xl ${darkMode ? 'bg-gray-900' : 'bg-white'} border ${darkMode ? 'border-gray-800' : 'border-gray-200'}`}>
              <div className="flex items-center justify-between mb-2">
                <span className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Sprint Progress</span>
                <span className={`text-sm font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{progressPercent}%</span>
              </div>
              <div className={`h-2 rounded-full ${darkMode ? 'bg-gray-800' : 'bg-gray-100'}`}>
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${progressPercent}%`,
                    background: `linear-gradient(135deg, ${currentThemeConfig.primary}, ${currentThemeConfig.secondary})`
                  }}
                />
              </div>
            </div>

            {/* Kanban Board View - Displays tasks in columns by status with drag-and-drop */}
            {viewMode === 'board' && (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                {(Object.keys(tasksByStatus) as Task['status'][]).map(status => (
                  <div
                    key={status}
                    className={`rounded-2xl p-4 ${darkMode ? 'bg-gray-900/50' : 'bg-gray-100/50'}`}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => handleDrop(status)}
                  >
                    {/* Column Header */}
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{statusConfig[status].icon}</span>
                        <h3 className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                          {statusConfig[status].label}
                        </h3>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                          darkMode ? 'bg-gray-800 text-gray-400' : 'bg-gray-200 text-gray-600'
                        }`}>
                          {tasksByStatus[status].length}
                        </span>
                      </div>
                      <button className={`p-1.5 rounded-lg transition-colors ${
                        darkMode ? 'hover:bg-gray-800 text-gray-500' : 'hover:bg-gray-200 text-gray-400'
                      }`}>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                      </button>
                    </div>

                    {/* Tasks */}
                    <div className="space-y-3">
                      {tasksByStatus[status].map(task => (
                        <TaskCard key={task.id} task={task} />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* List View */}
            {viewMode === 'list' && (
              <div className={`rounded-2xl border overflow-hidden ${darkMode ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}`}>
                <table className="w-full">
                  <thead className={darkMode ? 'bg-gray-800' : 'bg-gray-50'}>
                    <tr>
                      <th className={`px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Task</th>
                      <th className={`px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Status</th>
                      <th className={`px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Priority</th>
                      <th className={`px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Assignees</th>
                      <th className={`px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Due Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y dark:divide-gray-800">
                    {filteredTasks.map(task => (
                      <tr 
                        key={task.id} 
                        onClick={() => setShowTaskDetail(task)}
                        className={`cursor-pointer transition-colors ${darkMode ? 'hover:bg-gray-800/50' : 'hover:bg-gray-50'}`}
                      >
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            <button
                              onClick={(e) => { e.stopPropagation(); toggleTaskStar(task.id); }}
                              className={task.isStarred ? 'text-yellow-500' : darkMode ? 'text-gray-600' : 'text-gray-300'}
                            >
                              {task.isStarred ? '★' : '☆'}
                            </button>
                            <div>
                              <p className={`font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>{task.title}</p>
                              {task.tags.length > 0 && (
                                <div className="flex gap-1 mt-1">
                                  {task.tags.slice(0, 2).map((tag, i) => (
                                    <span key={i} className={`px-1.5 py-0.5 rounded text-xs ${darkMode ? 'bg-gray-800 text-gray-400' : 'bg-gray-100 text-gray-500'}`}>
                                      {tag}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium ${
                            darkMode ? 'bg-gray-800 text-gray-300' : 'bg-gray-100 text-gray-700'
                          }`}>
                            <div className={`w-1.5 h-1.5 rounded-full ${statusConfig[task.status].color}`} />
                            {statusConfig[task.status].label}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <span className={`px-2.5 py-1 rounded-lg text-xs font-medium ${priorityConfig[task.priority].bg} ${priorityConfig[task.priority].text}`}>
                            {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex -space-x-2">
                            {task.assignees.slice(0, 3).map((a, i) => (
                              <img key={i} src={a.avatar} alt={a.name} className="w-7 h-7 rounded-full border-2 dark:border-gray-900 border-white" title={a.name} />
                            ))}
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <span className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                            {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Calendar View */}
            {viewMode === 'calendar' && (
              <div className={`rounded-2xl border ${darkMode ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}`}>
                <div className="p-4 border-b dark:border-gray-800">
                  <h3 className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>December 2024</h3>
                </div>
                <div className="grid grid-cols-7 gap-px bg-gray-200 dark:bg-gray-800">
                  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                    <div key={day} className={`p-3 text-center text-xs font-semibold uppercase ${darkMode ? 'bg-gray-900 text-gray-400' : 'bg-gray-50 text-gray-500'}`}>
                      {day}
                    </div>
                  ))}
                  {[...Array(35)].map((_, i) => {
                    const day = i - 6 + 1;
                    const isValidDay = day > 0 && day <= 31;
                    const dateStr = isValidDay ? `2024-12-${String(day).padStart(2, '0')}` : '';
                    const dayTasks = filteredTasks.filter(t => t.dueDate === dateStr);
                    const isToday = day === 15;
                    
                    return (
                      <div 
                        key={i} 
                        className={`min-h-[100px] p-2 ${darkMode ? 'bg-gray-900' : 'bg-white'} ${!isValidDay ? 'opacity-30' : ''}`}
                      >
                        {isValidDay && (
                          <>
                            <span className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-sm font-medium ${
                              isToday 
                                ? 'text-white' 
                                : darkMode ? 'text-gray-300' : 'text-gray-700'
                            }`}
                            style={isToday ? { background: `linear-gradient(135deg, ${currentThemeConfig.primary}, ${currentThemeConfig.secondary})` } : {}}
                            >
                              {day}
                            </span>
                            <div className="mt-1 space-y-1">
                              {dayTasks.slice(0, 2).map(task => (
                                <div 
                                  key={task.id}
                                  onClick={() => setShowTaskDetail(task)}
                                  className={`px-2 py-1 rounded text-xs truncate cursor-pointer ${priorityConfig[task.priority].bg} ${priorityConfig[task.priority].text}`}
                                >
                                  {task.title}
                                </div>
                              ))}
                              {dayTasks.length > 2 && (
                                <div className={`px-2 py-1 text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                                  +{dayTasks.length - 2} more
                                </div>
                              )}
                            </div>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Analytics View - Shows task statistics, progress charts, and data visualizations */}
            {viewMode === 'analytics' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
                {/* Stats Cards */}
                {[
                  { label: 'Total Tasks', value: tasks.length, icon: '📋', color: currentThemeConfig.primary },
                  { label: 'In Progress', value: tasks.filter(t => t.status === 'in-progress').length, icon: '🔄', color: '#3b82f6' },
                  { label: 'Completed', value: completedTasks, icon: '✅', color: '#10b981' },
                  { label: 'Urgent', value: tasks.filter(t => t.priority === 'urgent').length, icon: '🚨', color: '#ef4444' },
                ].map((stat, i) => (
                  <div 
                    key={i}
                    className={`p-6 rounded-2xl border ${darkMode ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}`}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-3xl">{stat.icon}</span>
                      <div className="w-12 h-12 rounded-xl opacity-20" style={{ background: stat.color }} />
                    </div>
                    <p className={`text-3xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{stat.value}</p>
                    <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{stat.label}</p>
                  </div>
                ))}

                {/* Task Distribution */}
                <div className={`col-span-full lg:col-span-2 p-6 rounded-2xl border ${darkMode ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}`}>
                  <h3 className={`font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Task Distribution</h3>
                  <div className="space-y-4">
                    {(Object.keys(tasksByStatus) as Task['status'][]).map(status => {
                      const count = tasksByStatus[status].length;
                      const percent = tasks.length > 0 ? (count / tasks.length) * 100 : 0;
                      return (
                        <div key={status}>
                          <div className="flex items-center justify-between mb-1">
                            <span className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>{statusConfig[status].label}</span>
                            <span className={`text-sm font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>{count} ({Math.round(percent)}%)</span>
                          </div>
                          <div className={`h-2 rounded-full ${darkMode ? 'bg-gray-800' : 'bg-gray-100'}`}>
                            <div 
                              className={`h-full rounded-full ${statusConfig[status].color}`}
                              style={{ width: `${percent}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Priority Breakdown */}
                <div className={`col-span-full lg:col-span-2 p-6 rounded-2xl border ${darkMode ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}`}>
                  <h3 className={`font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Priority Breakdown</h3>
                  <div className="grid grid-cols-2 gap-4">
                    {(['urgent', 'high', 'medium', 'low'] as Task['priority'][]).map(priority => {
                      const count = tasks.filter(t => t.priority === priority).length;
                      return (
                        <div key={priority} className={`p-4 rounded-xl ${priorityConfig[priority].bg}`}>
                          <div className="flex items-center gap-2 mb-2">
                            <div className={`w-3 h-3 rounded-full ${priorityConfig[priority].dot}`} />
                            <span className={`text-sm font-medium ${priorityConfig[priority].text}`}>
                              {priority.charAt(0).toUpperCase() + priority.slice(1)}
                            </span>
                          </div>
                          <p className={`text-2xl font-bold ${priorityConfig[priority].text}`}>{count}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {/* Team Tab */}
        {tabView === 'team' && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Team</h1>
                <p className={`mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{teamMembers.length} members</p>
              </div>
              <button
                onClick={() => setShowInviteModal(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-white font-medium shadow-lg"
                style={{ background: `linear-gradient(135deg, ${currentThemeConfig.primary}, ${currentThemeConfig.secondary})` }}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                </svg>
                Invite Member
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {teamMembers.map(member => (
                <div 
                  key={member.id}
                  className={`p-6 rounded-2xl border transition-all hover:shadow-lg ${
                    darkMode ? 'bg-gray-900 border-gray-800 hover:border-gray-700' : 'bg-white border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-4">
                      <div className="relative">
                        <img src={member.avatar} alt={member.name} className="w-14 h-14 rounded-xl" />
                        <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 ${
                          darkMode ? 'border-gray-900' : 'border-white'
                        } ${member.status === 'online' ? 'bg-green-500' : member.status === 'away' ? 'bg-yellow-500' : 'bg-gray-400'}`} />
                      </div>
                      <div>
                        <h3 className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{member.name}</h3>
                        <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{member.email}</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className={`px-3 py-1 rounded-lg text-xs font-medium ${
                      member.role === 'owner' 
                        ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400'
                        : member.role === 'leader'
                        ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                        : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400'
                    }`}>
                      {member.role.charAt(0).toUpperCase() + member.role.slice(1)}
                    </span>
                    <div className="flex items-center gap-2">
                      {member.role !== 'owner' && (
                        <>
                          <select
                            value={member.role}
                            onChange={(e) => updateMemberRole(member.id, e.target.value as User['role'])}
                            className={`px-2 py-1 rounded-lg text-xs ${darkMode ? 'bg-gray-800 text-gray-300' : 'bg-gray-100 text-gray-700'}`}
                          >
                            <option value="leader">Leader</option>
                            <option value="member">Member</option>
                          </select>
                          <button
                            onClick={() => removeMember(member.id)}
                            className="p-1.5 rounded-lg text-red-500 hover:bg-red-100 dark:hover:bg-red-900/30"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Activity Tab */}
        {tabView === 'activity' && (
          <div>
            <h1 className={`text-2xl font-bold mb-6 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Activity</h1>
            <div className={`rounded-2xl border ${darkMode ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}`}>
              {activities.map((activity, i) => (
                <div 
                  key={activity.id}
                  className={`flex items-start gap-4 p-4 ${i !== activities.length - 1 ? 'border-b' : ''} ${darkMode ? 'border-gray-800' : 'border-gray-100'}`}
                >
                  <img src={activity.userAvatar} alt={activity.userName} className="w-10 h-10 rounded-full" />
                  <div className="flex-1">
                    <p className={darkMode ? 'text-gray-300' : 'text-gray-700'}>
                      <span className="font-semibold">{activity.userName}</span>{' '}
                      {activity.description}{' '}
                      {activity.taskTitle && (
                        <span className="font-medium" style={{ color: currentThemeConfig.primary }}>{activity.taskTitle}</span>
                      )}
                    </p>
                    <p className={`text-sm mt-1 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                      {getTimeAgo(activity.timestamp)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Messages Tab */}
        {tabView === 'messages' && (
          <div className="h-[calc(100vh-200px)] flex flex-col">
            <h1 className={`text-2xl font-bold mb-6 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Messages</h1>
            <div className={`flex-1 rounded-2xl border flex flex-col ${darkMode ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}`}>
              <div className="flex-1 p-4 overflow-y-auto space-y-4">
                {messages.map(msg => (
                  <div key={msg.id} className={`flex ${msg.isOwn ? 'justify-end' : 'justify-start'}`}>
                    <div className={`flex items-end gap-2 max-w-[70%] ${msg.isOwn ? 'flex-row-reverse' : ''}`}>
                      <img src={msg.userAvatar} alt={msg.userName} className="w-8 h-8 rounded-full" />
                      <div>
                        <div 
                          className={`px-4 py-2 rounded-2xl ${
                            msg.isOwn 
                              ? 'text-white rounded-br-sm' 
                              : darkMode 
                                ? 'bg-gray-800 text-gray-200 rounded-bl-sm' 
                                : 'bg-gray-100 text-gray-800 rounded-bl-sm'
                          }`}
                          style={msg.isOwn ? { background: `linear-gradient(135deg, ${currentThemeConfig.primary}, ${currentThemeConfig.secondary})` } : {}}
                        >
                          {msg.content}
                        </div>
                        <p className={`text-xs mt-1 ${msg.isOwn ? 'text-right' : ''} ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                          {getTimeAgo(msg.timestamp)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className={`p-4 border-t ${darkMode ? 'border-gray-800' : 'border-gray-100'}`}>
                <div className="flex items-center gap-3">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && newMessage.trim()) {
                        sendMessage(newMessage);
                        setNewMessage('');
                      }
                    }}
                    placeholder="Type a message..."
                    className={`flex-1 px-4 py-3 rounded-xl border ${
                      darkMode 
                        ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-500' 
                        : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400'
                    }`}
                  />
                  <button
                    onClick={() => {
                      if (newMessage.trim()) {
                        sendMessage(newMessage);
                        setNewMessage('');
                      }
                    }}
                    className="p-3 rounded-xl text-white"
                    style={{ background: `linear-gradient(135deg, ${currentThemeConfig.primary}, ${currentThemeConfig.secondary})` }}
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Files Tab */}
        {tabView === 'files' && (
          <div>
            <h1 className={`text-2xl font-bold mb-6 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Files</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {tasks.flatMap(t => t.attachments).map(file => (
                <div 
                  key={file.id}
                  className={`p-4 rounded-2xl border transition-all hover:shadow-lg ${
                    darkMode ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${darkMode ? 'bg-gray-800' : 'bg-gray-100'}`}>
                      {file.type === 'image' ? '🖼️' : file.type === 'document' ? '📄' : file.type === 'video' ? '🎬' : '📎'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className={`font-medium truncate ${darkMode ? 'text-white' : 'text-gray-900'}`}>{file.name}</h3>
                      <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{file.size}</p>
                      <p className={`text-xs mt-1 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                        Uploaded by {file.uploadedBy}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Settings Tab */}
        {tabView === 'settings' && (
          <div>
            <h1 className={`text-2xl font-bold mb-6 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Settings</h1>
            <div className="grid gap-6 max-w-2xl">
              {/* Profile Settings */}
              <div className={`p-6 rounded-2xl border ${darkMode ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}`}>
                <h2 className={`font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Profile</h2>
                <div className="flex items-center gap-4 mb-4">
                  <img src={user?.avatar} alt={user?.name} className="w-16 h-16 rounded-xl" />
                  <button className="px-4 py-2 rounded-xl border dark:border-gray-700 text-sm font-medium">Change Avatar</button>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className={`block text-sm font-medium mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Name</label>
                    <input
                      type="text"
                      defaultValue={user?.name}
                      className={`w-full px-4 py-2 rounded-xl border ${darkMode ? 'bg-gray-800 border-gray-700 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'}`}
                    />
                  </div>
                  <div>
                    <label className={`block text-sm font-medium mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Email</label>
                    <input
                      type="email"
                      defaultValue={user?.email}
                      className={`w-full px-4 py-2 rounded-xl border ${darkMode ? 'bg-gray-800 border-gray-700 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'}`}
                    />
                  </div>
                </div>
              </div>

              {/* Notifications Settings */}
              <div className={`p-6 rounded-2xl border ${darkMode ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}`}>
                <h2 className={`font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Notifications</h2>
                {['Email notifications', 'Push notifications', 'Task reminders', 'Team updates'].map((setting, i) => (
                  <div key={i} className={`flex items-center justify-between py-3 ${i !== 3 ? 'border-b' : ''} ${darkMode ? 'border-gray-800' : 'border-gray-100'}`}>
                    <span className={darkMode ? 'text-gray-300' : 'text-gray-700'}>{setting}</span>
                    <button 
                      className="w-12 h-6 rounded-full bg-gray-200 dark:bg-gray-700 relative"
                      style={{ background: i < 2 ? `linear-gradient(135deg, ${currentThemeConfig.primary}, ${currentThemeConfig.secondary})` : undefined }}
                    >
                      <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${i < 2 ? 'translate-x-7' : 'translate-x-1'}`} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Create Task Modal */}
      {showCreateTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={() => setShowCreateTask(false)}>
          <div 
            className={`w-full max-w-lg rounded-2xl shadow-2xl ${darkMode ? 'bg-gray-900' : 'bg-white'}`}
            onClick={e => e.stopPropagation()}
          >
            <div className={`flex items-center justify-between p-6 border-b ${darkMode ? 'border-gray-800' : 'border-gray-100'}`}>
              <h2 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Create Task</h2>
              <button onClick={() => setShowCreateTask(false)} className={`p-2 rounded-xl ${darkMode ? 'hover:bg-gray-800 text-gray-400' : 'hover:bg-gray-100 text-gray-500'}`}>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className={`block text-sm font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Title</label>
                <input
                  type="text"
                  value={newTask.title}
                  onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                  className={`w-full px-4 py-3 rounded-xl border ${darkMode ? 'bg-gray-800 border-gray-700 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'}`}
                  placeholder="Task title..."
                />
              </div>
              <div>
                <label className={`block text-sm font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Description</label>
                <textarea
                  value={newTask.description}
                  onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                  className={`w-full px-4 py-3 rounded-xl border resize-none ${darkMode ? 'bg-gray-800 border-gray-700 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'}`}
                  rows={3}
                  placeholder="Task description..."
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={`block text-sm font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Priority</label>
                  <select
                    value={newTask.priority}
                    onChange={(e) => setNewTask({ ...newTask, priority: e.target.value as Task['priority'] })}
                    className={`w-full px-4 py-3 rounded-xl border ${darkMode ? 'bg-gray-800 border-gray-700 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'}`}
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
                <div>
                  <label className={`block text-sm font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Status</label>
                  <select
                    value={newTask.status}
                    onChange={(e) => setNewTask({ ...newTask, status: e.target.value as Task['status'] })}
                    className={`w-full px-4 py-3 rounded-xl border ${darkMode ? 'bg-gray-800 border-gray-700 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'}`}
                  >
                    <option value="todo">To Do</option>
                    <option value="in-progress">In Progress</option>
                    <option value="review">Review</option>
                    <option value="done">Done</option>
                  </select>
                </div>
              </div>
              <div>
                <label className={`block text-sm font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Due Date</label>
                <input
                  type="date"
                  value={newTask.dueDate}
                  onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
                  className={`w-full px-4 py-3 rounded-xl border ${darkMode ? 'bg-gray-800 border-gray-700 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'}`}
                />
              </div>
              <div>
                <label className={`block text-sm font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Tags (comma separated)</label>
                <input
                  type="text"
                  value={newTask.tags}
                  onChange={(e) => setNewTask({ ...newTask, tags: e.target.value })}
                  className={`w-full px-4 py-3 rounded-xl border ${darkMode ? 'bg-gray-800 border-gray-700 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'}`}
                  placeholder="design, frontend, urgent..."
                />
              </div>
            </div>
            <div className={`flex justify-end gap-3 p-6 border-t ${darkMode ? 'border-gray-800' : 'border-gray-100'}`}>
              <button
                onClick={() => setShowCreateTask(false)}
                className={`px-4 py-2 rounded-xl font-medium ${darkMode ? 'hover:bg-gray-800 text-gray-300' : 'hover:bg-gray-100 text-gray-700'}`}
              >
                Cancel
              </button>
              <button
                onClick={handleCreateTask}
                className="px-6 py-2 rounded-xl text-white font-medium"
                style={{ background: `linear-gradient(135deg, ${currentThemeConfig.primary}, ${currentThemeConfig.secondary})` }}
              >
                Create Task
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Task Detail Modal */}
      {showTaskDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={() => setShowTaskDetail(null)}>
          <div 
            className={`w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl ${darkMode ? 'bg-gray-900' : 'bg-white'}`}
            onClick={e => e.stopPropagation()}
          >
            <div className={`sticky top-0 flex items-center justify-between p-6 border-b ${darkMode ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-100'}`}>
              <div className="flex items-center gap-3">
                <span className={`px-3 py-1 rounded-lg text-sm font-medium ${priorityConfig[showTaskDetail.priority].bg} ${priorityConfig[showTaskDetail.priority].text}`}>
                  {showTaskDetail.priority.charAt(0).toUpperCase() + showTaskDetail.priority.slice(1)}
                </span>
                <span className={`px-3 py-1 rounded-lg text-sm font-medium ${darkMode ? 'bg-gray-800 text-gray-300' : 'bg-gray-100 text-gray-700'}`}>
                  {statusConfig[showTaskDetail.status].icon} {statusConfig[showTaskDetail.status].label}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => toggleTaskStar(showTaskDetail.id)}
                  className={`p-2 rounded-xl ${showTaskDetail.isStarred ? 'text-yellow-500' : darkMode ? 'text-gray-500 hover:text-gray-300' : 'text-gray-400 hover:text-gray-600'}`}
                >
                  {showTaskDetail.isStarred ? '★' : '☆'}
                </button>
                <button
                  onClick={() => { deleteTask(showTaskDetail.id); setShowTaskDetail(null); }}
                  className="p-2 rounded-xl text-red-500 hover:bg-red-100 dark:hover:bg-red-900/30"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
                <button onClick={() => setShowTaskDetail(null)} className={`p-2 rounded-xl ${darkMode ? 'hover:bg-gray-800 text-gray-400' : 'hover:bg-gray-100 text-gray-500'}`}>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
            <div className="p-6">
              <h2 className={`text-2xl font-bold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>{showTaskDetail.title}</h2>
              <p className={`mb-6 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>{showTaskDetail.description}</p>

              {/* Tags */}
              {showTaskDetail.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-6">
                  {showTaskDetail.tags.map((tag, i) => (
                    <span key={i} className={`px-3 py-1 rounded-lg text-sm ${darkMode ? 'bg-gray-800 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              {/* Assignees */}
              <div className="mb-6">
                <h3 className={`text-sm font-semibold mb-3 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Assignees</h3>
                <div className="flex flex-wrap gap-2">
                  {showTaskDetail.assignees.map((a, i) => (
                    <div key={i} className={`flex items-center gap-2 px-3 py-2 rounded-xl ${darkMode ? 'bg-gray-800' : 'bg-gray-100'}`}>
                      <img src={a.avatar} alt={a.name} className="w-6 h-6 rounded-full" />
                      <span className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{a.name}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Subtasks */}
              {showTaskDetail.subtasks.length > 0 && (
                <div className="mb-6">
                  <h3 className={`text-sm font-semibold mb-3 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                    Subtasks ({showTaskDetail.subtasks.filter(s => s.completed).length}/{showTaskDetail.subtasks.length})
                  </h3>
                  <div className="space-y-2">
                    {showTaskDetail.subtasks.map((subtask, i) => (
                      <div key={i} className={`flex items-center gap-3 p-3 rounded-xl ${darkMode ? 'bg-gray-800' : 'bg-gray-50'}`}>
                        <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center ${
                          subtask.completed 
                            ? 'border-transparent' 
                            : darkMode ? 'border-gray-600' : 'border-gray-300'
                        }`}
                        style={subtask.completed ? { background: `linear-gradient(135deg, ${currentThemeConfig.primary}, ${currentThemeConfig.secondary})` } : {}}
                        >
                          {subtask.completed && (
                            <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                            </svg>
                          )}
                        </div>
                        <span className={`${subtask.completed ? 'line-through' : ''} ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                          {subtask.title}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Comments */}
              <div>
                <h3 className={`text-sm font-semibold mb-3 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  Comments ({showTaskDetail.comments.length})
                </h3>
                <div className="space-y-4 mb-4">
                  {showTaskDetail.comments.map((comment, i) => (
                    <div key={i} className="flex gap-3">
                      <img src={comment.userAvatar} alt={comment.userName} className="w-8 h-8 rounded-full" />
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>{comment.userName}</span>
                          <span className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>{getTimeAgo(comment.createdAt)}</span>
                        </div>
                        <p className={darkMode ? 'text-gray-300' : 'text-gray-600'}>{comment.content}</p>
                        {comment.reactions.length > 0 && (
                          <div className="flex gap-2 mt-2">
                            {comment.reactions.map((r, j) => (
                              <span key={j} className={`px-2 py-0.5 rounded-full text-sm ${darkMode ? 'bg-gray-800' : 'bg-gray-100'}`}>
                                {r.emoji} {r.count}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex gap-3">
                  <img src={user?.avatar} alt={user?.name} className="w-8 h-8 rounded-full" />
                  <div className="flex-1 flex gap-2">
                    <input
                      type="text"
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder="Add a comment..."
                      className={`flex-1 px-4 py-2 rounded-xl border ${darkMode ? 'bg-gray-800 border-gray-700 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'}`}
                    />
                    <button
                      className="px-4 py-2 rounded-xl text-white"
                      style={{ background: `linear-gradient(135deg, ${currentThemeConfig.primary}, ${currentThemeConfig.secondary})` }}
                    >
                      Send
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Invite Member Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={() => setShowInviteModal(false)}>
          <div 
            className={`w-full max-w-md rounded-2xl shadow-2xl ${darkMode ? 'bg-gray-900' : 'bg-white'}`}
            onClick={e => e.stopPropagation()}
          >
            <div className={`flex items-center justify-between p-6 border-b ${darkMode ? 'border-gray-800' : 'border-gray-100'}`}>
              <h2 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Invite Member</h2>
              <button onClick={() => setShowInviteModal(false)} className={`p-2 rounded-xl ${darkMode ? 'hover:bg-gray-800 text-gray-400' : 'hover:bg-gray-100 text-gray-500'}`}>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className={`block text-sm font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Email Address</label>
                <input
                  type="email"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  className={`w-full px-4 py-3 rounded-xl border ${darkMode ? 'bg-gray-800 border-gray-700 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'}`}
                  placeholder="colleague@example.com"
                />
              </div>
              <div>
                <label className={`block text-sm font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Role</label>
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value as User['role'])}
                  className={`w-full px-4 py-3 rounded-xl border ${darkMode ? 'bg-gray-800 border-gray-700 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'}`}
                >
                  <option value="member">Member</option>
                  <option value="leader">Team Leader</option>
                </select>
              </div>
            </div>
            <div className={`flex justify-end gap-3 p-6 border-t ${darkMode ? 'border-gray-800' : 'border-gray-100'}`}>
              <button
                onClick={() => setShowInviteModal(false)}
                className={`px-4 py-2 rounded-xl font-medium ${darkMode ? 'hover:bg-gray-800 text-gray-300' : 'hover:bg-gray-100 text-gray-700'}`}
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (inviteEmail) {
                    inviteMember(inviteEmail, inviteRole);
                    setInviteEmail('');
                    setShowInviteModal(false);
                  }
                }}
                className="px-6 py-2 rounded-xl text-white font-medium"
                style={{ background: `linear-gradient(135deg, ${currentThemeConfig.primary}, ${currentThemeConfig.secondary})` }}
              >
                Send Invite
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Search Modal */}
      {showSearch && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4 bg-black/50 backdrop-blur-sm" onClick={() => setShowSearch(false)}>
          <div 
            className={`w-full max-w-xl rounded-2xl shadow-2xl ${darkMode ? 'bg-gray-900' : 'bg-white'}`}
            onClick={e => e.stopPropagation()}
          >
            <div className="p-4">
              <div className="flex items-center gap-3">
                <svg className={`w-5 h-5 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={`flex-1 py-2 bg-transparent outline-none ${darkMode ? 'text-white placeholder-gray-500' : 'text-gray-900 placeholder-gray-400'}`}
                  placeholder="Search tasks, files, team members..."
                  autoFocus
                />
                <kbd className={`px-2 py-1 rounded text-xs ${darkMode ? 'bg-gray-800 text-gray-400' : 'bg-gray-100 text-gray-500'}`}>ESC</kbd>
              </div>
            </div>
            {searchQuery && (
              <div className={`border-t max-h-96 overflow-y-auto ${darkMode ? 'border-gray-800' : 'border-gray-100'}`}>
                {filteredTasks.slice(0, 5).map(task => (
                  <button
                    key={task.id}
                    onClick={() => { setShowTaskDetail(task); setShowSearch(false); setSearchQuery(''); }}
                    className={`w-full flex items-center gap-3 p-4 text-left transition-colors ${darkMode ? 'hover:bg-gray-800' : 'hover:bg-gray-50'}`}
                  >
                    <span className="text-xl">{statusConfig[task.status].icon}</span>
                    <div>
                      <p className={`font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>{task.title}</p>
                      <p className={`text-sm ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                        {statusConfig[task.status].label} • {task.priority}
                      </p>
                    </div>
                  </button>
                ))}
                {filteredTasks.length === 0 && (
                  <div className={`p-8 text-center ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                    No results found for "{searchQuery}"
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
