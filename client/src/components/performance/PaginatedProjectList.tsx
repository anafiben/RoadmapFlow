import { useState, useMemo, useCallback, useEffect } from 'react';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/hooks/useTranslation';
import { useProjectWorker } from '@/hooks/useWorker';
import { useDebounce, usePerformanceMeasure } from '@/utils/performance';
import { db } from '@/db/indexedDB';
import { IProject } from '@/types';
import { cn } from '@/lib/utils';
import ProjectCard from '@/components/roadmap/ProjectCard';

interface PaginatedProjectListProps {
  projects: IProject[];
  onProjectClick: (project: IProject) => void;
  filters?: any;
  searchQuery?: string;
  className?: string;
  defaultPageSize?: number;
  enableServerSidePaging?: boolean;
  enableCaching?: boolean;
}

interface PaginationInfo {
  currentPage: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  startIndex: number;
  endIndex: number;
}

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100, 200];

export default function PaginatedProjectList({
  projects,
  onProjectClick,
  filters,
  searchQuery,
  className,
  defaultPageSize = 25,
  enableServerSidePaging = false,
  enableCaching = true
}: PaginatedProjectListProps) {
  const { isRTL } = useTranslation();
  const { filterProjects, searchProjects, isReady } = useProjectWorker();
  const measurePerformance = usePerformanceMeasure('paginated-list-render');
  
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [filteredProjects, setFilteredProjects] = useState<IProject[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Debounce search query for better performance
  const debouncedSearchQuery = useDebounce(searchQuery, 300);
  const debouncedFilters = useDebounce(filters, 300);

  // Calculate pagination info
  const paginationInfo = useMemo((): PaginationInfo => {
    const totalItems = filteredProjects.length;
    const totalPages = Math.ceil(totalItems / pageSize);
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = Math.min(startIndex + pageSize, totalItems);

    return {
      currentPage,
      pageSize,
      totalItems,
      totalPages,
      startIndex,
      endIndex
    };
  }, [filteredProjects.length, currentPage, pageSize]);

  // Get current page items
  const currentPageItems = useMemo(() => {
    const { startIndex, endIndex } = paginationInfo;
    return filteredProjects.slice(startIndex, endIndex);
  }, [filteredProjects, paginationInfo]);

  // Process projects with caching
  const processProjects = useCallback(async () => {
    if (!isReady) return;

    const endMeasure = measurePerformance();
    setIsLoading(true);
    setError(null);

    try {
      // Create cache key
      const cacheKey = JSON.stringify({
        search: debouncedSearchQuery,
        filters: debouncedFilters,
        projectsLength: projects.length
      });

      let result = projects;

      // Check cache first if enabled
      if (enableCaching) {
        const cachedResult = await db.getCachedSearch(cacheKey);
        if (cachedResult) {
          const cachedProjects = await db.projects
            .where('id')
            .anyOf(cachedResult.results)
            .toArray();
          
          if (cachedProjects.length === cachedResult.results.length) {
            setFilteredProjects(cachedProjects);
            setCurrentPage(1); // Reset to first page
            return;
          }
        }
      }

      // Apply search first if there's a query
      if (debouncedSearchQuery && debouncedSearchQuery.trim()) {
        result = await searchProjects(result, debouncedSearchQuery.trim(), {
          fuzzyThreshold: 0.3,
          includeScore: false
        }) as IProject[];
      }

      // Apply filters
      if (debouncedFilters && Object.keys(debouncedFilters).some(key => 
        debouncedFilters[key] !== null && debouncedFilters[key] !== undefined && debouncedFilters[key] !== ''
      )) {
        result = await filterProjects(result, debouncedFilters) as IProject[];
      }

      setFilteredProjects(result);
      setCurrentPage(1); // Reset to first page when filters change

      // Cache the result
      if (enableCaching && result.length > 0) {
        await db.setCachedSearch(cacheKey, result.map(p => p.id));
      }

    } catch (err) {
      console.error('Error processing projects:', err);
      setError(err instanceof Error ? err.message : 'An error occurred');
      setFilteredProjects(projects); // Fallback to original projects
    } finally {
      setIsLoading(false);
      endMeasure();
    }
  }, [
    projects, 
    debouncedSearchQuery, 
    debouncedFilters, 
    isReady, 
    filterProjects, 
    searchProjects, 
    enableCaching, 
    measurePerformance
  ]);

  // Process projects when dependencies change
  useEffect(() => {
    processProjects();
  }, [processProjects]);

  // Navigation handlers
  const goToPage = useCallback((page: number) => {
    const clampedPage = Math.max(1, Math.min(page, paginationInfo.totalPages));
    setCurrentPage(clampedPage);
  }, [paginationInfo.totalPages]);

  const goToFirstPage = useCallback(() => goToPage(1), [goToPage]);
  const goToLastPage = useCallback(() => goToPage(paginationInfo.totalPages), [goToPage, paginationInfo.totalPages]);
  const goToPreviousPage = useCallback(() => goToPage(currentPage - 1), [goToPage, currentPage]);
  const goToNextPage = useCallback(() => goToPage(currentPage + 1), [goToPage, currentPage]);

  const handlePageSizeChange = useCallback((newPageSize: string) => {
    setPageSize(parseInt(newPageSize, 10));
    setCurrentPage(1); // Reset to first page
  }, []);

  const handlePageJump = useCallback((event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      const target = event.target as HTMLInputElement;
      const page = parseInt(target.value, 10);
      if (!isNaN(page)) {
        goToPage(page);
      }
    }
  }, [goToPage]);

  if (error) {
    return (
      <Card className={cn("bg-surface-100/30 backdrop-blur border-surface-200/50", className)}>
        <CardContent className="p-8 text-center">
          <div className="space-y-4">
            <div className="w-16 h-16 mx-auto bg-red-500/20 rounded-full flex items-center justify-center">
              <span className="text-2xl">⚠️</span>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-red-300 mb-2">
                {isRTL ? 'שגיאה בטעינת הפרויקטים' : 'Error Loading Projects'}
              </h3>
              <p className="text-slate-400 mb-4">{error}</p>
              <Button onClick={processProjects} variant="outline">
                {isRTL ? 'נסה שוב' : 'Try Again'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className={cn("space-y-6", className)}>
      {/* Header with pagination info */}
      <Card className="bg-surface-100/30 backdrop-blur border-surface-200/50">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg text-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span>{isRTL ? 'רשימת פרויקטים' : 'Project List'}</span>
              {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
            </div>
            <Badge variant="outline" className="text-xs">
              {paginationInfo.totalItems} {isRTL ? 'פרויקטים' : 'projects'}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            {/* Page size selector */}
            <div className="flex items-center gap-2">
              <Label className="text-sm text-slate-400">
                {isRTL ? 'פרויקטים בעמוד:' : 'Items per page:'}
              </Label>
              <Select value={pageSize.toString()} onValueChange={handlePageSizeChange}>
                <SelectTrigger className="w-20 bg-surface-200 border-surface-300 text-slate-200">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-surface-200 border-surface-300">
                  {PAGE_SIZE_OPTIONS.map(size => (
                    <SelectItem key={size} value={size.toString()} className="text-slate-200">
                      {size}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Page info */}
            <div className="text-sm text-slate-400">
              {isRTL 
                ? `${paginationInfo.startIndex + 1}-${paginationInfo.endIndex} מתוך ${paginationInfo.totalItems}`
                : `${paginationInfo.startIndex + 1}-${paginationInfo.endIndex} of ${paginationInfo.totalItems}`
              }
            </div>

            {/* Page jump */}
            <div className="flex items-center gap-2">
              <Label className="text-sm text-slate-400">
                {isRTL ? 'עמוד:' : 'Page:'}
              </Label>
              <Input
                type="number"
                min={1}
                max={paginationInfo.totalPages}
                defaultValue={currentPage}
                onKeyDown={handlePageJump}
                className="w-16 h-8 text-center bg-surface-200 border-surface-300 text-slate-200"
              />
              <span className="text-sm text-slate-400">
                {isRTL ? `מתוך ${paginationInfo.totalPages}` : `of ${paginationInfo.totalPages}`}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Project list */}
      <div className="space-y-4">
        {isLoading ? (
          // Loading skeletons
          Array.from({ length: Math.min(pageSize, 5) }).map((_, index) => (
            <Card key={index} className="bg-surface-100/30 backdrop-blur border-surface-200/50">
              <CardContent className="p-4">
                <div className="animate-pulse space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 space-y-2">
                      <div className="h-5 bg-surface-300/50 rounded w-3/4"></div>
                      <div className="h-3 bg-surface-300/30 rounded w-1/2"></div>
                    </div>
                    <div className="h-6 bg-surface-300/50 rounded w-16"></div>
                  </div>
                  <div className="h-10 bg-surface-300/30 rounded w-full"></div>
                  <div className="flex items-center gap-4">
                    <div className="h-3 bg-surface-300/30 rounded w-20"></div>
                    <div className="h-3 bg-surface-300/30 rounded w-16"></div>
                    <div className="h-3 bg-surface-300/30 rounded w-24"></div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        ) : currentPageItems.length === 0 ? (
          // Empty state
          <Card className="bg-surface-100/30 backdrop-blur border-surface-200/50">
            <CardContent className="p-8 text-center">
              <div className="space-y-4">
                <div className="w-16 h-16 mx-auto bg-surface-200/50 rounded-full flex items-center justify-center">
                  <span className="text-2xl">📋</span>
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
        ) : (
          // Project items
          currentPageItems.map((project) => (
            <ProjectCard 
              key={project.id} 
              project={project} 
              onClick={() => onProjectClick(project)}
            />
          ))
        )}
      </div>

      {/* Pagination controls */}
      {paginationInfo.totalPages > 1 && (
        <Card className="bg-surface-100/30 backdrop-blur border-surface-200/50">
          <CardContent className="p-4">
            <div className="flex items-center justify-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={goToFirstPage}
                disabled={currentPage === 1}
                className="p-2"
              >
                <ChevronsLeft className="w-4 h-4" />
              </Button>
              
              <Button
                variant="outline"
                size="sm"
                onClick={goToPreviousPage}
                disabled={currentPage === 1}
                className="p-2"
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>

              {/* Page numbers */}
              <div className="flex items-center gap-1">
                {Array.from({ length: Math.min(7, paginationInfo.totalPages) }, (_, i) => {
                  let pageNumber;
                  if (paginationInfo.totalPages <= 7) {
                    pageNumber = i + 1;
                  } else if (currentPage <= 4) {
                    pageNumber = i + 1;
                  } else if (currentPage >= paginationInfo.totalPages - 3) {
                    pageNumber = paginationInfo.totalPages - 6 + i;
                  } else {
                    pageNumber = currentPage - 3 + i;
                  }

                  const isCurrentPage = pageNumber === currentPage;
                  
                  return (
                    <Button
                      key={pageNumber}
                      variant={isCurrentPage ? "default" : "outline"}
                      size="sm"
                      onClick={() => goToPage(pageNumber)}
                      className={cn(
                        "w-8 h-8 p-0",
                        isCurrentPage && "bg-primary text-primary-foreground"
                      )}
                    >
                      {pageNumber}
                    </Button>
                  );
                })}
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={goToNextPage}
                disabled={currentPage === paginationInfo.totalPages}
                className="p-2"
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
              
              <Button
                variant="outline"
                size="sm"
                onClick={goToLastPage}
                disabled={currentPage === paginationInfo.totalPages}
                className="p-2"
              >
                <ChevronsRight className="w-4 h-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}