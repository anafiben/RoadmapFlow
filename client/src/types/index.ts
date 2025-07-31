export type Status = 'completed' | 'active' | 'pending' | 'planning' | 'hold' | 'delayed';
export type Priority = 'high' | 'medium' | 'low';

export interface BilingualText {
  hebrew: string;
  english: string;
}

export interface ITask {
  id: string;
  title: BilingualText;
  status: Status;
  startDate?: Date;
  endDate?: Date;
  assignee?: string;
  gridColumn?: number;
  priority?: Priority;
  description?: BilingualText;
  createdAt: Date;
  updatedAt: Date;
}

export interface IProject {
  id: string;
  reqNumber: string;
  title: BilingualText;
  description: BilingualText;
  status: Status;
  priority: Priority;
  startDate?: Date;
  endDate?: Date;
  tasks: ITask[];
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
  teamMembers?: string[];
  progress?: number;
}

export interface StatusConfig {
  color: string;
  gradient: string;
  label: BilingualText;
  icon: string;
  textColor: string;
}

export interface PriorityConfig {
  color: string;
  gradient: string;
  label: BilingualText;
  icon: string;
  textColor: string;
}

// Team and User interfaces
export interface TeamMember {
  id: string;
  name: BilingualText;
  role: BilingualText;
  avatar?: string;
  email?: string;
}

// Dashboard statistics
export interface DashboardStats {
  totalProjects: number;
  completedProjects: number;
  activeProjects: number;
  pendingTasks: number;
  teamMembers: number;
  projectsByStatus: Record<Status, number>;
  projectsByPriority: Record<Priority, number>;
}

// Filter and sort options
export interface FilterOptions {
  status?: Status[];
  priority?: Priority[];
  tags?: string[];
  dateRange?: {
    start: Date;
    end: Date;
  };
  assignee?: string[];
}

export interface SortOptions {
  field: 'title' | 'status' | 'priority' | 'startDate' | 'endDate' | 'createdAt';
  direction: 'asc' | 'desc';
}