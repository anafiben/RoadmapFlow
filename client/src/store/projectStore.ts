import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { IProject, Status } from '@/types';
import { initialProjects } from '@/data/initialProjects';

interface ProjectFilters {
  status?: Status[];
  month?: number;
  year?: number;
}

interface ProjectStore {
  // State
  projects: IProject[];
  filters: ProjectFilters;
  language: 'he' | 'en';
  theme: 'dark' | 'light';
  currentYear: number;
  
  // Actions
  addProject: (project: IProject) => void;
  updateProject: (id: string, updates: Partial<IProject>) => void;
  deleteProject: (id: string) => void;
  setFilter: (key: keyof ProjectFilters, value: any) => void;
  clearFilters: () => void;
  setLanguage: (language: 'he' | 'en') => void;
  toggleTheme: () => void;
  setCurrentYear: (year: number) => void;
  
  // Computed getters
  getFilteredProjects: () => IProject[];
  getProjectStats: () => {
    total: number;
    completed: number;
    active: number;
    pending: number;
    planning: number;
    hold: number;
    delayed: number;
  };
}

export const useProjectStore = create<ProjectStore>()(
  persist(
    (set, get) => ({
      // Initial state
      projects: initialProjects,
      filters: {},
      language: 'he',
      theme: 'dark',
      currentYear: new Date().getFullYear(),

      // Actions
      addProject: (project) => set((state) => ({ 
        projects: [...state.projects, project] 
      })),

      updateProject: (id, updates) => set((state) => ({
        projects: state.projects.map(p => 
          p.id === id ? { ...p, ...updates, updatedAt: new Date() } : p
        )
      })),

      deleteProject: (id) => set((state) => ({
        projects: state.projects.filter(p => p.id !== id)
      })),

      setFilter: (key, value) => set((state) => ({
        filters: { ...state.filters, [key]: value }
      })),

      clearFilters: () => set({ filters: {} }),

      setLanguage: (language) => set({ language }),

      toggleTheme: () => set((state) => ({
        theme: state.theme === 'dark' ? 'light' : 'dark'
      })),

      setCurrentYear: (year) => set({ currentYear: year }),

      // Computed getters
      getFilteredProjects: () => {
        const { projects, filters, currentYear } = get();
        let filtered = [...projects];

        // Filter by status
        if (filters.status?.length) {
          filtered = filtered.filter(p => filters.status!.includes(p.status));
        }

        // Filter by month
        if (filters.month !== undefined) {
          filtered = filtered.filter(p => {
            if (!p.startDate) return false;
            return new Date(p.startDate).getMonth() === filters.month;
          });
        }

        // Filter by year
        if (filters.year !== undefined) {
          filtered = filtered.filter(p => {
            if (!p.startDate) return false;
            return new Date(p.startDate).getFullYear() === filters.year;
          });
        } else {
          // Default to current year if no year filter
          filtered = filtered.filter(p => {
            if (!p.startDate) return true;
            return new Date(p.startDate).getFullYear() === currentYear;
          });
        }

        return filtered;
      },

      getProjectStats: () => {
        const projects = get().getFilteredProjects();
        return {
          total: projects.length,
          completed: projects.filter(p => p.status === 'completed').length,
          active: projects.filter(p => p.status === 'active').length,
          pending: projects.filter(p => p.status === 'pending').length,
          planning: projects.filter(p => p.status === 'planning').length,
          hold: projects.filter(p => p.status === 'hold').length,
          delayed: projects.filter(p => p.status === 'delayed').length,
        };
      }
    }),
    {
      name: 'project-store',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        projects: state.projects,
        language: state.language,
        theme: state.theme,
        currentYear: state.currentYear,
        // Don't persist filters as they should reset on page load
      }),
    }
  )
);
