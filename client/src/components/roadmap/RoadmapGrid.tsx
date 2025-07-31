import { useProjects } from '@/hooks/useProjects';
import { useTranslation } from '@/hooks/useTranslation';
import ProjectRow from './ProjectRow';
import '@/styles/roadmap.css';

export default function RoadmapGrid() {
  const { filteredProjects } = useProjects();
  const { getMonths, t, isRTL } = useTranslation();
  const months = getMonths();

  return (
    <div className="w-full roadmap-grid">
      <div className="min-w-[1200px]">
        {/* Grid Container */}
        <div 
          className="grid gap-0 border border-surface-200/50 rounded-lg overflow-hidden bg-surface-100/30 backdrop-blur"
          style={{
            gridTemplateColumns: '250px repeat(12, 1fr)',
            direction: isRTL ? 'rtl' : 'ltr'
          }}
        >
          {/* Header Row */}
          <div className={`project-row-name month-header p-4 border-b border-surface-200/50 font-semibold text-slate-200 ${isRTL ? 'text-right' : 'text-left'}`}>
            {t('projects')}
          </div>
          
          {months.map((month, index) => (
            <div 
              key={index}
              className={`month-header p-4 border-b border-surface-200/50 ${isRTL ? 'border-r' : 'border-l'} border-surface-200/50 font-semibold text-slate-200 text-center`}
            >
              {month}
            </div>
          ))}

          {/* Project Rows */}
          {filteredProjects.map((project) => (
            <ProjectRow 
              key={project.id} 
              project={project}
            />
          ))}
        </div>
      </div>
    </div>
  );
}