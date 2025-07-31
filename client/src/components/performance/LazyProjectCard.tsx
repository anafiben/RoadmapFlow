import { useState, useRef, useEffect, memo, Suspense, lazy } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useIntersectionObserver } from '@/utils/performance';
import { IProject } from '@/types';
import { cn } from '@/lib/utils';

// Lazy load heavy components
const ProjectDetails = lazy(() => 
  import('@/components/roadmap/ProjectCard').then(module => ({ default: module.default }))
);
const ProjectActions = lazy(() => 
  Promise.resolve({ default: ({ project, onEdit, compact }: any) => (
    <div className={`flex gap-2 ${compact ? 'text-xs' : ''}`}>
      <button 
        onClick={(e) => { e.stopPropagation(); onEdit(); }}
        className="px-2 py-1 text-primary hover:bg-primary/10 rounded text-xs"
      >
        Edit
      </button>
      <button 
        onClick={(e) => { e.stopPropagation(); }}
        className="px-2 py-1 text-slate-400 hover:bg-slate-700 rounded text-xs"
      >
        View
      </button>
    </div>
  )})
);

interface LazyProjectCardProps {
  project: IProject;
  onClick: (project: IProject) => void;
  className?: string;
  loadThreshold?: number;
  enableLazyLoading?: boolean;
  showDetails?: boolean;
  compact?: boolean;
}

const LazyProjectCard = memo(function LazyProjectCard({
  project,
  onClick,
  className,
  loadThreshold = 0.1,
  enableLazyLoading = true,
  showDetails = false,
  compact = false
}: LazyProjectCardProps) {
  const [isLoaded, setIsLoaded] = useState(!enableLazyLoading);
  const [showFullContent, setShowFullContent] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  
  const cardRef = useRef<HTMLDivElement>(null);
  const { isIntersecting, hasIntersected } = useIntersectionObserver(cardRef, {
    threshold: loadThreshold,
    rootMargin: '50px'
  });

  // Load content when intersecting
  useEffect(() => {
    if (hasIntersected && !isLoaded) {
      // Small delay to avoid loading all cards at once
      const timeout = setTimeout(() => {
        setIsLoaded(true);
      }, Math.random() * 200);
      
      return () => clearTimeout(timeout);
    }
  }, [hasIntersected, isLoaded]);

  // Progressive enhancement - show more content when focused
  useEffect(() => {
    if (isIntersecting && isLoaded) {
      const timeout = setTimeout(() => {
        setShowFullContent(true);
      }, 500);
      
      return () => clearTimeout(timeout);
    }
  }, [isIntersecting, isLoaded]);

  const handleClick = () => {
    if (isLoaded) {
      onClick(project);
    }
  };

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

  // Skeleton loader
  if (!isLoaded) {
    return (
      <Card 
        ref={cardRef} 
        className={cn(
          "bg-surface-100/30 backdrop-blur border-surface-200/50",
          className
        )}
      >
        <CardContent className={cn("p-4", compact && "p-3")}>
          <div className="animate-pulse space-y-3">
            <div className="flex items-start justify-between">
              <div className="flex-1 space-y-2">
                <Skeleton className="h-5 w-3/4 bg-surface-300/50" />
                <Skeleton className="h-3 w-1/2 bg-surface-300/30" />
              </div>
              <Skeleton className="h-6 w-16 bg-surface-300/50" />
            </div>
            {!compact && (
              <>
                <Skeleton className="h-10 w-full bg-surface-300/30" />
                <div className="flex items-center gap-4">
                  <Skeleton className="h-3 w-20 bg-surface-300/30" />
                  <Skeleton className="h-3 w-16 bg-surface-300/30" />
                  <Skeleton className="h-3 w-24 bg-surface-300/30" />
                </div>
              </>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card 
      ref={cardRef}
      className={cn(
        "bg-surface-100/30 backdrop-blur border-surface-200/50 hover:border-surface-300/70 transition-all cursor-pointer group",
        className
      )}
      onClick={handleClick}
    >
      <CardContent className={cn("p-4", compact && "p-3")}>
        <div className="space-y-3">
          {/* Header - Always visible */}
          <div className="flex items-start justify-between">
            <div className="flex-1 min-w-0">
              <h3 className={cn(
                "font-semibold text-slate-200 truncate",
                compact ? "text-sm" : "text-lg"
              )}>
                {project.title.hebrew || project.title.english}
              </h3>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xs text-slate-400">
                  {project.reqNumber}
                </span>
                {!compact && (
                  <span className="text-xs text-blue-300">
                    {project.progress || 0}%
                  </span>
                )}
              </div>
            </div>
            
            <div className="flex items-center gap-2 ml-4">
              <div className={cn(
                'w-3 h-3 rounded-full',
                getStatusColor(project.status)
              )} />
              {!compact && (
                <span className="text-xs text-slate-400 capitalize">
                  {project.status}
                </span>
              )}
            </div>
          </div>

          {/* Progressive content loading */}
          {!compact && showFullContent && (
            <>
              {/* Description */}
              <p className="text-sm text-slate-400 line-clamp-2">
                {project.description.hebrew || project.description.english}
              </p>

              {/* Metadata */}
              <div className="flex items-center justify-between text-xs text-slate-500">
                {project.startDate && (
                  <span>
                    Start: {new Date(project.startDate).toLocaleDateString()}
                  </span>
                )}
                {project.endDate && (
                  <span>
                    End: {new Date(project.endDate).toLocaleDateString()}
                  </span>
                )}
              </div>

              {/* Progress bar */}
              {project.progress !== undefined && (
                <div className="space-y-1">
                  <div className="w-full bg-surface-300/30 rounded-full h-2">
                    <div
                      className="bg-primary h-2 rounded-full transition-all duration-300"
                      style={{ width: `${project.progress}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Team members */}
              {project.teamMembers && project.teamMembers.length > 0 && (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500">Team:</span>
                  <div className="flex -space-x-1">
                    {project.teamMembers.slice(0, 3).map((member, idx) => (
                      <div
                        key={idx}
                        className="w-6 h-6 bg-primary/20 rounded-full flex items-center justify-center text-xs text-primary border border-surface-300"
                        title={member}
                      >
                        {member.charAt(0).toUpperCase()}
                      </div>
                    ))}
                    {project.teamMembers.length > 3 && (
                      <div className="w-6 h-6 bg-surface-300/50 rounded-full flex items-center justify-center text-xs text-slate-400 border border-surface-300">
                        +{project.teamMembers.length - 3}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </>
          )}

          {/* Lazy loaded components */}
          {showDetails && showFullContent && (
            <Suspense fallback={
              <div className="space-y-2">
                <Skeleton className="h-4 w-full bg-surface-300/30" />
                <Skeleton className="h-4 w-3/4 bg-surface-300/30" />
              </div>
            }>
              <ProjectDetails project={project} />
            </Suspense>
          )}

          {/* Action buttons (lazy loaded) */}
          {showFullContent && (
            <Suspense fallback={
              <div className="flex gap-2">
                <Skeleton className="h-8 w-16 bg-surface-300/30" />
                <Skeleton className="h-8 w-16 bg-surface-300/30" />
              </div>
            }>
              <ProjectActions 
                project={project} 
                onEdit={() => onClick(project)}
                compact={compact}
              />
            </Suspense>
          )}
        </div>
      </CardContent>
    </Card>
  );
});

export default LazyProjectCard;