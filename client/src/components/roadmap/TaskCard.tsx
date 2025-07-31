import { format } from 'date-fns';
import { getStatusConfig } from '@/utils/statusConfig';
import { useModalStore } from '@/store/modalStore';
import { useProjects } from '@/hooks/useProjects';
import type { ITask } from '@/types';

interface TaskCardProps {
  task: ITask;
  projectId: string;
  isConnected?: boolean;
  isLast?: boolean;
}

export default function TaskCard({ task, projectId, isConnected = false, isLast = false }: TaskCardProps) {
  const statusConfig = getStatusConfig(task.status);
  const { openProjectModal } = useModalStore();
  const { projects } = useProjects();
  
  const handleClick = () => {
    const project = projects.find(p => p.id === projectId);
    if (project) {
      openProjectModal(project);
    }
  };
  
  // Calculate task duration in months if it has both start and end dates
  const getTaskSpan = () => {
    if (!task.startDate || !task.endDate) return 1;
    
    const startMonth = task.startDate.getMonth();
    const endMonth = task.endDate.getMonth();
    const startYear = task.startDate.getFullYear();
    const endYear = task.endDate.getFullYear();
    
    const monthDiff = (endYear - startYear) * 12 + (endMonth - startMonth) + 1;
    return Math.max(1, monthDiff);
  };

  const taskSpan = getTaskSpan();

  return (
    <div 
      className="relative group"
      style={{
        gridColumn: `span ${taskSpan}`,
      }}
    >
      <div
        className="task-card p-2 rounded-lg text-xs cursor-pointer transition-all duration-200 hover:scale-105 hover:shadow-lg border border-opacity-30"
        style={{
          background: statusConfig.gradient,
          borderColor: statusConfig.color,
          color: statusConfig.textColor
        }}
        onClick={handleClick}
      >
        <div className="font-medium mb-1 leading-tight">
          {task.title.hebrew}
        </div>
        <div className="flex items-center justify-between text-xs opacity-90">
          {task.startDate && (
            <span>{format(task.startDate, 'dd/MM')}</span>
          )}
          {task.priority && (
            <span className="px-1 py-0.5 rounded text-xs font-medium bg-black/20">
              {task.priority === 'high' ? 'גבוה' : task.priority === 'medium' ? 'בינוני' : 'נמוך'}
            </span>
          )}
        </div>
      </div>
      
      {/* Connection arrow to next task */}
      {isConnected && !isLast && (
        <div 
          className="absolute top-1/2 left-full w-4 h-0.5 transform -translate-y-1/2 z-10"
          style={{ backgroundColor: statusConfig.color }}
        >
          <div 
            className="absolute right-0 top-1/2 transform -translate-y-1/2 w-0 h-0"
            style={{ 
              borderLeft: `4px solid ${statusConfig.color}`,
              borderTop: '2px solid transparent',
              borderBottom: '2px solid transparent'
            }}
          />
        </div>
      )}
    </div>
  );
}