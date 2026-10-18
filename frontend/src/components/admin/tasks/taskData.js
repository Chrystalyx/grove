export const PRIORITY_THEMES = {
  high: {
    label: 'High',
    badge:
      'bg-rose-50 text-rose-600 border-rose-200 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-800/50',
    dot: 'bg-rose-500',
  },
  medium: {
    label: 'Medium',
    badge:
      'bg-amber-50 text-amber-600 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800/50',
    dot: 'bg-amber-500',
  },
  low: {
    label: 'Low',
    badge:
      'bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800/50',
    dot: 'bg-emerald-500',
  },
}

export const initialTasks = [
  // To Do
  {
    id: 'task-1',
    title: 'Finish user onboarding',
    status: 'todo',
    priority: 'medium',
    dueDate: 'Tomorrow',
    commentsCount: 1,
    attachmentsCount: 0,
    assignee: {
      name: 'Sarah Connor',
      avatar:
        'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80',
      initials: 'SC',
    },
    completed: false,
  },
  {
    id: 'task-2',
    title: 'Solve the Dribbble prioritisation issue with the team',
    status: 'todo',
    priority: 'high',
    dueDate: 'Jan 8, 2027',
    commentsCount: 2,
    attachmentsCount: 1,
    assignee: {
      name: 'James Wilson',
      avatar:
        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
      initials: 'JW',
    },
    completed: true,
  },
  {
    id: 'task-3',
    title: 'Change license and remove products',
    status: 'todo',
    priority: 'low',
    dueDate: 'Feb 12, 2027',
    commentsCount: 0,
    attachmentsCount: 1,
    assignee: {
      name: 'Elena Rostova',
      avatar:
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
      initials: 'ER',
    },
    completed: true,
  },

  // In Progress
  {
    id: 'task-4',
    title: 'Work In Progress (WIP) Dashboard',
    status: 'in-progress',
    priority: 'high',
    dueDate: 'Today',
    commentsCount: 1,
    attachmentsCount: 0,
    assignee: {
      name: 'Alex Morgan',
      avatar:
        'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100&auto=format&fit=crop&q=80',
      initials: 'AM',
    },
    completed: false,
  },
  {
    id: 'task-5',
    title: 'Kanban Flow Manager',
    status: 'in-progress',
    priority: 'medium',
    dueDate: 'Feb 12, 2027',
    commentsCount: 8,
    attachmentsCount: 2,
    assignee: {
      name: 'David Kim',
      avatar:
        'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80',
      initials: 'DK',
    },
    completed: false,
  },
  {
    id: 'task-6',
    title: 'Product Update - Q4 2024',
    description:
      'Dedicated form for a category of users that will perform actions.',
    coverImage:
      'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=600&auto=format&fit=crop&q=80',
    status: 'in-progress',
    priority: 'high',
    dueDate: 'Feb 12, 2027',
    commentsCount: 8,
    attachmentsCount: 0,
    assignee: {
      name: 'Michael Chen',
      avatar:
        'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&auto=format&fit=crop&q=80',
      initials: 'MC',
    },
    completed: false,
  },
  {
    id: 'task-7',
    title:
      'Make figbot send comment when ticket is auto-moved back to inbox',
    status: 'in-progress',
    priority: 'low',
    dueDate: 'Mar 08, 2027',
    commentsCount: 1,
    attachmentsCount: 0,
    assignee: {
      name: 'Sophia Loren',
      avatar:
        'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&auto=format&fit=crop&q=80',
      initials: 'SL',
    },
    completed: false,
  },

  // Completed
  {
    id: 'task-8',
    title: 'Manage internal feedback',
    status: 'completed',
    priority: 'low',
    dueDate: 'Tomorrow',
    commentsCount: 1,
    attachmentsCount: 0,
    assignee: {
      name: 'Robert Fox',
      avatar:
        'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=100&auto=format&fit=crop&q=80',
      initials: 'RF',
    },
    completed: true,
  },
  {
    id: 'task-9',
    title: 'Do some projects on React Native with Flutter',
    status: 'completed',
    priority: 'medium',
    dueDate: 'Jan 8, 2027',
    commentsCount: 0,
    attachmentsCount: 0,
    assignee: {
      name: 'Lucas Gray',
      avatar:
        'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100&auto=format&fit=crop&q=80',
      initials: 'LG',
    },
    completed: true,
  },
  {
    id: 'task-10',
    title: 'Design marketing assets',
    status: 'completed',
    priority: 'high',
    dueDate: 'Jan 8, 2027',
    commentsCount: 2,
    attachmentsCount: 1,
    assignee: {
      name: 'Jessica Alba',
      avatar:
        'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100&auto=format&fit=crop&q=80',
      initials: 'JA',
    },
    completed: true,
  },
  {
    id: 'task-11',
    title: 'Kanban Flow Manager',
    status: 'completed',
    priority: 'low',
    dueDate: 'Feb 12, 2027',
    commentsCount: 8,
    attachmentsCount: 0,
    assignee: {
      name: 'Alex Morgan',
      avatar:
        'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80',
      initials: 'AM',
    },
    completed: true,
  },
]
