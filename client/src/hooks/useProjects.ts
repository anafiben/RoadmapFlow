import { useProjectStore } from '@/store/projectStore';
import { IProject, Status } from '@/types';

// Custom hook for easy access to projects and project-related functionality
export const useProjects = () => {
  const store = useProjectStore();
  
  return {
    // Data
    projects: store.projects,
    filteredProjects: store.getFilteredProjects(),
    stats: store.getProjectStats(),
    filters: store.filters,
    language: store.language,
    theme: store.theme,
    currentYear: store.currentYear,
    viewMode: store.viewMode,
    zoomLevel: store.zoomLevel,
    
    // Actions
    addProject: store.addProject,
    updateProject: store.updateProject,
    deleteProject: store.deleteProject,
    setFilter: store.setFilter,
    setFilters: store.setFilters,
    clearFilters: store.clearFilters,
    setLanguage: store.setLanguage,
    toggleTheme: store.toggleTheme,
    setCurrentYear: store.setCurrentYear,
    setViewMode: store.setViewMode,
    setZoomLevel: store.setZoomLevel,
  };
};

// Hook for project filtering
export const useProjectFilters = () => {
  const { filters, setFilter, clearFilters } = useProjects();
  
  const setStatusFilter = (status: Status[]) => setFilter('status', status);
  const setMonthFilter = (month: number) => setFilter('month', month);
  const setYearFilter = (year: number) => setFilter('year', year);
  
  return {
    filters,
    setStatusFilter,
    setMonthFilter,
    setYearFilter,
    clearFilters,
  };
};

// Hook for getting a specific project
export const useProject = (id: string) => {
  const { projects } = useProjects();
  return projects.find(p => p.id === id);
};

// Hook for project statistics
export const useProjectStats = () => {
  const { stats } = useProjects();
  return stats;
};
