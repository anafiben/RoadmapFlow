import { create } from 'zustand';
import type { IProject } from '@/types';

interface ModalStore {
  // Project Details Modal
  isProjectModalOpen: boolean;
  selectedProject: IProject | null;
  
  // Add Project Modal
  isAddProjectModalOpen: boolean;
  
  // Edit Project Modal
  isEditProjectModalOpen: boolean;
  editingProject: IProject | null;
  
  // Delete Confirm Modal
  isDeleteModalOpen: boolean;
  deletingProject: IProject | null;
  
  // Export Modal
  isExportModalOpen: boolean;
  
  // Import Modal
  isImportModalOpen: boolean;
  
  // Actions
  openProjectModal: (project: IProject) => void;
  closeProjectModal: () => void;
  
  openAddProjectModal: () => void;
  closeAddProjectModal: () => void;
  
  openEditProjectModal: (project: IProject) => void;
  closeEditProjectModal: () => void;
  
  openDeleteModal: (project: IProject) => void;
  closeDeleteModal: () => void;
  
  openExportModal: () => void;
  closeExportModal: () => void;
  
  openImportModal: () => void;
  closeImportModal: () => void;
  
  closeAllModals: () => void;
}

export const useModalStore = create<ModalStore>((set) => ({
  // Project Details Modal
  isProjectModalOpen: false,
  selectedProject: null,
  
  // Add Project Modal
  isAddProjectModalOpen: false,
  
  // Edit Project Modal
  isEditProjectModalOpen: false,
  editingProject: null,
  
  // Delete Confirm Modal
  isDeleteModalOpen: false,
  deletingProject: null,
  
  // Export Modal
  isExportModalOpen: false,
  
  // Import Modal
  isImportModalOpen: false,
  
  // Actions
  openProjectModal: (project) => set({ 
    isProjectModalOpen: true, 
    selectedProject: project 
  }),
  
  closeProjectModal: () => set({ 
    isProjectModalOpen: false, 
    selectedProject: null 
  }),
  
  openAddProjectModal: () => set({ 
    isAddProjectModalOpen: true 
  }),
  
  closeAddProjectModal: () => set({ 
    isAddProjectModalOpen: false 
  }),
  
  openEditProjectModal: (project) => set({ 
    isEditProjectModalOpen: true, 
    editingProject: project 
  }),
  
  closeEditProjectModal: () => set({ 
    isEditProjectModalOpen: false, 
    editingProject: null 
  }),
  
  openDeleteModal: (project) => set({ 
    isDeleteModalOpen: true, 
    deletingProject: project 
  }),
  
  closeDeleteModal: () => set({ 
    isDeleteModalOpen: false, 
    deletingProject: null 
  }),
  
  openExportModal: () => set({ 
    isExportModalOpen: true 
  }),
  
  closeExportModal: () => set({ 
    isExportModalOpen: false 
  }),
  
  openImportModal: () => set({ 
    isImportModalOpen: true 
  }),
  
  closeImportModal: () => set({ 
    isImportModalOpen: false 
  }),
  
  closeAllModals: () => set({
    isProjectModalOpen: false,
    selectedProject: null,
    isAddProjectModalOpen: false,
    isEditProjectModalOpen: false,
    editingProject: null,
    isDeleteModalOpen: false,
    deletingProject: null,
    isExportModalOpen: false,
    isImportModalOpen: false,
  }),
}));