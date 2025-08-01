import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useResponsive } from '@/utils/responsiveUtils';
import { useTranslation } from '@/hooks/useTranslation';
import { IProject } from '@/types';
import { getStatusConfig } from '@/utils/statusConfig';
import { Calendar, User, AlertCircle, CheckCircle, Clock, MoreHorizontal, Grid, List } from 'lucide-react';

interface ResponsiveProjectGridProps {
  projects: IProject[];
  onProjectClick?: (project: IProject) => void;
  onProjectEdit?: (project: IProject) => void;
  onProjectDelete?: (project: IProject) => void;
}

export default function ResponsiveProjectGrid({ 
  projects, 
  onProjectClick, 
  onProjectEdit, 
  onProjectDelete 
}: ResponsiveProjectGridProps) {
  const { currentBreakpoint, isMobile, isTablet } = useResponsive();
  const { t, isRTL } = useTranslation();
  const [viewMode, setViewMode] = useState<'grid' | 'list'>(isMobile ? 'list' : 'grid');

  const getGridColumns = () => {
    if (viewMode === 'list') return 1;
    
    switch (currentBreakpoint.name) {
      case 'xs': return 1;
      case 'sm': return 1;
      case 'md': return 2;
      case 'lg': return 3;
      default: return 4;
    }
  };

  const formatDate = (date?: Date) => {
    if (!date) return isRTL ? 'לא נקבע' : 'Not set';
    return new Intl.DateTimeFormat(isRTL ? 'he-IL' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    }).format(date);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return CheckCircle;
      case 'active': return Clock;
      case 'delayed': return AlertCircle;
      default: return Clock;
    }
  };

  return (
    <div className="space-y-4">
      {/* View Toggle - Only show on tablet and desktop */}
      {!isMobile && (
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Button
              variant={viewMode === 'grid' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('grid')}
              className="min-h-[44px]"
              aria-label={isRTL ? 'תצוגת רשת' : 'Grid view'}
            >
              <Grid className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline ml-2">{isRTL ? 'רשת' : 'Grid'}</span>
            </Button>
            <Button
              variant={viewMode === 'list' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('list')}
              className="min-h-[44px]"
              aria-label={isRTL ? 'תצוגת רשימה' : 'List view'}
            >
              <List className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline ml-2">{isRTL ? 'רשימה' : 'List'}</span>
            </Button>
          </div>
          
          <Badge variant="outline" className="text-slate-300">
            {projects.length} {isRTL ? 'פרויקטים' : 'projects'}
          </Badge>
        </div>
      )}

      {/* Projects Grid/List */}
      <div 
        className={`grid gap-4 ${
          viewMode === 'grid' 
            ? `grid-cols-1 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4`
            : 'grid-cols-1'
        }`}
        role="region"
        aria-label={isRTL ? 'רשימת פרויקטים' : 'Projects list'}
      >
        {projects.map((project) => {
          const statusConfig = getStatusConfig(project.status);
          const StatusIcon = getStatusIcon(project.status);
          
          return (
            <Card
              key={project.id}
              className={`
                bg-surface-100/30 backdrop-blur border border-surface-200/50 
                hover:border-primary/50 transition-all duration-200 cursor-pointer
                ${viewMode === 'list' ? 'hover:shadow-lg' : ''}
                focus-within:ring-2 focus-within:ring-primary/50 focus-within:outline-none
              `}
              onClick={() => onProjectClick?.(project)}
              role="button"
              tabIndex={0}
              aria-label={`${isRTL ? 'פרויקט' : 'Project'}: ${isRTL ? project.title.hebrew : project.title.english}`}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onProjectClick?.(project);
                }
              }}
            >
              <CardHeader className={`pb-3 ${isMobile ? 'p-4' : 'p-6'}`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <CardTitle className={`
                      ${isMobile ? 'text-base' : 'text-lg'} 
                      text-slate-200 font-semibold truncate
                      ${isRTL ? 'text-right font-rubik' : 'text-left'}
                    `}>
                      {isRTL ? project.title.hebrew : project.title.english}
                    </CardTitle>
                    <p className="text-xs text-slate-400 mt-1 font-mono">
                      {project.reqNumber}
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Badge 
                      className={`text-xs ${statusConfig.bgClass} ${statusConfig.textClass} border-none`}
                      style={{ backgroundColor: `${statusConfig.color}20` }}
                    >
                      <StatusIcon className="w-3 h-3 mr-1" aria-hidden="true" />
                      {isRTL ? statusConfig.label.hebrew : statusConfig.label.english}
                    </Badge>
                    
                    {(onProjectEdit || onProjectDelete) && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="w-8 h-8 p-0 text-slate-400 hover:text-slate-200"
                        onClick={(e) => {
                          e.stopPropagation();
                          // Show context menu or dropdown
                        }}
                        aria-label={isRTL ? 'פעולות פרויקט' : 'Project actions'}
                      >
                        <MoreHorizontal className="w-4 h-4" aria-hidden="true" />
                      </Button>
                    )}
                  </div>
                </div>
              </CardHeader>
              
              <CardContent className={`pt-0 ${isMobile ? 'p-4' : 'px-6 pb-6'}`}>
                {/* Description - Truncated on mobile */}
                <p className={`
                  text-slate-300 mb-4 leading-relaxed
                  ${isMobile ? 'text-sm line-clamp-2' : 'text-sm line-clamp-3'}
                  ${isRTL ? 'text-right' : 'text-left'}
                `}>
                  {isRTL ? project.description.hebrew : project.description.english}
                </p>
                
                {/* Progress Bar */}
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-slate-400">
                      {isRTL ? 'התקדמות' : 'Progress'}
                    </span>
                    <span className="text-xs font-medium text-slate-300">
                      {project.progress}%
                    </span>
                  </div>
                  <div className="w-full bg-surface-200/30 rounded-full h-2">
                    <div 
                      className="bg-primary h-2 rounded-full transition-all duration-300"
                      style={{ width: `${project.progress}%` }}
                      role="progressbar"
                      aria-valuenow={project.progress}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`${isRTL ? 'התקדמות פרויקט' : 'Project progress'}: ${project.progress}%`}
                    />
                  </div>
                </div>
                
                {/* Metadata */}
                <div className={`
                  space-y-2 text-xs text-slate-400
                  ${viewMode === 'list' && !isMobile ? 'grid grid-cols-2 gap-4 space-y-0' : ''}
                `}>
                  {project.startDate && (
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3 h-3" aria-hidden="true" />
                      <span>{formatDate(project.startDate)}</span>
                    </div>
                  )}
                  
                  {project.teamMembers && project.teamMembers.length > 0 && (
                    <div className="flex items-center gap-2">
                      <User className="w-3 h-3" aria-hidden="true" />
                      <span>
                        {project.teamMembers.length} {
                          project.teamMembers.length === 1 
                            ? (isRTL ? 'חבר צוות' : 'team member')
                            : (isRTL ? 'חברי צוות' : 'team members')
                        }
                      </span>
                    </div>
                  )}
                  
                  {project.priority && (
                    <div className="flex items-center gap-2">
                      <div 
                        className={`w-2 h-2 rounded-full ${
                          project.priority === 'high' ? 'bg-red-400' :
                          project.priority === 'medium' ? 'bg-yellow-400' : 'bg-green-400'
                        }`}
                        aria-hidden="true"
                      />
                      <span>
                        {isRTL ? 
                          (project.priority === 'high' ? 'גבוהה' : 
                           project.priority === 'medium' ? 'בינונית' : 'נמוכה') :
                          project.priority
                        } {isRTL ? 'עדיפות' : 'priority'}
                      </span>
                    </div>
                  )}
                  
                  {project.tags && project.tags.length > 0 && (
                    <div className="flex items-center gap-1 flex-wrap">
                      {project.tags.slice(0, isMobile ? 2 : 3).map((tag, index) => (
                        <Badge 
                          key={index}
                          variant="outline" 
                          className="text-xs px-2 py-0 text-slate-400 border-slate-600"
                        >
                          {tag}
                        </Badge>
                      ))}
                      {project.tags.length > (isMobile ? 2 : 3) && (
                        <span className="text-xs text-slate-500">
                          +{project.tags.length - (isMobile ? 2 : 3)}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Empty State */}
      {projects.length === 0 && (
        <div className="text-center py-12">
          <div className="text-slate-400 mb-4">
            <Calendar className="w-12 h-12 mx-auto mb-2 opacity-50" aria-hidden="true" />
            <p className="text-lg">
              {isRTL ? 'אין פרויקטים להצגה' : 'No projects to display'}
            </p>
            <p className="text-sm">
              {isRTL ? 'נסה לשנות את הפילטרים או להוסיף פרויקט חדש' : 'Try adjusting the filters or add a new project'}
            </p>
          </div>
        </div>
      )}

      {/* Accessibility Skip Link */}
      <a 
        href="#main-content" 
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-primary text-white px-4 py-2 rounded z-50"
      >
        {isRTL ? 'דלג לתוכן הראשי' : 'Skip to main content'}
      </a>
    </div>
  );
}