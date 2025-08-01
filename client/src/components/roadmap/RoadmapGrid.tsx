import React, { useState } from 'react';
import { VariableSizeList as List } from 'react-window';
import AutoSizer from 'react-virtualized-auto-sizer';
import { useProjects } from '@/hooks/useProjects';
import { useTranslation } from '@/hooks/useTranslation';
import { Button } from '@/components/ui/button';
import { Grip, Grid3x3 } from 'lucide-react';
import ProjectRow from './ProjectRow';
import ListView from './ListView';
import DragDropRoadmapGrid from './DragDropRoadmapGrid';
import { PROJECT_ROW_HEIGHT, HEADER_HEIGHT } from '@/constants/dimensions';
import '@/styles/roadmap.css';

function RoadmapGrid() {
  const { filteredProjects, viewMode, zoomLevel } = useProjects();
  const { getMonths, t, isRTL } = useTranslation();
  const [isDragMode, setIsDragMode] = useState(false);
  const months = getMonths();

  // Handle different view modes
  if (viewMode === 'list') {
    return <ListView />;
  }

  // Show drag and drop mode if enabled
  if (isDragMode) {
    const currentYear = new Date().getFullYear();
    const startDate = new Date(currentYear, 0, 1);
    const endDate = new Date(currentYear, 11, 31);
    
    return (
      <div className="space-y-4">
        {/* Toggle button */}
        <div className="flex justify-end">
          <Button
            onClick={() => setIsDragMode(false)}
            variant="outline"
            size="sm"
            className="gap-2"
          >
            <Grid3x3 className="w-4 h-4" />
            {isRTL ? 'תצוגה רגילה' : 'Grid View'}
          </Button>
        </div>
        
        <DragDropRoadmapGrid
          projects={filteredProjects}
          startDate={startDate}
          endDate={endDate}
        />
      </div>
    );
  }

  // Get appropriate months based on view mode
  const getViewMonths = () => {
    const currentDate = new Date();
    const currentMonth = currentDate.getMonth();
    const currentYear = currentDate.getFullYear();
    
    switch (viewMode) {
      case 'quarter':
        // Show current quarter (3 months)
        const quarterStart = Math.floor(currentMonth / 3) * 3;
        return months.slice(quarterStart, quarterStart + 3);
      
      case 'multi-year':
        // Show 12 months across 3 years (simplified)
        return ['2024', '2025', '2026'];
      
      case 'year':
      default:
        return months;
    }
  };

  const viewMonths = getViewMonths();
  const isMultiYear = viewMode === 'multi-year';

  return (
    <div className="w-full roadmap-grid space-y-4">
      {/* Toggle button */}
      <div className="flex justify-end">
        <Button
          onClick={() => setIsDragMode(true)}
          variant="outline"
          size="sm"
          className="gap-2"
        >
          <Grip className="w-4 h-4" />
          {isRTL ? 'מצב גרירה' : 'Drag Mode'}
        </Button>
      </div>
      <div 
        className="min-w-[1200px] transition-all duration-300 ease-in-out"
        style={{ 
          transform: viewMode === 'multi-year' ? `scale(${zoomLevel / 100})` : 'scale(1)',
          transformOrigin: 'top left'
        }}
      >
        {/* Grid Header */}
        <div 
          className="grid gap-0 border border-surface-200/50 rounded-t-lg overflow-hidden bg-surface-100/30 backdrop-blur"
          style={{
            gridTemplateColumns: `250px repeat(${viewMonths.length}, 1fr)`,
            direction: isRTL ? 'rtl' : 'ltr',
            height: HEADER_HEIGHT
          }}
        >
          {/* Header Row */}
          <div className={`project-row-name month-header p-4 border-b border-surface-200/50 font-semibold text-slate-200 ${isRTL ? 'text-right' : 'text-left'}`}>
            {t('projects')}
          </div>
          
          {viewMonths.map((month, index) => (
            <div 
              key={index}
              className={`month-header p-4 border-b border-surface-200/50 ${isRTL ? 'border-r' : 'border-l'} border-surface-200/50 font-semibold text-slate-200 text-center ${
                isMultiYear ? 'text-sm' : ''
              }`}
            >
              {month}
            </div>
          ))}
        </div>

        {/* Virtual Grid Body */}
        <div className="border border-t-0 border-surface-200/50 rounded-b-lg overflow-hidden" style={{ height: '600px' }}>
          {filteredProjects.length === 0 ? (
            <div className="p-8 text-center text-slate-400">
              {t('noProjectsFound')}
            </div>
          ) : (
            <AutoSizer disableHeight>
              {({ width }) => (
                <List
                  height={600}
                  itemCount={filteredProjects.length}
                  itemSize={() => PROJECT_ROW_HEIGHT}
                  width={width}
                  overscanCount={3}
                >
                  {({ index, style }) => (
                    <div style={style}>
                      <ProjectRow 
                        project={filteredProjects[index]} 
                        viewMode={viewMode}
                        monthsToShow={viewMonths.length}
                      />
                    </div>
                  )}
                </List>
              )}
            </AutoSizer>
          )}
        </div>
      </div>
    </div>
  );
}

export default React.memo(RoadmapGrid);