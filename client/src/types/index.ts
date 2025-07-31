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
  identifiedDate: Date;
  targetResolutionDate?: Date;
  actualResolutionDate?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface IMilestone {
  id: string;
  projectId: string;
  title: BilingualText;
  description?: BilingualText;
  targetDate: Date;
  actualDate?: Date;
  status: 'pending' | 'in-progress' | 'completed' | 'delayed' | 'cancelled';
  priority: Priority;
  type: 'deliverable' | 'review' | 'approval' | 'launch' | 'decision' | 'checkpoint';
  dependencies?: string[]; // Other milestone IDs
  completionCriteria?: BilingualText;
  deliverables?: string[];
  responsibleTeam?: string[];
  percentComplete: number;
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
    start: Date;
    end: Date;
  };
  assignee?: string[];
}

export interface SortOptions {
  field: 'title' | 'status' | 'priority' | 'startDate' | 'endDate' | 'createdAt';
  direction: 'asc' | 'desc';
}