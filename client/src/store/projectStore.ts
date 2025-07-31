import { create } from 'zustand';
import { IProject, ITask, TeamMember, DashboardStats, FilterOptions, SortOptions } from '@/types';
import { initialProjects } from '@/data/initialProjects';

interface ProjectStore {
  projects: IProject[];
  tasks: ITask[];
  teamMembers: TeamMember[];
  stats: DashboardStats;
  filters: FilterOptions;
  sortOptions: SortOptions;
  
  // Actions
  setProjects: (projects: IProject[]) => void;
  addProject: (project: IProject) => void;
  updateProject: (id: string, updates: Partial<IProject>) => void;
  deleteProject: (id: string) => void;
  
  setTasks: (tasks: ITask[]) => void;
  addTask: (task: ITask) => void;
  updateTask: (id: string, updates: Partial<ITask>) => void;
  deleteTask: (id: string) => void;
  
  setTeamMembers: (members: TeamMember[]) => void;
  addTeamMember: (member: TeamMember) => void;
  
  setFilters: (filters: FilterOptions) => void;
  setSortOptions: (options: SortOptions) => void;
  setStats: (stats: DashboardStats) => void;
  
  // Computed getters
  getFilteredProjects: () => IProject[];
  getProjectsByStatus: () => Record<string, IProject[]>;
  getTasksByProject: (projectId: string) => ITask[];
}

export const useProjectStore = create<ProjectStore>((set, get) => ({
  projects: initialProjects,
  tasks: initialProjects.flatMap(p => p.tasks),
  teamMembers: [],
  stats: {
    totalProjects: initialProjects.length,
    completedProjects: initialProjects.filter(p => p.status === 'completed').length,
    activeProjects: initialProjects.filter(p => p.status === 'active').length,
    pendingTasks: initialProjects.flatMap(p => p.tasks).filter(t => t.status === 'pending').length,
    teamMembers: 0,
    projectsByStatus: {
      completed: initialProjects.filter(p => p.status === 'completed').length,
      active: initialProjects.filter(p => p.status === 'active').length,
      pending: initialProjects.filter(p => p.status === 'pending').length,
      planning: initialProjects.filter(p => p.status === 'planning').length,
      hold: initialProjects.filter(p => p.status === 'hold').length,
      delayed: initialProjects.filter(p => p.status === 'delayed').length,
    },
    projectsByPriority: {
      high: initialProjects.filter(p => p.priority === 'high').length,
      medium: initialProjects.filter(p => p.priority === 'medium').length,
      low: initialProjects.filter(p => p.priority === 'low').length,
    }
  },
  filters: {},
  sortOptions: {
    field: 'createdAt',
    direction: 'desc'
  },

  setProjects: (projects) => set({ projects }),
  addProject: (project) => set((state) => ({ projects: [...state.projects, project] })),
  updateProject: (id, updates) => set((state) => ({
    projects: state.projects.map(p => p.id === id ? { ...p, ...updates } : p)
  })),
  deleteProject: (id) => set((state) => ({
    projects: state.projects.filter(p => p.id !== id)
  })),

  setTasks: (tasks) => set({ tasks }),
  addTask: (task) => set((state) => ({ tasks: [...state.tasks, task] })),
  updateTask: (id, updates) => set((state) => ({
    tasks: state.tasks.map(t => t.id === id ? { ...t, ...updates } : t)
  })),
  deleteTask: (id) => set((state) => ({
    tasks: state.tasks.filter(t => t.id !== id)
  })),

  setTeamMembers: (members) => set({ teamMembers: members }),
  addTeamMember: (member) => set((state) => ({ teamMembers: [...state.teamMembers, member] })),

  setFilters: (filters) => set({ filters }),
  setSortOptions: (options) => set({ sortOptions: options }),
  setStats: (stats) => set({ stats }),

  // Computed getters
  getFilteredProjects: () => {
    const { projects, filters } = get();
    let filtered = [...projects];

    if (filters.status?.length) {
      filtered = filtered.filter(p => filters.status!.includes(p.status));
    }
    if (filters.priority?.length) {
      filtered = filtered.filter(p => filters.priority!.includes(p.priority));
    }
    if (filters.tags?.length) {
      filtered = filtered.filter(p => 
        p.tags.some(tag => filters.tags!.includes(tag))
      );
    }

    return filtered;
  },

  getProjectsByStatus: () => {
    const projects = get().projects;
    return projects.reduce((acc, project) => {
      if (!acc[project.status]) {
        acc[project.status] = [];
      }
      acc[project.status].push(project);
      return acc;
    }, {} as Record<string, IProject[]>);
  },

  getTasksByProject: (projectId: string) => {
    const project = get().projects.find(p => p.id === projectId);
    return project?.tasks || [];
  }
}));
