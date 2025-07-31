import { useEffect } from 'react';
import { useModalStore } from '@/store/modalStore';

export const useKeyboardShortcuts = () => {
  const { openAddProjectModal, closeAllModals } = useModalStore();

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Ignore shortcuts when user is typing in an input/textarea
      const activeElement = document.activeElement as HTMLElement;
      const isTyping = activeElement?.tagName === 'INPUT' || 
                      activeElement?.tagName === 'TEXTAREA' || 
                      (activeElement as HTMLElement)?.contentEditable === 'true';

      // ESC - Close all modals
      if (event.key === 'Escape') {
        closeAllModals();
        return;
      }

      // Skip other shortcuts if user is typing
      if (isTyping) return;

      // Ctrl+N / Cmd+N - New project
      if ((event.ctrlKey || event.metaKey) && event.key === 'n') {
        event.preventDefault();
        openAddProjectModal();
        return;
      }

      // / - Focus search
      if (event.key === '/') {
        event.preventDefault();
        const searchInput = document.querySelector('input[placeholder*="חיפוש"], input[placeholder*="Search"]') as HTMLInputElement;
        if (searchInput) {
          searchInput.focus();
          searchInput.select();
        }
        return;
      }

      // ? - Show keyboard shortcuts help (future implementation)
      if (event.key === '?') {
        event.preventDefault();
        // Could open a help modal with shortcuts
        console.log('Keyboard shortcuts help (not implemented yet)');
        return;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [openAddProjectModal, closeAllModals]);
};

// Hook for component-specific shortcuts
export const useModalKeyboardShortcuts = (isOpen: boolean, onClose: () => void) => {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);
};

// Keyboard shortcut information for help/documentation
export const keyboardShortcuts = {
  hebrew: [
    { key: 'Ctrl+N', description: 'פרויקט חדש' },
    { key: '/', description: 'מיקוד בחיפוש' },
    { key: 'Esc', description: 'סגירת חלונות' },
    { key: '?', description: 'עזרה (בעתיד)' }
  ],
  english: [
    { key: 'Ctrl+N', description: 'New project' },
    { key: '/', description: 'Focus search' },
    { key: 'Esc', description: 'Close modals' },
    { key: '?', description: 'Help (coming soon)' }
  ]
};