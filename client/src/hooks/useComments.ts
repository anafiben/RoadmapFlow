import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { IComment, IDecision, CommentFilters, DecisionFilters, CommentType } from '@/types/comments';

interface CommentStore {
  // State
  comments: IComment[];
  decisions: IDecision[];
  
  // Actions
  addComment: (commentData: Omit<IComment, 'id' | 'createdAt'>) => void;
  updateComment: (id: string, updates: Partial<IComment>) => void;
  deleteComment: (id: string) => void;
  
  addDecision: (decisionData: Omit<IDecision, 'id' | 'createdAt'>) => void;
  updateDecision: (id: string, updates: Partial<IDecision>) => void;
  deleteDecision: (id: string) => void;
  
  // Getters
  getCommentsByProject: (projectId: string) => IComment[];
  getDecisionsByProject: (projectId: string) => IDecision[];
  getUnreadCount: (projectId: string) => number;
}

const useCommentStore = create<CommentStore>()(
  persist(
    (set, get) => ({
      // Initial state
      comments: [],
      decisions: [],
      
      // Comment actions
      addComment: (commentData) => {
        const newComment: IComment = {
          ...commentData,
          id: crypto.randomUUID(),
          createdAt: new Date(),
        };
        
        set((state) => ({
          comments: [...state.comments, newComment]
        }));
      },
      
      updateComment: (id, updates) => {
        set((state) => ({
          comments: state.comments.map(comment =>
            comment.id === id 
              ? { ...comment, ...updates, updatedAt: new Date() }
              : comment
          )
        }));
      },
      
      deleteComment: (id) => {
        set((state) => ({
          comments: state.comments.filter(comment => comment.id !== id)
        }));
      },
      
      // Decision actions
      addDecision: (decisionData) => {
        const newDecision: IDecision = {
          ...decisionData,
          id: crypto.randomUUID(),
          createdAt: new Date(),
        };
        
        set((state) => ({
          decisions: [...state.decisions, newDecision]
        }));
      },
      
      updateDecision: (id, updates) => {
        set((state) => ({
          decisions: state.decisions.map(decision =>
            decision.id === id 
              ? { ...decision, ...updates }
              : decision
          )
        }));
      },
      
      deleteDecision: (id) => {
        set((state) => ({
          decisions: state.decisions.filter(decision => decision.id !== id)
        }));
      },
      
      // Getters
      getCommentsByProject: (projectId) => {
        const state = get();
        return state.comments
          .filter(comment => comment.projectId === projectId)
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      },
      
      getDecisionsByProject: (projectId) => {
        const state = get();
        return state.decisions
          .filter(decision => decision.projectId === projectId)
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      },
      
      getUnreadCount: (projectId) => {
        const state = get();
        // Simple implementation - in real app, track read status per user
        const recentComments = state.comments
          .filter(comment => comment.projectId === projectId)
          .filter(comment => {
            const daysSinceCreated = (Date.now() - new Date(comment.createdAt).getTime()) / (1000 * 60 * 60 * 24);
            return daysSinceCreated < 1; // Comments from last 24 hours
          });
        return recentComments.length;
      },
    }),
    {
      name: 'comment-store',
    }
  )
);

// Hook for easy access to comments functionality
export const useComments = () => {
  const store = useCommentStore();
  
  return {
    // Data
    comments: store.comments,
    decisions: store.decisions,
    
    // Actions
    addComment: store.addComment,
    updateComment: store.updateComment,
    deleteComment: store.deleteComment,
    addDecision: store.addDecision,
    updateDecision: store.updateDecision,
    deleteDecision: store.deleteDecision,
    
    // Getters
    getCommentsByProject: store.getCommentsByProject,
    getDecisionsByProject: store.getDecisionsByProject,
    getUnreadCount: store.getUnreadCount,
    
    // Loading state (for future API integration)
    isLoading: false,
  };
};

// Hook for filtering comments
export const useCommentFilters = () => {
  const { comments } = useComments();
  
  const filterComments = (projectId: string, filters: CommentFilters) => {
    let filtered = comments.filter(c => c.projectId === projectId);
    
    if (filters.type) {
      filtered = filtered.filter(c => c.type === filters.type);
    }
    
    if (filters.author) {
      filtered = filtered.filter(c => 
        c.author.name.toLowerCase().includes(filters.author!.toLowerCase())
      );
    }
    
    if (filters.dateFrom) {
      filtered = filtered.filter(c => new Date(c.createdAt) >= filters.dateFrom!);
    }
    
    if (filters.dateTo) {
      filtered = filtered.filter(c => new Date(c.createdAt) <= filters.dateTo!);
    }
    
    if (filters.search) {
      const query = filters.search.toLowerCase();
      filtered = filtered.filter(c => 
        c.content.toLowerCase().includes(query) ||
        c.author.name.toLowerCase().includes(query)
      );
    }
    
    return filtered;
  };
  
  return { filterComments };
};