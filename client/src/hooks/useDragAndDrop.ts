import { useState, useCallback } from 'react';
import { useProjects } from '@/hooks/useProjects';
import { useToast } from '@/hooks/use-toast';
import { useTranslation } from '@/hooks/useTranslation';
import type { IProject } from '@/types';
import { format, addMonths, startOfMonth } from 'date-fns';

interface DragState {
  isDragging: boolean;
  draggedTask: IProject | null;
  selectedTasks: Set<string>;
  dragHistory: DragOperation[];
  dragHistoryIndex: number;
}

interface DragOperation {
  type: 'move';
  taskIds: string[];
  fromDate: string;
  toDate: string;
  timestamp: number;
}

interface DropTarget {
  month: number;
  year: number;
  isValid: boolean;
}

export function useDragAndDrop() {
  const { projects, updateProject } = useProjects();
  const { toast } = useToast();
  const { t, isRTL } = useTranslation();

  const [dragState, setDragState] = useState<DragState>({
    isDragging: false,
    draggedTask: null,
    selectedTasks: new Set(),
    dragHistory: [],
    dragHistoryIndex: -1
  });

  // Get selected tasks or just the dragged task
  const getTasksToMove = useCallback((taskId: string) => {
    const selectedTaskIds = Array.from(dragState.selectedTasks);
    if (selectedTaskIds.includes(taskId)) {
      return selectedTaskIds;
    }
    return [taskId];
  }, [dragState.selectedTasks]);

  // Calculate new dates based on drop target
  const calculateNewDates = useCallback((originalProject: IProject, targetMonth: number, targetYear: number) => {
    const targetDate = startOfMonth(new Date(targetYear, targetMonth));
    const originalStartDate = originalProject.startDate ? new Date(originalProject.startDate) : targetDate;
    const originalEndDate = originalProject.endDate ? new Date(originalProject.endDate) : addMonths(targetDate, 1);
    
    // Calculate duration in days
    const durationMs = originalEndDate.getTime() - originalStartDate.getTime();
    const durationDays = Math.max(1, Math.ceil(durationMs / (1000 * 60 * 60 * 24)));
    
    // Set new start date to the target month
    const newStartDate = targetDate;
    const newEndDate = new Date(newStartDate.getTime() + durationMs);
    
    return {
      startDate: newStartDate.toISOString(),
      endDate: newEndDate.toISOString()
    };
  }, []);

  // Validate drop target
  const validateDropTarget = useCallback((targetMonth: number, targetYear: number, taskIds: string[]) => {
    // Check if target is in the future or current month
    const now = new Date();
    const targetDate = new Date(targetYear, targetMonth);
    const isValidDate = targetDate >= startOfMonth(now);

    // Check for conflicts with other tasks
    const tasksToMove = taskIds.map(id => projects.find(p => p.id === id)).filter(Boolean) as IProject[];
    const otherTasks = projects.filter(p => !taskIds.includes(p.id));
    
    let hasConflicts = false;
    for (const task of tasksToMove) {
      const newDates = calculateNewDates(task, targetMonth, targetYear);
      const newStart = new Date(newDates.startDate);
      const newEnd = new Date(newDates.endDate);
      
      // Check for team member conflicts
      if (task.teamMembers && task.teamMembers.length > 0) {
        const conflictingTasks = otherTasks.filter(otherTask => {
          if (!otherTask.startDate || !otherTask.endDate || !otherTask.teamMembers) return false;
          
          const otherStart = new Date(otherTask.startDate);
          const otherEnd = new Date(otherTask.endDate);
          
          // Check date overlap
          const hasDateOverlap = newStart < otherEnd && newEnd > otherStart;
          
          // Check team member overlap
          const hasTeamOverlap = task.teamMembers.some(member => 
            otherTask.teamMembers!.includes(member)
          );
          
          return hasDateOverlap && hasTeamOverlap;
        });
        
        if (conflictingTasks.length > 0) {
          hasConflicts = true;
          break;
        }
      }
    }

    return {
      isValid: isValidDate && !hasConflicts,
      reason: !isValidDate ? 'Cannot move tasks to past dates' : 
              hasConflicts ? 'Team member scheduling conflict detected' : null
    };
  }, [projects, calculateNewDates]);

  // Handle drag start
  const handleDragStart = useCallback((task: IProject) => {
    setDragState(prev => ({
      ...prev,
      isDragging: true,
      draggedTask: task
    }));
  }, []);

  // Handle drag end
  const handleDragEnd = useCallback(async (targetMonth: number, targetYear: number) => {
    if (!dragState.draggedTask) return;

    const taskIds = getTasksToMove(dragState.draggedTask.id);
    const validation = validateDropTarget(targetMonth, targetYear, taskIds);

    if (!validation.isValid) {
      toast({
        title: isRTL ? 'לא ניתן להעביר משימה' : 'Cannot move task',
        description: validation.reason || (isRTL ? 'העברה לא חוקית' : 'Invalid drop target'),
        variant: 'destructive',
      });
      
      setDragState(prev => ({
        ...prev,
        isDragging: false,
        draggedTask: null
      }));
      return;
    }

    try {
      const updates: { id: string; data: Partial<IProject> }[] = [];
      const originalDates: { id: string; startDate: string; endDate: string }[] = [];

      for (const taskId of taskIds) {
        const task = projects.find(p => p.id === taskId);
        if (task) {
          // Store original dates for undo
          originalDates.push({
            id: taskId,
            startDate: task.startDate ? task.startDate.toString() : '',
            endDate: task.endDate ? task.endDate.toString() : ''
          });

          const newDates = calculateNewDates(task, targetMonth, targetYear);
          updates.push({
            id: taskId,
            data: {
              startDate: new Date(newDates.startDate),
              endDate: new Date(newDates.endDate)
            }
          });
        }
      }

      // Update projects one by one
      for (const update of updates) {
        await updateProject(update.id, update.data);
      }

      // Add to drag history for undo/redo
      const operation: DragOperation = {
        type: 'move',
        taskIds,
        fromDate: dragState.draggedTask.startDate ? dragState.draggedTask.startDate.toString() : '',
        toDate: updates[0]?.data.startDate ? updates[0].data.startDate.toString() : '',
        timestamp: Date.now()
      };

      setDragState(prev => ({
        ...prev,
        isDragging: false,
        draggedTask: null,
        dragHistory: [...prev.dragHistory.slice(0, prev.dragHistoryIndex + 1), operation],
        dragHistoryIndex: prev.dragHistoryIndex + 1
      }));

      toast({
        title: isRTL ? 'המשימה הועברה בהצלחה' : 'Task moved successfully',
        description: taskIds.length > 1 ? 
          (isRTL ? `${taskIds.length} משימות הועברו` : `${taskIds.length} tasks moved`) :
          (isRTL ? `הועבר ל${format(new Date(targetYear, targetMonth), 'MMM yyyy')}` : 
           `Moved to ${format(new Date(targetYear, targetMonth), 'MMM yyyy')}`),
      });

    } catch (error) {
      toast({
        title: isRTL ? 'שגיאה בהעברת המשימה' : 'Error moving task',
        description: isRTL ? 'אירעה שגיאה בעת העברת המשימה' : 'An error occurred while moving the task',
        variant: 'destructive',
      });
    }

    setDragState(prev => ({
      ...prev,
      isDragging: false,
      draggedTask: null
    }));
  }, [dragState.draggedTask, getTasksToMove, validateDropTarget, updateProject, toast, isRTL, projects, calculateNewDates]);

  // Handle task selection
  const toggleTaskSelection = useCallback((taskId: string, isSelected: boolean) => {
    setDragState(prev => {
      const newSelected = new Set(prev.selectedTasks);
      if (isSelected) {
        newSelected.add(taskId);
      } else {
        newSelected.delete(taskId);
      }
      return {
        ...prev,
        selectedTasks: newSelected
      };
    });
  }, []);

  // Clear selection
  const clearSelection = useCallback(() => {
    setDragState(prev => ({
      ...prev,
      selectedTasks: new Set()
    }));
  }, []);

  // Undo last drag operation
  const undo = useCallback(async () => {
    if (dragState.dragHistoryIndex < 0) return;

    const operation = dragState.dragHistory[dragState.dragHistoryIndex];
    if (operation.type === 'move') {
      try {
        // Restore original dates
        const updates = operation.taskIds.map(taskId => {
          const task = projects.find(p => p.id === taskId);
          if (task) {
            return {
              id: taskId,
              data: {
                startDate: new Date(operation.fromDate),
                endDate: task.endDate // Keep current end date for now, could be improved
              }
            };
          }
          return null;
        }).filter(Boolean) as { id: string; data: Partial<IProject> }[];

        // Update projects one by one
        for (const update of updates) {
          await updateProject(update.id, update.data);
        }

        setDragState(prev => ({
          ...prev,
          dragHistoryIndex: prev.dragHistoryIndex - 1
        }));

        toast({
          title: isRTL ? 'פעולה בוטלה' : 'Action undone',
          description: isRTL ? 'העברת המשימה בוטלה' : 'Task move has been undone',
        });

      } catch (error) {
        toast({
          title: isRTL ? 'שגיאה בביטול הפעולה' : 'Error undoing action',
          description: isRTL ? 'לא ניתן לבטל את הפעולה' : 'Could not undo the action',
          variant: 'destructive',
        });
      }
    }
  }, [dragState.dragHistory, dragState.dragHistoryIndex, projects, updateProject, toast, isRTL]);

  // Redo last undone operation
  const redo = useCallback(async () => {
    if (dragState.dragHistoryIndex >= dragState.dragHistory.length - 1) return;

    const operation = dragState.dragHistory[dragState.dragHistoryIndex + 1];
    if (operation.type === 'move') {
      try {
        const updates = operation.taskIds.map(taskId => ({
          id: taskId,
          data: {
            startDate: new Date(operation.toDate),
            // Keep the current end date for now
          }
        }));

        // Update projects one by one
        for (const update of updates) {
          await updateProject(update.id, update.data);
        }

        setDragState(prev => ({
          ...prev,
          dragHistoryIndex: prev.dragHistoryIndex + 1
        }));

        toast({
          title: isRTL ? 'פעולה חזרה' : 'Action redone',
          description: isRTL ? 'העברת המשימה חזרה' : 'Task move has been redone',
        });

      } catch (error) {
        toast({
          title: isRTL ? 'שגיאה בחזרה על הפעולה' : 'Error redoing action',
          description: isRTL ? 'לא ניתן לחזור על הפעולה' : 'Could not redo the action',
          variant: 'destructive',
        });
      }
    }
  }, [dragState.dragHistory, dragState.dragHistoryIndex, updateProject, toast, isRTL]);

  // Get drop target info
  const getDropTarget = useCallback((month: number, year: number): DropTarget => {
    const validation = validateDropTarget(month, year, dragState.draggedTask ? [dragState.draggedTask.id] : []);
    return {
      month,
      year,
      isValid: validation.isValid
    };
  }, [validateDropTarget, dragState.draggedTask]);

  return {
    dragState,
    handleDragStart,
    handleDragEnd,
    toggleTaskSelection,
    clearSelection,
    undo,
    redo,
    getDropTarget,
    canUndo: dragState.dragHistoryIndex >= 0,
    canRedo: dragState.dragHistoryIndex < dragState.dragHistory.length - 1,
    selectedCount: dragState.selectedTasks.size
  };
}