import { Card } from '@/components/ui/card';
import { IProject } from '@/types';
import { getStatusLabel, getStatusColor } from '@/utils/statusConfig';

interface ProjectCardProps {
  project: IProject;
  onClick?: () => void;
}

export default function ProjectCard({ project, onClick }: ProjectCardProps) {
  const statusColor = getStatusColor(project.status);
  
  return (
    <Card 
      className="bg-surface-200/50 rounded-lg p-4 hover:bg-surface-200/70 transition-colors cursor-pointer border-surface-200/50"
      onClick={onClick}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className={`w-3 h-3 ${statusColor} rounded-full`}></div>
          <h4 className="font-medium text-slate-100">{project.title.hebrew}</h4>
        </div>
        <span className="text-xs text-slate-400 bg-surface-300/50 px-2 py-1 rounded">
          {getStatusLabel(project.status)}
        </span>
      </div>
      
      <p className="text-sm text-slate-400 mb-3">{project.description.hebrew}</p>
      
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex -space-x-2">
            {(project.teamMembers || []).slice(0, 3).map((memberId, index) => (
              <div 
                key={memberId} 
                className={`w-6 h-6 rounded-full border-2 border-surface-100 flex items-center justify-center text-xs font-medium text-white ${
                  index === 0 ? 'bg-primary' : 
                  index === 1 ? 'bg-secondary' : 
                  'bg-accent'
                }`}
              >
                {memberId.charAt(0).toUpperCase()}
              </div>
            ))}
          </div>
          <span className="text-xs text-slate-400">
            {(project.teamMembers || []).length} חברי צוות
          </span>
        </div>
        
        <div className="flex items-center gap-2">
          <div className="w-16 bg-surface-300 rounded-full h-1">
            <div 
              className={`${statusColor} rounded-full h-1`}
              style={{ width: `${project.progress || 0}%` }}
            ></div>
          </div>
          <span className="text-xs text-slate-400">{project.progress || 0}%</span>
        </div>
      </div>
    </Card>
  );
}
