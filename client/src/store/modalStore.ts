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
  
  // Actions
  openProjectModal: (project: IProject) => void;
  closeProjectModal: () => void;
  
  openAddProjectModal: () => void;
  closeAddProjectModal: () => void;
  
  openEditProjectModal: (project: IProject) => void;
  closeEditProjectModal: () => void;
  
  openDeleteModal: (project: IProject) => void;
  closeDeleteModal: () => void;
  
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
  
  closeAllModals: () => set({
    isProjectModalOpen: false,
    selectedProject: null,
    isAddProjectModalOpen: false,
    isEditProjectModalOpen: false,
    editingProject: null,
    isDeleteModalOpen: false,
    deletingProject: null,
  }),
}));