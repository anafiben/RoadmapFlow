import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Plus, Calendar, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/useTranslation';
import { useDragAndDrop } from '@/hooks/useDragAndDrop';
import DraggableTaskCard from './DraggableTaskCard';
import type { IProject } from '@/types';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { he, enUS } from 'date-fns/locale';

interface DroppableMonthCellProps {
  month: number;
  year: number;
  tasks: IProject[];
  onAddTask?: () => void;
  onTaskClick?: (task: IProject) => void;
  className?: string;
}

export default function DroppableMonthCell({
  month,
  year,
  tasks,
  onAddTask,
  onTaskClick,
  className
}: DroppableMonthCellProps) {
  const { t, isRTL } = useTranslation();
  const { dragState, toggleTaskSelection, getDropTarget } = useDragAndDrop();
  
  const dropId = `month-${year}-${month}`;
  const monthDate = new Date(year, month);
  const dropTarget = getDropTarget(month, year);
  
  const {
    isOver,
    setNodeRef,
    active
  } = useDroppable({
    id: dropId,
    data: {
      type: 'month',
      month,
      year,
      accepts: ['task']
    }
  });

  const isDragActive = active && active.data.current?.type === 'task';
  const canDrop = isDragActive && dropTarget.isValid;
  const invalidDrop = isDragActive && !dropTarget.isValid;

  const handleTaskSelect = (task: IProject, selected: boolean) => {
    toggleTaskSelection(task.id, selected);
  };

  const handleTaskClick = (task: IProject) => {
    if (onTaskClick) {
      onTaskClick(task);
    }
  };

  const taskIds = tasks.map(task => task.id);

  return (
    <div
      ref={setNodeRef}
      className={cn(
        'relative min-h-32 bg-surface-100/20 border border-surface-200/30 rounded-lg p-3 transition-all duration-200',
        isOver && canDrop && 'bg-green-500/10 border-green-500/50 ring-2 ring-green-500/30',
        isOver && invalidDrop && 'bg-red-500/10 border-red-500/50 ring-2 ring-red-500/30',
        isDragActive && !isOver && 'border-dashed border-blue-500/30',
        className
      )}
    >
      {/* Month header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-slate-400" />
          <span className="text-sm font-medium text-slate-300">
            {format(monthDate, 'MMM yyyy', { locale: isRTL ? he : enUS })}
          </span>
        </div>
        
        {tasks.length > 0 && (
          <div className="text-xs text-slate-400">
            {tasks.length} {isRTL ? 'משימות' : 'tasks'}
          </div>
        )}
      </div>

      {/* Drop validation indicator */}
      {isDragActive && (
        <div className={cn(
          'absolute inset-0 rounded-lg border-2 border-dashed pointer-events-none z-10',
          canDrop ? 'border-green-500 bg-green-500/5' : 'border-red-500 bg-red-500/5'
        )}>
          <div className="flex items-center justify-center h-full">
            {canDrop ? (
              <div className="text-center">
                <Plus className="w-8 h-8 text-green-500 mx-auto mb-2" />
                <p className="text-sm text-green-400 font-medium">
                  {isRTL ? 'שחרר כאן' : 'Drop here'}
                </p>
              </div>
            ) : (
              <div className="text-center">
                <AlertTriangle className="w-8 h-8 text-red-500 mx-auto mb-2" />
                <p className="text-sm text-red-400 font-medium">
                  {isRTL ? 'לא ניתן לשחרר כאן' : 'Cannot drop here'}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Task list */}
      <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
        <div className="space-y-2">
          {tasks.map((task) => (
            <DraggableTaskCard
              key={task.id}
              task={task}
              isSelected={dragState.selectedTasks.has(task.id)}
              onSelect={(selected) => handleTaskSelect(task, selected)}
              onClick={() => handleTaskClick(task)}
              className="transition-all duration-200"
            />
          ))}
        </div>
      </SortableContext>

      {/* Empty state */}
      {tasks.length === 0 && !isDragActive && (
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <Calendar className="w-8 h-8 text-slate-500 mb-3" />
          <p className="text-sm text-slate-400 mb-3">
            {isRTL ? 'אין משימות החודש' : 'No tasks this month'}
          </p>
          {onAddTask && (
            <Button
              onClick={onAddTask}
              variant="outline"
              size="sm"
              className="border-slate-600 text-slate-300 hover:bg-slate-700"
            >
              <Plus className="w-4 h-4 mr-2" />
              {isRTL ? 'הוסף משימה' : 'Add Task'}
            </Button>
          )}
        </div>
      )}

      {/* Add task button (when tasks exist) */}
      {tasks.length > 0 && onAddTask && (
        <Button
          onClick={onAddTask}
          variant="ghost"
          size="sm"
          className="w-full mt-2 border-2 border-dashed border-slate-600 text-slate-400 hover:text-slate-200 hover:border-slate-500"
        >
          <Plus className="w-4 h-4 mr-2" />
          {isRTL ? 'הוסף משימה' : 'Add Task'}
        </Button>
      )}

      {/* Drag preview for selected tasks */}
      {dragState.isDragging && dragState.selectedTasks.size > 1 && (
        <div className="absolute top-2 right-2 bg-purple-500 text-white text-xs px-2 py-1 rounded-full font-bold">
          {dragState.selectedTasks.size}
        </div>
      )}
    </div>
  );
}