import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { IProject, IRisk, IMilestone, Status } from '@/types';
import { initialProjects } from '@/data/initialProjects';

export type ViewMode = 'year' | 'quarter' | 'multi-year' | 'list';

interface ProjectFilters {
  status?: Status;
  month?: number;
  year?: number;
  search?: string;
}

interface ProjectStore {
  // State
  projects: IProject[];
  filters: ProjectFilters;
  language: 'he' | 'en';
  theme: 'dark' | 'light';
  currentYear: number;
  viewMode: ViewMode;
  zoomLevel: number;
  
  // Performance cache (private)
  _lastCacheKey?: string;
  _cachedFilteredProjects?: IProject[];
  
  // Actions
  addProject: (project: IProject) => void;
  updateProject: (id: string, updates: Partial<IProject>) => void;
  deleteProject: (id: string) => void;
  setFilter: (key: keyof ProjectFilters, value: any) => void;
  setFilters: (filters: Partial<ProjectFilters>) => void;
  clearFilters: () => void;
  setLanguage: (language: 'he' | 'en') => void;
  toggleTheme: () => void;
  setCurrentYear: (year: number) => void;
  setViewMode: (mode: ViewMode) => void;
  setZoomLevel: (level: number) => void;
  
  // Risk management
  addRisk: (projectId: string, risk: Omit<IRisk, 'id' | 'projectId' | 'createdAt' | 'updatedAt'>) => void;
  updateRisk: (projectId: string, riskId: string, updates: Partial<IRisk>) => void;
  deleteRisk: (projectId: string, riskId: string) => void;
  
  // Milestone management
  addMilestone: (projectId: string, milestone: Omit<IMilestone, 'id' | 'projectId' | 'createdAt' | 'updatedAt'>) => void;
  updateMilestone: (projectId: string, milestoneId: string, updates: Partial<IMilestone>) => void;
  deleteMilestone: (projectId: string, milestoneId: string) => void;
  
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
      language: (typeof window !== 'undefined' ? localStorage.getItem('project-language') as 'he' | 'en' : null) || 'he',
      theme: 'dark',
      currentYear: new Date().getFullYear(),
      viewMode: 'year',
      zoomLevel: 100,

      // Actions
      addProject: (project) => set((state) => ({ 
        projects: [...state.projects, project] 
      })),

      updateProject: (id, updates) => set((state) => ({
        projects: state.projects.map(p => 
          p.id === id ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p
        )
      })),

      deleteProject: (id) => set((state) => ({
        projects: state.projects.filter(p => p.id !== id)
      })),

      clearProjects: () => set({ projects: [] }),

      setFilter: (key, value) => set((state) => ({
        filters: { ...state.filters, [key]: value }
      })),

      setFilters: (newFilters) => set((state) => ({
        filters: { ...state.filters, ...newFilters }
      })),

      clearFilters: () => set({ filters: {} }),

      setLanguage: (language) => {
        set({ language });
        // Persist to localStorage
        localStorage.setItem('project-language', language);
        // Update document attributes
        document.documentElement.dir = language === 'he' ? 'rtl' : 'ltr';
        document.body.dir = language === 'he' ? 'rtl' : 'ltr';
        document.documentElement.lang = language === 'he' ? 'he' : 'en';
      },

      toggleTheme: () => set((state) => ({
        theme: state.theme === 'dark' ? 'light' : 'dark'
      })),

      setCurrentYear: (year) => set({ currentYear: year }),
      
      setViewMode: (mode) => set({ viewMode: mode }),
      
      setZoomLevel: (level) => set({ zoomLevel: Math.max(50, Math.min(150, level)) }),

      // Risk management
      addRisk: (projectId, riskData) => set((state) => ({
        projects: state.projects.map(p => 
          p.id === projectId 
            ? { 
                ...p, 
                risks: [
                  ...(p.risks || []), 
                  {
                    ...riskData,
                    id: crypto.randomUUID(),
                    projectId,
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                  }
                ],
                updatedAt: new Date().toISOString()
              }
            : p
        )
      })),

      updateRisk: (projectId, riskId, updates) => set((state) => ({
        projects: state.projects.map(p => 
          p.id === projectId 
            ? { 
                ...p, 
                risks: p.risks?.map(r => 
                  r.id === riskId ? { ...r, ...updates, updatedAt: new Date().toISOString() } : r
                ) || [],
                updatedAt: new Date().toISOString()
              }
            : p
        )
      })),

      deleteRisk: (projectId, riskId) => set((state) => ({
        projects: state.projects.map(p => 
          p.id === projectId 
            ? { 
                ...p, 
                risks: p.risks?.filter(r => r.id !== riskId) || [],
                updatedAt: new Date().toISOString()
              }
            : p
        )
      })),

      // Milestone management
      addMilestone: (projectId, milestoneData) => set((state) => ({
        projects: state.projects.map(p => 
          p.id === projectId 
            ? { 
                ...p, 
                milestones: [
                  ...(p.milestones || []), 
                  {
                    ...milestoneData,
                    id: crypto.randomUUID(),
                    projectId,
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                  }
                ],
                updatedAt: new Date().toISOString()
              }
            : p
        )
      })),

      updateMilestone: (projectId, milestoneId, updates) => set((state) => ({
        projects: state.projects.map(p => 
          p.id === projectId 
            ? { 
                ...p, 
                milestones: p.milestones?.map(m => 
                  m.id === milestoneId ? { ...m, ...updates, updatedAt: new Date().toISOString() } : m
                ) || [],
                updatedAt: new Date().toISOString()
              }
            : p
        )
      })),

      deleteMilestone: (projectId, milestoneId) => set((state) => ({
        projects: state.projects.map(p => 
          p.id === projectId 
            ? { 
                ...p, 
                milestones: p.milestones?.filter(m => m.id !== milestoneId) || [],
                updatedAt: new Date().toISOString()
              }
            : p
        )
      })),

      // Computed getters with memoization
      getFilteredProjects: () => {
        const state = get();
        const { projects, filters, currentYear } = state;
        
        // Create a cache key based on filters and projects
        const cacheKey = JSON.stringify({ 
          filters, 
          currentYear, 
          projectsLength: projects.length,
          lastUpdated: Math.max(...projects.map(p => typeof p.updatedAt === 'string' ? new Date(p.updatedAt).getTime() : 0))
        });
        
        // Simple memoization - in production, consider using a more robust solution
        if (state._lastCacheKey === cacheKey && state._cachedFilteredProjects) {
          return state._cachedFilteredProjects;
        }
        
        let filtered = [...projects];

        // Filter by search term
        if (filters.search) {
          const searchTerm = filters.search.toLowerCase();
          filtered = filtered.filter(p => 
            p.title.hebrew.toLowerCase().includes(searchTerm) ||
            p.title.english.toLowerCase().includes(searchTerm) ||
            p.description.hebrew.toLowerCase().includes(searchTerm) ||
            p.description.english.toLowerCase().includes(searchTerm) ||
            p.reqNumber.toLowerCase().includes(searchTerm)
          );
        }

        // Filter by status
        if (filters.status) {
          filtered = filtered.filter(p => p.status === filters.status);
        }

        // Filter by month
        if (filters.month !== undefined) {
          filtered = filtered.filter(p => {
            if (!p.startDate) return false;
            return new Date(p.startDate).getMonth() === filters.month;
          });
        }

        // Filter by year
        if (filters.year) {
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

        // Cache the result
        set({ _lastCacheKey: cacheKey, _cachedFilteredProjects: filtered });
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
