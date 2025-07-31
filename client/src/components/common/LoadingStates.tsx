import { Skeleton } from '@/components/ui/skeleton';
import { useTranslation } from '@/hooks/useTranslation';

export function ProjectRowSkeleton() {
  return (
    <>
      {/* Project name cell */}
      <div className="project-row-name p-4 border-b border-surface-200/50">
        <div className="flex items-center gap-3">
          <Skeleton className="w-16 h-6" />
          <div className="flex-1">
            <Skeleton className="w-3/4 h-5 mb-2" />
            <Skeleton className="w-1/2 h-4" />
          </div>
        </div>
      </div>

      {/* Month cells */}
      {Array.from({ length: 12 }, (_, index) => (
        <div 
          key={index}
          className="roadmap-cell p-2 border-b border-surface-200/50 border-l border-surface-200/50 bg-surface-50/10 min-h-[100px]"
        >
          <div className="space-y-2">
            <Skeleton className="w-full h-6" />
            <Skeleton className="w-2/3 h-4" />
          </div>
        </div>
      ))}
    </>
  );
}

export function ProjectGridSkeleton() {
  const { t, isRTL } = useTranslation();
  
  return (
    <div className="w-full roadmap-grid">
      <div className="min-w-[1200px]">
        <div 
          className="grid gap-0 border border-surface-200/50 rounded-lg overflow-hidden bg-surface-100/30 backdrop-blur"
          style={{
            gridTemplateColumns: '250px repeat(12, 1fr)',
            direction: isRTL ? 'rtl' : 'ltr'
          }}
        >
          {/* Header */}
          <div className="project-row-name month-header p-4 border-b border-surface-200/50">
            <Skeleton className="w-20 h-6" />
          </div>
          
          {Array.from({ length: 12 }, (_, index) => (
            <div 
              key={index}
              className="month-header p-4 border-b border-surface-200/50 border-l border-surface-200/50 text-center"
            >
              <Skeleton className="w-16 h-6 mx-auto" />
            </div>
          ))}

          {/* Skeleton rows */}
          {Array.from({ length: 3 }, (_, index) => (
            <ProjectRowSkeleton key={index} />
          ))}
        </div>
      </div>
    </div>
  );
}

export function ListViewSkeleton() {
  return (
    <div className="bg-surface-100/50 rounded-lg border border-surface-200/50 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-surface-200/30 border-b border-surface-200/50">
            <tr>
              {Array.from({ length: 8 }, (_, index) => (
                <th key={index} className="px-4 py-3">
                  <Skeleton className="w-20 h-5" />
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-200/30">
            {Array.from({ length: 5 }, (_, rowIndex) => (
              <tr key={rowIndex} className="hover:bg-surface-200/20">
                {Array.from({ length: 8 }, (_, colIndex) => (
                  <td key={colIndex} className="px-4 py-4">
                    <Skeleton className="w-24 h-4" />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function LoadingSpinner({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8', 
    lg: 'w-12 h-12'
  };

  return (
    <div className="flex items-center justify-center">
      <div className={`${sizeClasses[size]} animate-spin rounded-full border-2 border-primary border-t-transparent`} />
    </div>
  );
}