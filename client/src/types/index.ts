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
  startDate?: string; // ISO date string
  endDate?: string; // ISO date string
  assignee?: string;
  gridColumn?: number;
  priority?: Priority;
  description?: BilingualText;
  createdAt: string; // ISO date string
  updatedAt: string; // ISO date string
}

export interface IRisk {
  id: string;
  projectId: string;
  title: BilingualText;
  description: BilingualText;
  category: 'technical' | 'financial' | 'schedule' | 'resource' | 'external' | 'quality';
  probability: 'low' | 'medium' | 'high' | 'very-high';
  impact: 'low' | 'medium' | 'high' | 'critical';
  status: 'identified' | 'analyzing' | 'mitigating' | 'monitoring' | 'closed';
  riskScore: number; // calculated from probability x impact
  mitigationPlan?: BilingualText;
  contingencyPlan?: BilingualText;
  owner?: string;
  identifiedDate: string; // ISO date string
  targetResolutionDate?: string; // ISO date string
  actualResolutionDate?: string; // ISO date string
  createdAt: string; // ISO date string
  updatedAt: string; // ISO date string
}

export interface IMilestone {
  id: string;
  projectId: string;
  title: BilingualText;
  description?: BilingualText;
  targetDate: string; // ISO date string
  actualDate?: string; // ISO date string
  status: 'pending' | 'in-progress' | 'completed' | 'delayed' | 'cancelled';
  priority: Priority;
  type: 'deliverable' | 'review' | 'approval' | 'launch' | 'decision' | 'checkpoint';
  dependencies?: string[]; // Other milestone IDs
  completionCriteria?: BilingualText;
  deliverables?: string[];
  responsibleTeam?: string[];
  percentComplete: number;
  createdAt: string; // ISO date string
  updatedAt: string; // ISO date string
}

export interface IProject {
  id: string;
  reqNumber: string;
  title: BilingualText;
  description: BilingualText;
  status: Status;
  priority: Priority;
  startDate?: string; // ISO date string
  endDate?: string; // ISO date string
  tasks: ITask[];
  tags: string[];
  createdAt: string; // ISO date string
  updatedAt: string; // ISO date string
  teamMembers?: string[];
  progress?: number;
  risks?: IRisk[];
  milestones?: IMilestone[];
  riskLevel?: 'low' | 'medium' | 'high' | 'critical'; // calculated from active risks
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
    start: string; // ISO date string
    end: string; // ISO date string
  };
  assignee?: string[];
}

export interface SortOptions {
  field: 'title' | 'status' | 'priority' | 'startDate' | 'endDate' | 'createdAt';
  direction: 'asc' | 'desc';
}