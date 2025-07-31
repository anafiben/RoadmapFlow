import { getStatusConfig } from '@/utils/statusConfig';
import { getTasksForMonth, getTaskMonthPosition } from '@/utils/dateUtils';
import { useModalStore } from '@/store/modalStore';
import { useTranslation } from '@/hooks/useTranslation';
import TaskCard from './TaskCard';
import type { IProject } from '@/types';

interface ProjectRowProps {
  project: IProject;
  viewMode?: 'year' | 'quarter' | 'multi-year' | 'list';
  monthsToShow?: number;
}

export default function ProjectRow({ project, viewMode = 'year', monthsToShow = 12 }: ProjectRowProps) {
  const statusConfig = getStatusConfig(project.status);
  const { openProjectModal } = useModalStore();
  const { isRTL } = useTranslation();

  return (
    <>
      {/* Project Name Cell */}
      <div 
        className="project-row-name p-4 border-b border-surface-200/50 bg-surface-100/20 hover:bg-surface-100/40 transition-colors cursor-pointer"
        onClick={() => openProjectModal(project)}
      >
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <span 
              className="inline-block w-3 h-3 rounded-full"
              style={{ backgroundColor: statusConfig.color }}
            />
            <span className="text-sm font-medium text-slate-200">
              {project.reqNumber}
            </span>
          </div>
          <h3 className={`text-slate-100 font-medium leading-tight ${isRTL ? 'text-right' : 'text-left'}`}>
            {isRTL ? project.title.hebrew : project.title.english}
          </h3>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span>{isRTL ? statusConfig.label.hebrew : statusConfig.label.english}</span>
            <span>•</span>
            <span>{project.progress}%</span>
          </div>
        </div>
      </div>

      {/* Month Cells */}
      {Array.from({ length: monthsToShow }, (_, monthIndex) => {
        const monthTasks = getTasksForMonth(project.tasks, monthIndex);
        const tasksStartingThisMonth = project.tasks.filter(task => {
          const { startMonth } = getTaskMonthPosition(task);
          return startMonth === monthIndex;
        });

        return (
          <div 
            key={monthIndex}
            className={`roadmap-cell p-2 border-b border-surface-200/50 ${isRTL ? 'border-r' : 'border-l'} border-surface-200/50 bg-surface-50/10 hover:bg-surface-100/20 transition-colors min-h-[100px] relative`}
          >
            <div className="flex flex-col gap-1">
              {tasksStartingThisMonth.map((task, taskIndex) => {
                const isConnected = taskIndex < tasksStartingThisMonth.length - 1;
                const isLast = taskIndex === tasksStartingThisMonth.length - 1;
                
                return (
                  <TaskCard 
                    key={task.id}
                    task={task}
                    projectId={project.id}
                    isConnected={isConnected}
                    isLast={isLast}
                  />
                );
              })}
            </div>
          </div>
        );
      })}
    </>
  );
}