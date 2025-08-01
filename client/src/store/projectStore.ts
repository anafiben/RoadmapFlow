import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { enableMapSet } from 'immer';
import debounce from 'lodash/debounce';
import { IProject, IRisk, IMilestone, Status } from '@/types';
import { initialProjects } from '@/data/initialProjects';

// Enable MapSet plugin for Immer to support Map and Set
enableMapSet();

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
  
  // Add cache
  _filteredProjectsCache: Map<string, IProject[]>;
  _lastCacheKey: string | null;
  
  // Loading states
  isLoading: boolean;
  error: string | null;
  
  // Actions
  addProject: (project: IProject) => void;
  updateProject: (id: string, updates: Partial<IProject>) => void;
  deleteProject: (id: string) => void;
  setFilter: (key: keyof ProjectFilters, value: any) => void;
  setFilters: (filters: Partial<ProjectFilters>) => void;
  setFiltersDebounced: (filters: Partial<ProjectFilters>) => void;
  clearFilters: () => void;
  setLanguage: (language: 'he' | 'en') => void;
  toggleTheme: () => void;
  setCurrentYear: (year: number) => void;
  setViewMode: (mode: ViewMode) => void;
  setZoomLevel: (level: number) => void;
  
  // Loading and error actions
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  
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

// Create debounced setter outside of store
const debouncedSetFilters = debounce((setFilters: (filters: Partial<ProjectFilters>) => void, filters: Partial<ProjectFilters>) => {
  setFilters(filters);
}, 300);

export const useProjectStore = create<ProjectStore>()(
  persist(
    immer((set, get) => ({
      // Initial state
      projects: initialProjects,
      filters: {},
      language: (typeof window !== 'undefined' ? localStorage.getItem('project-language') as 'he' | 'en' : null) || 'he',
      theme: 'dark',
      currentYear: new Date().getFullYear(),
      viewMode: 'year',
      zoomLevel: 100,
      
      // Cache initialization
      _filteredProjectsCache: new Map<string, IProject[]>(),
      _lastCacheKey: null,
      
      // Loading states
      isLoading: false,
      error: null,

      // Actions
      addProject: (projectData) => set((state) => {
        state.isLoading = true;
        state.error = null;
        try {
          state.projects.push(projectData);
          state._filteredProjectsCache.clear();
          state.isLoading = false;
        } catch (error) {
          state.error = 'Failed to add project';
          state.isLoading = false;
        }
      }),

      updateProject: (id, updates) => set((state) => {
        state.isLoading = true;
        state.error = null;
        try {
          const project = state.projects.find(p => p.id === id);
          if (project) {
            Object.assign(project, updates, { updatedAt: new Date().toISOString() });
            state._filteredProjectsCache.clear();
            state.isLoading = false;
          } else {
            throw new Error('Project not found');
          }
        } catch (error) {
          state.error = 'Failed to update project';
          state.isLoading = false;
        }
      }),

      deleteProject: (id) => set((state) => {
        state.isLoading = true;
        state.error = null;
        try {
          const index = state.projects.findIndex(p => p.id === id);
          if (index !== -1) {
            state.projects.splice(index, 1);
            state._filteredProjectsCache.clear();
            state.isLoading = false;
          } else {
            throw new Error('Project not found');
          }
        } catch (error) {
          state.error = 'Failed to delete project';
          state.isLoading = false;
        }
      }),

      setFilter: (key, value) => set((state) => {
        state.filters[key] = value;
        state._filteredProjectsCache.clear();
      }),

      setFilters: (newFilters) => set((state) => {
        Object.assign(state.filters, newFilters);
        state._filteredProjectsCache.clear();
      }),

      setFiltersDebounced: (filters: Partial<ProjectFilters>) => {
        debouncedSetFilters(get().setFilters, filters);
      },

      clearFilters: () => set((state) => {
        state.filters = {};
        state._filteredProjectsCache.clear();
      }),

      setLanguage: (language) => set((state) => {
        state.language = language;
        // Persist to localStorage
        localStorage.setItem('project-language', language);
        // Update document attributes
        document.documentElement.dir = language === 'he' ? 'rtl' : 'ltr';
        document.body.dir = language === 'he' ? 'rtl' : 'ltr';
        document.documentElement.lang = language === 'he' ? 'he' : 'en';
      }),

      toggleTheme: () => set((state) => {
        state.theme = state.theme === 'dark' ? 'light' : 'dark';
      }),

      setCurrentYear: (year) => set((state) => {
        state.currentYear = year;
        state._filteredProjectsCache.clear();
      }),
      
      setViewMode: (mode) => set((state) => {
        state.viewMode = mode;
      }),
      
      setZoomLevel: (level) => set((state) => {
        state.zoomLevel = Math.max(50, Math.min(150, level));
      }),

      // Loading and error actions
      setLoading: (loading) => set((state) => {
        state.isLoading = loading;
      }),

      setError: (error) => set((state) => {
        state.error = error;
      }),

      // Risk management
      addRisk: (projectId, riskData) => set((state) => {
        const project = state.projects.find(p => p.id === projectId);
        if (project) {
          if (!project.risks) project.risks = [];
          project.risks.push({
            ...riskData,
            id: crypto.randomUUID(),
            projectId,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          });
          project.updatedAt = new Date().toISOString();
          state._filteredProjectsCache.clear();
        }
      }),

      updateRisk: (projectId, riskId, updates) => set((state) => {
        const project = state.projects.find(p => p.id === projectId);
        if (project && project.risks) {
          const risk = project.risks.find(r => r.id === riskId);
          if (risk) {
            Object.assign(risk, updates, { updatedAt: new Date().toISOString() });
            project.updatedAt = new Date().toISOString();
            state._filteredProjectsCache.clear();
          }
        }
      }),

      deleteRisk: (projectId, riskId) => set((state) => {
        const project = state.projects.find(p => p.id === projectId);
        if (project && project.risks) {
          const index = project.risks.findIndex(r => r.id === riskId);
          if (index !== -1) {
            project.risks.splice(index, 1);
            project.updatedAt = new Date().toISOString();
            state._filteredProjectsCache.clear();
          }
        }
      }),

      // Milestone management
      addMilestone: (projectId, milestoneData) => set((state) => {
        const project = state.projects.find(p => p.id === projectId);
        if (project) {
          if (!project.milestones) project.milestones = [];
          project.milestones.push({
            ...milestoneData,
            id: crypto.randomUUID(),
            projectId,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          });
          project.updatedAt = new Date().toISOString();
          state._filteredProjectsCache.clear();
        }
      }),

      updateMilestone: (projectId, milestoneId, updates) => set((state) => {
        const project = state.projects.find(p => p.id === projectId);
        if (project && project.milestones) {
          const milestone = project.milestones.find(m => m.id === milestoneId);
          if (milestone) {
            Object.assign(milestone, updates, { updatedAt: new Date().toISOString() });
            project.updatedAt = new Date().toISOString();
            state._filteredProjectsCache.clear();
          }
        }
      }),

      deleteMilestone: (projectId, milestoneId) => set((state) => {
        const project = state.projects.find(p => p.id === projectId);
        if (project && project.milestones) {
          const index = project.milestones.findIndex(m => m.id === milestoneId);
          if (index !== -1) {
            project.milestones.splice(index, 1);
            project.updatedAt = new Date().toISOString();
            state._filteredProjectsCache.clear();
          }
        }
      }),

      // Computed getters with caching
      getFilteredProjects: () => {
        const state = get();
        const cacheKey = JSON.stringify({
          filters: state.filters,
          currentYear: state.currentYear,
          projectCount: state.projects.length
        });
        
        // Check cache
        if (state._lastCacheKey === cacheKey && state._filteredProjectsCache.has(cacheKey)) {
          return state._filteredProjectsCache.get(cacheKey)!;
        }
        
        let filtered = [...state.projects];

        // Filter by search term
        if (state.filters.search) {
          const searchTerm = state.filters.search.toLowerCase();
          filtered = filtered.filter(p => 
            p.title.hebrew.toLowerCase().includes(searchTerm) ||
            p.title.english.toLowerCase().includes(searchTerm) ||
            p.description.hebrew.toLowerCase().includes(searchTerm) ||
            p.description.english.toLowerCase().includes(searchTerm) ||
            p.reqNumber.toLowerCase().includes(searchTerm)
          );
        }

        // Filter by status
        if (state.filters.status) {
          filtered = filtered.filter(p => p.status === state.filters.status);
        }

        // Filter by month
        if (state.filters.month !== undefined) {
          filtered = filtered.filter(p => {
            if (!p.startDate) return false;
            return new Date(p.startDate).getMonth() === state.filters.month;
          });
        }

        // Filter by year
        if (state.filters.year) {
          filtered = filtered.filter(p => {
            if (!p.startDate) return false;
            return new Date(p.startDate).getFullYear() === state.filters.year;
          });
        } else {
          // Default to current year if no year filter
          filtered = filtered.filter(p => {
            if (!p.startDate) return true;
            return new Date(p.startDate).getFullYear() === state.currentYear;
          });
        }

        // Cache result before returning
        set((state) => {
          state._filteredProjectsCache.set(cacheKey, filtered);
          state._lastCacheKey = cacheKey;
        });
        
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
    })),
    {
      name: 'project-store',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        projects: state.projects,
        language: state.language,
        theme: state.theme,
        currentYear: state.currentYear,
        viewMode: state.viewMode,
        zoomLevel: state.zoomLevel,
        // Don't persist filters, cache, or loading states as they should reset on page load
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          // Reinitialize cache after rehydration
          state._filteredProjectsCache = new Map<string, IProject[]>();
          state._lastCacheKey = null;
          state.isLoading = false;
          state.error = null;
          state.filters = {};
        }
      },
    }
  )
);