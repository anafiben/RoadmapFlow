import { create } from 'zustand';
import type { IProject } from '@/types';

interface ModalStore {
  isOpen: boolean;
  selectedProject: IProject | null;
  
  openProjectModal: (project: IProject) => void;
  closeModal: () => void;
}

export const useModalStore = create<ModalStore>((set) => ({
  isOpen: false,
  selectedProject: null,
  
  openProjectModal: (project) => set({ 
    isOpen: true, 
    selectedProject: project 
  }),
  
  closeModal: () => set({ 
    isOpen: false, 
    selectedProject: null 
  }),
}));