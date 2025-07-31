import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Grip, Users, Clock, CheckCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { useTranslation } from '@/hooks/useTranslation';
import { useDragAndDrop } from '@/hooks/useDragAndDrop';
import type { IProject } from '@/types';
import { cn } from '@/lib/utils';

interface DraggableTaskCardProps {
  task: IProject;
  isSelected?: boolean;
  onSelect?: (selected: boolean) => void;
  onClick?: () => void;
  className?: string;
}

export default function DraggableTaskCard({ 
  task, 
  isSelected = false, 
  onSelect, 
  onClick,
  className 
}: DraggableTaskCardProps) {
  const { t, isRTL } = useTranslation();
  const { dragState } = useDragAndDrop();
  
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
    isOver
  } = useSortable({
    id: task.id,
    data: {
      type: 'task',
      task
    }
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const getPriorityColor = (priority?: string) => {
    switch (priority) {
      case 'high':
        return 'border-l-red-500 bg-red-500/10';
      case 'medium':
        return 'border-l-yellow-500 bg-yellow-500/10';
      case 'low':
        return 'border-l-green-500 bg-green-500/10';
      default:
        return 'border-l-blue-500 bg-blue-500/10';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-500/20 text-green-300 border-green-500/30';
      case 'active':
        return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
      case 'delayed':
        return 'bg-red-500/20 text-red-300 border-red-500/30';
      case 'planning':
        return 'bg-purple-500/20 text-purple-300 border-purple-500/30';
      default:
        return 'bg-slate-500/20 text-slate-300 border-slate-500/30';
    }
  };

  const handleCardClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    
    // Handle multi-select with Ctrl+Click
    if ((e.ctrlKey || e.metaKey) && onSelect) {
      onSelect(!isSelected);
      return;
    }
    
    if (onClick) {
      onClick();
    }
  };

  const handleSelectionChange = (checked: boolean) => {
    if (onSelect) {
      onSelect(checked);
    }
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'group relative bg-surface-200/40 backdrop-blur-sm border border-surface-300/50 rounded-lg p-3 cursor-pointer transition-all duration-200 hover:bg-surface-200/60 hover:border-surface-300/70 border-l-4',
        getPriorityColor(task.priority),
        isDragging && 'opacity-50 rotate-2 scale-105 shadow-2xl z-50',
        isOver && 'ring-2 ring-blue-500/50',
        isSelected && 'ring-2 ring-purple-500/70 bg-purple-500/10',
        dragState.isDragging && !isDragging && 'hover:bg-blue-500/10 hover:border-blue-500/50',
        className
      )}
      onClick={handleCardClick}
    >
      {/* Selection checkbox */}
      {dragState.selectedTasks.size > 0 || isSelected ? (
        <div className="absolute top-2 left-2 z-10">
          <Checkbox
            checked={isSelected}
            onCheckedChange={handleSelectionChange}
            className="bg-white/20 border-white/40"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      ) : null}

      {/* Drag handle */}
      <div
        {...attributes}
        {...listeners}
        className={cn(
          'absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab active:cursor-grabbing p-1 rounded hover:bg-white/10',
          isRTL && 'right-auto left-2'
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <Grip className="w-4 h-4 text-slate-400" />
      </div>

      <div className={cn('space-y-2', (dragState.selectedTasks.size > 0 || isSelected) && 'ml-6')}>
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <h4 className="text-sm font-medium text-slate-200 truncate mb-1">
              {isRTL ? task.title.hebrew : task.title.english}
            </h4>
            <p className="text-xs text-slate-400">
              {task.reqNumber}
            </p>
          </div>
          
          {/* Status badge */}
          <Badge className={cn('text-xs ml-2', getStatusColor(task.status))}>
            {task.status === 'completed' && <CheckCircle className="w-3 h-3 mr-1" />}
            {task.status}
          </Badge>
        </div>

        {/* Progress bar */}
        {task.progress !== undefined && (
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">{t('progress')}</span>
              <span className="text-slate-300">{task.progress}%</span>
            </div>
            <div className="w-full bg-surface-300/30 rounded-full h-1.5">
              <div 
                className="bg-gradient-to-r from-blue-500 to-purple-500 h-1.5 rounded-full transition-all duration-300"
                style={{ width: `${task.progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between text-xs">
          {/* Team members */}
          {task.teamMembers && task.teamMembers.length > 0 && (
            <div className="flex items-center gap-1">
              <Users className="w-3 h-3 text-slate-400" />
              <div className="flex -space-x-1">
                {task.teamMembers.slice(0, 3).map((member, index) => (
                  <div 
                    key={index}
                    className="w-5 h-5 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white text-xs font-bold border border-surface-300"
                    title={member}
                  >
                    {member.charAt(0).toUpperCase()}
                  </div>
                ))}
                {task.teamMembers.length > 3 && (
                  <div className="w-5 h-5 rounded-full bg-surface-300/60 flex items-center justify-center text-slate-300 text-xs border border-surface-300">
                    +{task.teamMembers.length - 3}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Duration or end date */}
          {task.endDate && (
            <div className="flex items-center gap-1 text-slate-400">
              <Clock className="w-3 h-3" />
              <span>
                {new Date(task.endDate).toLocaleDateString(isRTL ? 'he-IL' : 'en-US', {
                  month: 'short',
                  day: 'numeric'
                })}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Drag overlay effect */}
      {isDragging && (
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-lg border-2 border-dashed border-blue-500/50 pointer-events-none" />
      )}

      {/* Selection indicator */}
      {isSelected && (
        <div className="absolute inset-0 bg-purple-500/5 rounded-lg border-2 border-purple-500/30 pointer-events-none">
          <div className="absolute top-1 right-1 w-3 h-3 bg-purple-500 rounded-full">
            <CheckCircle className="w-3 h-3 text-white" />
          </div>
        </div>
      )}
    </div>
  );
}