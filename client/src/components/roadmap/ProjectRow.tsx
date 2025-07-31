import { getStatusConfig } from '@/utils/statusConfig';
import type { IProject } from '@/types';

interface ProjectRowProps {
  project: IProject;
}

export default function ProjectRow({ project }: ProjectRowProps) {
  const statusConfig = getStatusConfig(project.status);

  return (
    <>
      {/* Project Name Cell */}
      <div className="project-row-name p-4 border-b border-surface-200/50 bg-surface-100/20 hover:bg-surface-100/40 transition-colors">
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
          <h3 className="text-slate-100 font-medium text-right leading-tight">
            {project.title.hebrew}
          </h3>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span>{statusConfig.label.hebrew}</span>
            <span>•</span>
            <span>{project.progress}%</span>
          </div>
        </div>
      </div>

      {/* Month Cells */}
      {Array.from({ length: 12 }, (_, index) => (
        <div 
          key={index}
          className="roadmap-cell p-4 border-b border-surface-200/50 border-r border-surface-200/50 bg-surface-50/10 hover:bg-surface-100/20 transition-colors min-h-[100px]"
        >
          {/* Empty cells for now - tasks will be added later */}
        </div>
      ))}
    </>
  );
}