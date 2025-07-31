import { useProjects } from '@/hooks/useProjects';
import ProjectRow from './ProjectRow';
import '@/styles/roadmap.css';

const MONTHS_HEBREW = [
  'ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני',
  'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר'
];

export default function RoadmapGrid() {
  const { filteredProjects } = useProjects();

  return (
    <div className="w-full roadmap-grid">
      <div className="min-w-[1200px]">
        {/* Grid Container */}
        <div 
          className="grid gap-0 border border-surface-200/50 rounded-lg overflow-hidden bg-surface-100/30 backdrop-blur rtl-grid"
          style={{
            gridTemplateColumns: '250px repeat(12, 1fr)',
            direction: 'rtl'
          }}
        >
          {/* Header Row */}
          <div className="project-row-name month-header p-4 border-b border-surface-200/50 font-semibold text-slate-200 text-right">
            פרויקט
          </div>
          
          {MONTHS_HEBREW.map((month, index) => (
            <div 
              key={index}
              className="month-header p-4 border-b border-surface-200/50 border-r border-surface-200/50 font-semibold text-slate-200 text-center"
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