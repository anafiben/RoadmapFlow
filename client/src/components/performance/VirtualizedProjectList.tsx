import { useMemo, useCallback, useState, useRef, useEffect } from 'react';
import { FixedSizeList as List } from 'react-window';
import { useInView } from 'react-intersection-observer';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { ChevronDown, ChevronRight, Calendar, User, Tag } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import { useProjectWorker } from '@/hooks/useWorker';
import { usePerformanceMeasure } from '@/utils/performance';
import { IProject } from '@/types';
import { cn } from '@/lib/utils';

interface VirtualizedProjectListProps {
  projects: IProject[];
  onProjectClick: (project: IProject) => void;
  filters?: any;
  searchQuery?: string;
  className?: string;
  itemHeight?: number;
  overscan?: number;
  enableLazyLoading?: boolean;
  batchSize?: number;
}

interface ProjectItemProps {
  index: number;
  style: React.CSSProperties;
  data: {
    projects: IProject[];
    onProjectClick: (project: IProject) => void;
    loadedProjects: Set<string>;
    onLoadProject: (projectId: string) => void;
    isRTL: boolean;
  };
}

const ProjectItem = ({ index, style, data }: ProjectItemProps) => {
  const { projects, onProjectClick, loadedProjects, onLoadProject, isRTL } = data;
  const project = projects[index];
  
  const [isExpanded, setIsExpanded] = useState(false);
  const [isLoaded, setIsLoaded] = useState(loadedProjects.has(project.id));
  
  const { ref, inView } = useInView({
    triggerOnce: true,
    threshold: 0.1
  });

  useEffect(() => {
    if (inView && !isLoaded) {
      onLoadProject(project.id);
      setIsLoaded(true);
    }
  }, [inView, isLoaded, project.id, onLoadProject]);

  const handleClick = useCallback(() => {
    if (isLoaded) {
      onProjectClick(project);
    }
  }, [isLoaded, onProjectClick, project]);

  const getStatusColor = (status: string) => {
    const colors = {
      active: 'bg-green-500',
      pending: 'bg-yellow-500',
      completed: 'bg-blue-500',
      planning: 'bg-purple-500',
      hold: 'bg-orange-500',
      delayed: 'bg-red-500'
    };
    return colors[status as keyof typeof colors] || 'bg-gray-500';
  };

  const getPriorityColor = (priority: string) => {
    const colors = {
      high: 'bg-red-500/20 text-red-300 border-red-500/30',
      medium: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
      low: 'bg-green-500/20 text-green-300 border-green-500/30'
    };
    return colors[priority as keyof typeof colors] || 'bg-gray-500/20 text-gray-300 border-gray-500/30';
  };

  if (!isLoaded) {
    return (
      <div ref={ref} style={style} className="px-4 py-2">
        <Card className="bg-surface-100/30 backdrop-blur border-surface-200/50">
          <CardContent className="p-4">
            <div className="space-y-3">
              <div className="flex items-start justify-between">
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-5 w-3/4 bg-surface-300/50" />
                  <Skeleton className="h-3 w-1/2 bg-surface-300/30" />
                </div>
                <Skeleton className="h-6 w-16 bg-surface-300/50" />
              </div>
              <Skeleton className="h-10 w-full bg-surface-300/30" />
              <div className="flex items-center gap-4">
                <Skeleton className="h-3 w-20 bg-surface-300/30" />
                <Skeleton className="h-3 w-16 bg-surface-300/30" />
                <Skeleton className="h-3 w-24 bg-surface-300/30" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div ref={ref} style={style} className="px-4 py-2">
      <Card 
        className={cn(
          "bg-surface-100/30 backdrop-blur border-surface-200/50 hover:border-surface-300/70 transition-all cursor-pointer",
          isExpanded && "border-primary/30"
        )}
        onClick={handleClick}
      >
        <CardContent className="p-4">
          <div className="space-y-3">
            {/* Header */}
            <div className="flex items-start justify-between">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-6 h-6 p-0 hover:bg-surface-200/50"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsExpanded(!isExpanded);
                    }}
                  >
                    {isExpanded ? (
                      <ChevronDown className="w-3 h-3" />
                    ) : (
                      <ChevronRight className={cn("w-3 h-3", isRTL && "transform rotate-180")} />
                    )}
                  </Button>
                  <h3 className="text-lg font-semibold text-slate-200 truncate">
                    {isRTL ? project.title.hebrew : project.title.english}
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-xs">
                    {project.reqNumber}
                  </Badge>
                  <Badge className="text-xs bg-blue-500/20 text-blue-300 border-blue-500/30">
                    {project.progress || 0}%
                  </Badge>
                </div>
              </div>
              
              <div className="flex items-center gap-2 ml-4">
                <Badge className={cn('text-white text-xs', getStatusColor(project.status))}>
                  {project.status}
                </Badge>
                <Badge className={cn('text-xs px-2 py-1', getPriorityColor(project.priority))}>
                  {project.priority}
                </Badge>
              </div>
            </div>

            {/* Description */}
            <p className="text-sm text-slate-400 line-clamp-2">
              {isRTL ? project.description.hebrew : project.description.english}
            </p>

            {/* Expanded Details */}
            {isExpanded && (
              <div className="space-y-4 pt-3 border-t border-surface-200/30">
                {/* Dates */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {project.startDate && (
                    <div className="flex items-center gap-2 text-sm text-slate-400">
                      <Calendar className="w-4 h-4" />
                      <span>{isRTL ? 'התחלה:' : 'Start:'}</span>
                      <span className="text-slate-300">
                        {new Date(project.startDate).toLocaleDateString()}
                      </span>
                    </div>
                  )}
                  
                  {project.endDate && (
                    <div className="flex items-center gap-2 text-sm text-slate-400">
                      <Calendar className="w-4 h-4" />
                      <span>{isRTL ? 'סיום:' : 'End:'}</span>
                      <span className="text-slate-300">
                        {new Date(project.endDate).toLocaleDateString()}
                      </span>
                    </div>
                  )}
                </div>

                {/* Team Members */}
                {project.teamMembers && project.teamMembers.length > 0 && (
                  <div className="flex items-center gap-2 text-sm">
                    <User className="w-4 h-4 text-slate-400" />
                    <span className="text-slate-400">{isRTL ? 'צוות:' : 'Team:'}</span>
                    <div className="flex flex-wrap gap-1">
                      {project.teamMembers.slice(0, 3).map((member, idx) => (
                        <Badge key={idx} variant="outline" className="text-xs">
                          {member}
                        </Badge>
                      ))}
                      {project.teamMembers.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{project.teamMembers.length - 3}
                        </Badge>
                      )}
                    </div>
                  </div>
                )}

                {/* Tags */}
                {project.tags && project.tags.length > 0 && (
                  <div className="flex items-center gap-2 text-sm">
                    <Tag className="w-4 h-4 text-slate-400" />
                    <span className="text-slate-400">{isRTL ? 'תגיות:' : 'Tags:'}</span>
                    <div className="flex flex-wrap gap-1">
                      {project.tags.slice(0, 5).map((tag, idx) => (
                        <Badge key={idx} variant="secondary" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                      {project.tags.length > 5 && (
                        <Badge variant="secondary" className="text-xs">
                          +{project.tags.length - 5}
                        </Badge>
                      )}
                    </div>
                  </div>
                )}

                {/* Progress Bar */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>{isRTL ? 'התקדמות' : 'Progress'}</span>
                    <span>{project.progress || 0}%</span>
                  </div>
                  <div className="w-full bg-surface-300/30 rounded-full h-2">
                    <div
                      className="bg-primary h-2 rounded-full transition-all duration-300"
                      style={{ width: `${project.progress || 0}%` }}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default function VirtualizedProjectList({
  projects,
  onProjectClick,
  filters,
  searchQuery,
  className,
  itemHeight = 120,
  overscan = 5,
  enableLazyLoading = true,
  batchSize = 50
}: VirtualizedProjectListProps) {
  const { isRTL } = useTranslation();
  const { filterProjects, searchProjects, isReady } = useProjectWorker();
  const measurePerformance = usePerformanceMeasure('project-list-render');
  
  const [filteredProjects, setFilteredProjects] = useState<IProject[]>(projects);
  const [loadedProjects, setLoadedProjects] = useState<Set<string>>(new Set());
  const [isProcessing, setIsProcessing] = useState(false);
  
  const listRef = useRef<List>(null);

  // Process projects with worker
  useEffect(() => {
    if (!isReady) return;
    
    const processProjects = async () => {
      const endMeasure = measurePerformance();
      setIsProcessing(true);
      
      try {
        let result = projects;
        
        // Apply search first if there's a query
        if (searchQuery && searchQuery.trim()) {
          result = await searchProjects(result, searchQuery.trim(), {
            fuzzyThreshold: 0.3,
            includeScore: false
          }) as IProject[];
        }
        
        // Apply filters
        if (filters && Object.keys(filters).some(key => filters[key] !== null && filters[key] !== undefined)) {
          result = await filterProjects(result, filters) as IProject[];
        }
        
        setFilteredProjects(result);
        
        // Preload first batch if lazy loading is enabled
        if (enableLazyLoading) {
          const initialBatch = result.slice(0, batchSize).map(p => p.id);
          setLoadedProjects(new Set(initialBatch));
        } else {
          setLoadedProjects(new Set(result.map(p => p.id)));
        }
        
      } catch (error) {
        console.error('Error processing projects:', error);
        setFilteredProjects(projects);
      } finally {
        setIsProcessing(false);
        endMeasure();
      }
    };

    processProjects();
  }, [projects, filters, searchQuery, isReady, filterProjects, searchProjects, enableLazyLoading, batchSize, measurePerformance]);

  const handleLoadProject = useCallback((projectId: string) => {
    setLoadedProjects(prev => new Set([...prev, projectId]));
  }, []);

  const itemData = useMemo(() => ({
    projects: filteredProjects,
    onProjectClick,
    loadedProjects,
    onLoadProject: handleLoadProject,
    isRTL
  }), [filteredProjects, onProjectClick, loadedProjects, handleLoadProject, isRTL]);

  const handleScroll = useCallback(({ scrollOffset }: { scrollOffset: number }) => {
    if (!enableLazyLoading) return;
    
    // Calculate which items should be loaded based on scroll position
    const startIndex = Math.floor(scrollOffset / itemHeight);
    const endIndex = Math.min(startIndex + Math.ceil(window.innerHeight / itemHeight) + overscan, filteredProjects.length);
    
    const itemsToLoad = Array.from(loadedProjects);
    for (let i = startIndex; i <= endIndex; i++) {
      if (filteredProjects[i]) {
        itemsToLoad.push(filteredProjects[i].id);
      }
    }
    
    const newSet = new Set(itemsToLoad);
    if (newSet.size > loadedProjects.size) {
      setLoadedProjects(newSet);
    }
  }, [enableLazyLoading, itemHeight, overscan, filteredProjects, loadedProjects]);

  if (isProcessing) {
    return (
      <div className={cn("space-y-4", className)}>
        {Array.from({ length: 5 }).map((_, index) => (
          <Card key={index} className="bg-surface-100/30 backdrop-blur border-surface-200/50">
            <CardContent className="p-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-5 w-3/4 bg-surface-300/50" />
                    <Skeleton className="h-3 w-1/2 bg-surface-300/30" />
                  </div>
                  <Skeleton className="h-6 w-16 bg-surface-300/50" />
                </div>
                <Skeleton className="h-10 w-full bg-surface-300/30" />
                <div className="flex items-center gap-4">
                  <Skeleton className="h-3 w-20 bg-surface-300/30" />
                  <Skeleton className="h-3 w-16 bg-surface-300/30" />
                  <Skeleton className="h-3 w-24 bg-surface-300/30" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (filteredProjects.length === 0) {
    return (
      <Card className={cn("bg-surface-100/30 backdrop-blur border-surface-200/50", className)}>
        <CardContent className="p-8 text-center">
          <div className="space-y-4">
            <div className="w-16 h-16 mx-auto bg-surface-200/50 rounded-full flex items-center justify-center">
              <Calendar className="w-8 h-8 text-slate-400" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-slate-300 mb-2">
                {isRTL ? 'לא נמצאו פרויקטים' : 'No Projects Found'}
              </h3>
              <p className="text-slate-400">
                {isRTL 
                  ? 'נסה לשנות את הפילטרים או המונחי החיפוש'
                  : 'Try adjusting your filters or search terms'
                }
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className={cn("w-full", className)}>
      <List
        ref={listRef}
        height={Math.min(600, filteredProjects.length * itemHeight)}
        itemCount={filteredProjects.length}
        itemSize={itemHeight}
        itemData={itemData}
        overscanCount={overscan}
        onScroll={handleScroll}
        className="custom-scrollbar"
      >
        {ProjectItem}
      </List>
    </div>
  );
}