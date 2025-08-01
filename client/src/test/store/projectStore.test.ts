import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useProjectStore } from '@/store/projectStore';
import { IProject } from '@/types';

// Mock localStorage
const mockLocalStorage = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
};

Object.defineProperty(window, 'localStorage', {
  value: mockLocalStorage,
});

// Test project data
const mockProject: IProject = {
  id: 'test-project-1',
  reqNumber: 'REQ-2024-001',
  title: {
    hebrew: 'פרויקט בדיקה',
    english: 'Test Project'
  },
  description: {
    hebrew: 'תיאור פרויקט הבדיקה',
    english: 'Test project description'
  },
  status: 'active',
  priority: 'high',
  progress: 50,
  startDate: new Date('2024-01-01'),
  endDate: new Date('2024-12-31'),
  teamMembers: ['John Doe', 'Jane Smith'],
  tasks: [],
  tags: ['test', 'demo'],
  risks: [],
  milestones: [],
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01')
};

describe('ProjectStore', () => {
  beforeEach(() => {
    // Reset store state before each test
    useProjectStore.setState({
      projects: [],
      filters: {},
      language: 'he',
      theme: 'dark',
      currentYear: 2024,
      viewMode: 'year',
      zoomLevel: 100
    });
    vi.clearAllMocks();
  });

  describe('Project Management', () => {
    it('should add a new project', () => {
      const store = useProjectStore.getState();
      
      store.addProject(mockProject);
      
      const updatedStore = useProjectStore.getState();
      expect(updatedStore.projects).toHaveLength(1);
      expect(updatedStore.projects[0]).toEqual(mockProject);
    });

    it('should update an existing project', () => {
      const store = useProjectStore.getState();
      
      // Add project first
      store.addProject(mockProject);
      
      // Update project
      const updates = {
        progress: 75,
        status: 'completed' as const,
        title: {
          hebrew: 'פרויקט מעודכן',
          english: 'Updated Project'
        }
      };
      
      store.updateProject(mockProject.id, updates);
      
      const updatedStore = useProjectStore.getState();
      const updatedProject = updatedStore.projects[0];
      
      expect(updatedProject.progress).toBe(75);
      expect(updatedProject.status).toBe('completed');
      expect(updatedProject.title.hebrew).toBe('פרויקט מעודכן');
      expect(updatedProject.updatedAt).toBeInstanceOf(Date);
    });

    it('should delete a project', () => {
      const store = useProjectStore.getState();
      
      // Add project first
      store.addProject(mockProject);
      expect(useProjectStore.getState().projects).toHaveLength(1);
      
      // Delete project
      store.deleteProject(mockProject.id);
      
      const updatedStore = useProjectStore.getState();
      expect(updatedStore.projects).toHaveLength(0);
    });

    it('should clear all projects', () => {
      const store = useProjectStore.getState();
      
      // Add multiple projects
      store.addProject(mockProject);
      store.addProject({ ...mockProject, id: 'test-2', reqNumber: 'REQ-2024-002' });
      expect(useProjectStore.getState().projects).toHaveLength(2);
      
      // Clear all projects
      store.clearProjects();
      
      const updatedStore = useProjectStore.getState();
      expect(updatedStore.projects).toHaveLength(0);
    });
  });

  describe('Filter Management', () => {
    it('should set individual filters', () => {
      const store = useProjectStore.getState();
      
      store.setFilter('status', 'active');
      store.setFilter('priority', 'high');
      
      const updatedStore = useProjectStore.getState();
      expect(updatedStore.filters.status).toBe('active');
      expect(updatedStore.filters.priority).toBe('high');
    });

    it('should set multiple filters at once', () => {
      const store = useProjectStore.getState();
      
      const filters = {
        status: 'completed',
        month: 5,
        search: 'test project'
      };
      
      store.setFilters(filters);
      
      const updatedStore = useProjectStore.getState();
      expect(updatedStore.filters).toEqual(filters);
    });

    it('should clear all filters', () => {
      const store = useProjectStore.getState();
      
      // Set some filters first
      store.setFilters({ status: 'active', priority: 'high' });
      expect(Object.keys(useProjectStore.getState().filters)).toHaveLength(2);
      
      // Clear filters
      store.clearFilters();
      
      const updatedStore = useProjectStore.getState();
      expect(updatedStore.filters).toEqual({});
    });
  });

  describe('Language and Theme Management', () => {
    it('should set language and persist to localStorage', () => {
      const store = useProjectStore.getState();
      
      store.setLanguage('en');
      
      const updatedStore = useProjectStore.getState();
      expect(updatedStore.language).toBe('en');
      expect(mockLocalStorage.setItem).toHaveBeenCalledWith('project-language', 'en');
    });

    it('should toggle theme', () => {
      const store = useProjectStore.getState();
      
      // Initial theme is dark
      expect(store.theme).toBe('dark');
      
      store.toggleTheme();
      
      const updatedStore = useProjectStore.getState();
      expect(updatedStore.theme).toBe('light');
      
      // Toggle again
      store.toggleTheme();
      expect(useProjectStore.getState().theme).toBe('dark');
    });
  });

  describe('View Settings', () => {
    it('should set current year', () => {
      const store = useProjectStore.getState();
      
      store.setCurrentYear(2025);
      
      const updatedStore = useProjectStore.getState();
      expect(updatedStore.currentYear).toBe(2025);
    });

    it('should set view mode', () => {
      const store = useProjectStore.getState();
      
      store.setViewMode('month');
      
      const updatedStore = useProjectStore.getState();
      expect(updatedStore.viewMode).toBe('month');
    });

    it('should set zoom level within bounds', () => {
      const store = useProjectStore.getState();
      
      // Test normal zoom level
      store.setZoomLevel(125);
      expect(useProjectStore.getState().zoomLevel).toBe(125);
      
      // Test minimum bound
      store.setZoomLevel(25);
      expect(useProjectStore.getState().zoomLevel).toBe(50);
      
      // Test maximum bound
      store.setZoomLevel(200);
      expect(useProjectStore.getState().zoomLevel).toBe(150);
    });
  });

  describe('Computed Properties', () => {
    it('should calculate stats correctly', () => {
      const store = useProjectStore.getState();
      
      // Add projects with different statuses
      const projects = [
        { ...mockProject, id: '1', status: 'active' as const },
        { ...mockProject, id: '2', status: 'completed' as const },
        { ...mockProject, id: '3', status: 'pending' as const },
        { ...mockProject, id: '4', status: 'active' as const }
      ];
      
      projects.forEach(project => store.addProject(project));
      
      const updatedStore = useProjectStore.getState();
      const stats = updatedStore.getProjectStats();
      expect(stats.total).toBe(4);
      expect(stats.active).toBe(2);
      expect(stats.completed).toBe(1);
      expect(stats.pending).toBe(1);
    });

    it('should filter projects correctly', () => {
      const store = useProjectStore.getState();
      
      // Add projects
      const projects = [
        { ...mockProject, id: '1', status: 'active' as const, priority: 'high' as const },
        { ...mockProject, id: '2', status: 'completed' as const, priority: 'medium' as const },
        { ...mockProject, id: '3', status: 'active' as const, priority: 'low' as const }
      ];
      
      projects.forEach(project => store.addProject(project));
      
      // Set filter for active projects
      store.setFilter('status', 'active');
      
      const updatedStore = useProjectStore.getState();
      const filteredProjects = updatedStore.getFilteredProjects();
      
      expect(filteredProjects).toHaveLength(2);
      expect(filteredProjects.every(p => p.status === 'active')).toBe(true);
    });
  });
});