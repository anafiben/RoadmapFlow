import { create } from 'zustand';
import { Project, Task, User, TeamActivity, Deadline, DashboardStats } from '@/types/project';

interface ProjectStore {
  projects: Project[];
  tasks: Task[];
  users: User[];
  activities: TeamActivity[];
  deadlines: Deadline[];
  stats: DashboardStats;
  
  // Actions
  setProjects: (projects: Project[]) => void;
  addProject: (project: Project) => void;
  updateProject: (id: string, updates: Partial<Project>) => void;
  deleteProject: (id: string) => void;
  
  setTasks: (tasks: Task[]) => void;
  addTask: (task: Task) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  
  setUsers: (users: User[]) => void;
  addUser: (user: User) => void;
  
  setActivities: (activities: TeamActivity[]) => void;
  addActivity: (activity: TeamActivity) => void;
  
  setDeadlines: (deadlines: Deadline[]) => void;
  setStats: (stats: DashboardStats) => void;
}

export const useProjectStore = create<ProjectStore>((set, get) => ({
  projects: [],
  tasks: [],
  users: [],
  activities: [],
  deadlines: [],
  stats: {
    totalProjects: 0,
    completedTasks: 0,
    pendingTasks: 0,
    teamMembers: 0,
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

  setUsers: (users) => set({ users }),
  addUser: (user) => set((state) => ({ users: [...state.users, user] })),

  setActivities: (activities) => set({ activities }),
  addActivity: (activity) => set((state) => ({ activities: [activity, ...state.activities] })),

  setDeadlines: (deadlines) => set({ deadlines }),
  setStats: (stats) => set({ stats }),
}));
