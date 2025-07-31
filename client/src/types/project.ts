export interface Project {
  id: string;
  title: string;
  description: string;
  status: 'planning' | 'development' | 'testing' | 'completed';
  progress: number;
  ownerId: string;
  teamMembers: string[];
  startDate?: Date;
  endDate?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: 'pending' | 'in-progress' | 'completed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  projectId: string;
  assigneeId?: string;
  dueDate?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface User {
  id: string;
  username: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  avatar?: string;
}

export interface TeamActivity {
  id: string;
  user: User;
  action: string;
  target: string;
  timestamp: Date;
}

export interface Deadline {
  id: string;
  task: string;
  date: Date;
  priority: 'low' | 'medium' | 'high' | 'urgent';
}

export interface DashboardStats {
  totalProjects: number;
  completedTasks: number;
  pendingTasks: number;
  teamMembers: number;
}
