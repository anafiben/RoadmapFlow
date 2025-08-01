import { IProject, IRisk, IMilestone } from './index';

export interface ProjectStore {
  // State
  projects: IProject[];
  filters: Record<string, any>;
  language: 'he' | 'en';
  theme: 'light' | 'dark';
  currentYear: number;
  viewMode: 'year' | 'month' | 'quarter';
  zoomLevel: number;

  // Project actions
  addProject: (project: IProject) => void;
  updateProject: (id: string, updates: Partial<IProject>) => void;
  deleteProject: (id: string) => void;
  clearProjects: () => void;

  // Filter actions
  setFilter: (key: string, value: any) => void;
  setFilters: (filters: Record<string, any>) => void;
  clearFilters: () => void;

  // UI actions
  setLanguage: (language: 'he' | 'en') => void;
  toggleTheme: () => void;
  setCurrentYear: (year: number) => void;
  setViewMode: (mode: 'year' | 'month' | 'quarter') => void;
  setZoomLevel: (level: number) => void;

  // Risk management
  addRisk: (projectId: string, riskData: Omit<IRisk, 'id' | 'projectId' | 'createdAt' | 'updatedAt'>) => void;
  updateRisk: (projectId: string, riskId: string, updates: Partial<IRisk>) => void;
  deleteRisk: (projectId: string, riskId: string) => void;

  // Milestone management
  addMilestone: (projectId: string, milestoneData: Omit<IMilestone, 'id' | 'projectId' | 'createdAt' | 'updatedAt'>) => void;
  updateMilestone: (projectId: string, milestoneId: string, updates: Partial<IMilestone>) => void;
  deleteMilestone: (projectId: string, milestoneId: string) => void;

  // Computed properties
  stats: {
    total: number;
    active: number;
    completed: number;
    pending: number;
    planning: number;
    delayed: number;
    hold: number;
  };
  filteredProjects: IProject[];
}