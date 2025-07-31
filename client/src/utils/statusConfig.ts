import { Status, Priority, StatusConfig, PriorityConfig } from '@/types';

export const statusConfigurations: Record<Status, StatusConfig> = {
  completed: {
    color: 'bg-green-500',
    gradient: 'from-green-400 to-green-600',
    label: {
      hebrew: 'הושלם',
      english: 'Completed'
    },
    icon: 'CheckCircle',
    textColor: 'text-green-100'
  },
  active: {
    color: 'bg-blue-500',
    gradient: 'from-blue-400 to-blue-600',
    label: {
      hebrew: 'פעיל',
      english: 'Active'
    },
    icon: 'Play',
    textColor: 'text-blue-100'
  },
  pending: {
    color: 'bg-yellow-500',
    gradient: 'from-yellow-400 to-yellow-600',
    label: {
      hebrew: 'ממתין',
      english: 'Pending'
    },
    icon: 'Clock',
    textColor: 'text-yellow-100'
  },
  planning: {
    color: 'bg-purple-500',
    gradient: 'from-purple-400 to-purple-600',
    label: {
      hebrew: 'בתכנון',
      english: 'Planning'
    },
    icon: 'Target',
    textColor: 'text-purple-100'
  },
  hold: {
    color: 'bg-orange-500',
    gradient: 'from-orange-400 to-orange-600',
    label: {
      hebrew: 'בהמתנה',
      english: 'On Hold'
    },
    icon: 'Pause',
    textColor: 'text-orange-100'
  },
  delayed: {
    color: 'bg-red-500',
    gradient: 'from-red-400 to-red-600',
    label: {
      hebrew: 'מתעכב',
      english: 'Delayed'
    },
    icon: 'AlertTriangle',
    textColor: 'text-red-100'
  }
};

export const priorityConfigurations: Record<Priority, PriorityConfig> = {
  high: {
    color: 'bg-red-500',
    gradient: 'from-red-400 to-red-600',
    label: {
      hebrew: 'גבוה',
      english: 'High'
    },
    icon: 'ArrowUp',
    textColor: 'text-red-100'
  },
  medium: {
    color: 'bg-yellow-500',
    gradient: 'from-yellow-400 to-yellow-600',
    label: {
      hebrew: 'בינוני',
      english: 'Medium'
    },
    icon: 'Minus',
    textColor: 'text-yellow-100'
  },
  low: {
    color: 'bg-green-500',
    gradient: 'from-green-400 to-green-600',
    label: {
      hebrew: 'נמוך',
      english: 'Low'
    },
    icon: 'ArrowDown',
    textColor: 'text-green-100'
  }
};

// Helper functions
export const getStatusConfig = (status: Status): StatusConfig => {
  return statusConfigurations[status];
};

export const getPriorityConfig = (priority: Priority): PriorityConfig => {
  return priorityConfigurations[priority];
};

export const getStatusLabel = (status: Status, language: 'hebrew' | 'english' = 'hebrew'): string => {
  return statusConfigurations[status].label[language];
};

export const getPriorityLabel = (priority: Priority, language: 'hebrew' | 'english' = 'hebrew'): string => {
  return priorityConfigurations[priority].label[language];
};

export const getStatusColor = (status: Status): string => {
  return statusConfigurations[status].color;
};

export const getPriorityColor = (priority: Priority): string => {
  return priorityConfigurations[priority].color;
};

export const getStatusGradient = (status: Status): string => {
  return statusConfigurations[status].gradient;
};

export const getPriorityGradient = (priority: Priority): string => {
  return priorityConfigurations[priority].gradient;
};

// Status ordering for sorting and display
export const statusOrder: Status[] = ['planning', 'pending', 'active', 'hold', 'delayed', 'completed'];
export const priorityOrder: Priority[] = ['high', 'medium', 'low'];

// Color schemes for different themes
export const darkThemeColors = {
  surface: {
    100: 'hsl(215, 27%, 17%)',
    200: 'hsl(215, 16%, 26%)',
    300: 'hsl(215, 14%, 34%)'
  },
  gradient: {
    primary: 'linear-gradient(135deg, hsl(235, 47%, 12%) 0%, hsl(233, 25%, 19%) 100%)',
    surface: 'linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.05) 100%)'
  }
};