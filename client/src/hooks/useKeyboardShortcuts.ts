import { useEffect, useCallback } from 'react';
import { useDragAndDrop } from './useDragAndDrop';
import { useTranslation } from './useTranslation';
import { useToast } from './use-toast';

export function useKeyboardShortcuts() {
  const { undo, redo, canUndo, canRedo, clearSelection, selectedCount } = useDragAndDrop();
  const { isRTL } = useTranslation();
  const { toast } = useToast();

  const handleKeyboardShortcuts = useCallback((event: KeyboardEvent) => {
    // Check if we're in an input field or contenteditable element
    const target = event.target as HTMLElement;
    const isInputField = target.tagName === 'INPUT' || 
                        target.tagName === 'TEXTAREA' || 
                        target.contentEditable === 'true';

    // Don't intercept shortcuts when user is typing
    if (isInputField) {
      return;
    }

    // Handle Ctrl/Cmd + Z (Undo)
    if ((event.ctrlKey || event.metaKey) && event.key === 'z' && !event.shiftKey) {
      if (canUndo) {
        event.preventDefault();
        undo();
        toast({
          title: isRTL ? 'פעולה בוטלה' : 'Action undone',
          description: isRTL ? 'הפעולה האחרונה בוטלה בהצלחה' : 'Last action has been undone',
        });
      }
      return;
    }

    // Handle Ctrl/Cmd + Shift + Z or Ctrl/Cmd + Y (Redo)
    if (((event.ctrlKey || event.metaKey) && event.key === 'z' && event.shiftKey) ||
        ((event.ctrlKey || event.metaKey) && event.key === 'y')) {
      if (canRedo) {
        event.preventDefault();
        redo();
        toast({
          title: isRTL ? 'פעולה חזרה' : 'Action redone',
          description: isRTL ? 'הפעולה חזרה בהצלחה' : 'Action has been redone',
        });
      }
      return;
    }

    // Handle Escape (Clear selection)
    if (event.key === 'Escape' && selectedCount > 0) {
      event.preventDefault();
      clearSelection();
      toast({
        title: isRTL ? 'בחירה נוקתה' : 'Selection cleared',
        description: isRTL ? `${selectedCount} משימות בוטלו מהבחירה` : `${selectedCount} tasks deselected`,
      });
      return;
    }

    // Handle F1 (Help - could be extended)
    if (event.key === 'F1' && !event.ctrlKey && !event.metaKey) {
      event.preventDefault();
      toast({
        title: isRTL ? 'עזרה' : 'Help',
        description: isRTL ? 
          'Ctrl+Z: ביטול, Ctrl+Y: חזרה, Escape: ביטול בחירה, Ctrl+לחיצה: בחירה מרובה' :
          'Ctrl+Z: Undo, Ctrl+Y: Redo, Escape: Clear selection, Ctrl+Click: Multi-select',
      });
      return;
    }

  }, [canUndo, canRedo, undo, redo, selectedCount, clearSelection, toast, isRTL]);

  useEffect(() => {
    document.addEventListener('keydown', handleKeyboardShortcuts);
    return () => document.removeEventListener('keydown', handleKeyboardShortcuts);
  }, [handleKeyboardShortcuts]);

  return {
    canUndo,
    canRedo,
    selectedCount,
    undo,
    redo,
    clearSelection
  };
}