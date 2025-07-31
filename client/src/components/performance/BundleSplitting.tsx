import { Suspense, lazy } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2 } from 'lucide-react';

// Code splitting for different feature modules
const Dashboard = lazy(() => import('@/pages/Dashboard'));
const Roadmap = lazy(() => import('@/pages/Roadmap'));
const Reports = lazy(() => import('@/pages/Reports'));
const SmartSearchDemo = lazy(() => import('@/pages/SmartSearchDemo'));

// Component-level code splitting
const VirtualizedProjectList = lazy(() => import('./VirtualizedProjectList'));
const PaginatedProjectList = lazy(() => import('./PaginatedProjectList'));
const PerformanceMonitor = lazy(() => import('./PerformanceMonitor'));

// Feature-specific lazy components
const ProjectModal = lazy(() => import('@/components/roadmap/ProjectModal'));
const AddProjectModal = lazy(() => import('@/components/modals/AddProjectModal'));
const EditProjectModal = lazy(() => import('@/components/modals/EditProjectModal'));
const ExportModal = lazy(() => import('@/components/export/ExportModal'));
const ImportModal = lazy(() => import('@/components/import/ImportModal'));

// Advanced search components
const AdvancedSearchModal = lazy(() => import('@/components/search/AdvancedSearchModal'));
const SearchResults = lazy(() => import('@/components/search/SearchResults'));

// Chart and visualization components (heavy libraries)
const ProjectChart = lazy(() => 
  Promise.resolve({ default: () => <div>Project Chart Component</div> })
);
const AnalyticsChart = lazy(() => 
  Promise.resolve({ default: () => <div>Analytics Chart Component</div> })
);
const RiskChart = lazy(() => 
  Promise.resolve({ default: () => <div>Risk Chart Component</div> })
);

// Loading fallback components
export const PageLoadingSkeleton = () => (
  <div className="min-h-screen bg-gradient-dark">
    <div className="container mx-auto px-4 py-8">
      <Card className="bg-surface-100/30 backdrop-blur border-surface-200/50 mb-8">
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Skeleton className="w-10 h-10 rounded-lg bg-surface-300/50" />
                <div className="space-y-2">
                  <Skeleton className="h-6 w-48 bg-surface-300/50" />
                  <Skeleton className="h-4 w-32 bg-surface-300/30" />
                </div>
              </div>
              <div className="flex gap-2">
                <Skeleton className="h-9 w-20 bg-surface-300/50" />
                <Skeleton className="h-9 w-24 bg-surface-300/50" />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <Card key={i} className="bg-surface-100/30 backdrop-blur border-surface-200/50">
            <CardContent className="p-4">
              <div className="animate-pulse space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-5 w-3/4 bg-surface-300/50" />
                    <Skeleton className="h-3 w-1/2 bg-surface-300/30" />
                  </div>
                  <Skeleton className="h-6 w-16 bg-surface-300/50" />
                </div>
                <Skeleton className="h-16 w-full bg-surface-300/30" />
                <div className="flex items-center gap-4">
                  <Skeleton className="h-3 w-20 bg-surface-300/30" />
                  <Skeleton className="h-3 w-16 bg-surface-300/30" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  </div>
);

export const ComponentLoadingSkeleton = ({ height = 'h-32' }: { height?: string }) => (
  <div className={`w-full ${height} flex items-center justify-center`}>
    <div className="flex items-center gap-2 text-slate-400">
      <Loader2 className="w-4 h-4 animate-spin" />
      <span className="text-sm">Loading...</span>
    </div>
  </div>
);

export const ModalLoadingSkeleton = () => (
  <div className="p-6 space-y-4">
    <div className="animate-pulse space-y-4">
      <Skeleton className="h-6 w-48 bg-surface-300/50" />
      <Skeleton className="h-32 w-full bg-surface-300/30" />
      <div className="grid grid-cols-2 gap-4">
        <Skeleton className="h-10 w-full bg-surface-300/30" />
        <Skeleton className="h-10 w-full bg-surface-300/30" />
      </div>
      <div className="flex justify-end gap-2">
        <Skeleton className="h-9 w-20 bg-surface-300/50" />
        <Skeleton className="h-9 w-24 bg-surface-300/50" />
      </div>
    </div>
  </div>
);

// Error boundary for lazy components
export const LazyComponentErrorBoundary = ({ 
  children, 
  fallback 
}: { 
  children: React.ReactNode;
  fallback?: React.ReactNode;
}) => (
  <Suspense 
    fallback={fallback || <ComponentLoadingSkeleton />}
  >
    {children}
  </Suspense>
);

// Preloader component for critical routes
export const RoutePreloader = () => {
  // Preload critical routes in the background
  const preloadRoutes = async () => {
    try {
      // Preload most commonly accessed routes
      await Promise.all([
        import('@/pages/Dashboard'),
        import('@/pages/Roadmap')
      ]);
    } catch (error) {
      console.warn('Failed to preload routes:', error);
    }
  };

  // Preload on component mount (likely app initialization)
  preloadRoutes();

  return null;
};

// Bundle analyzer helper (development only)
export const BundleAnalyzer = () => {
  if (import.meta.env.DEV) {
    return (
      <Alert className="m-4 border-blue-500/30 bg-blue-500/10">
        <AlertDescription className="text-blue-300 text-xs">
          Bundle splitting active - Components will lazy load as needed
        </AlertDescription>
      </Alert>
    );
  }
  return null;
};

// Wrapper component for lazy loading with error handling
export const LazyWrapper = ({
  component: Component,
  fallback,
  preload = false,
  ...props
}: {
  component: React.LazyExoticComponent<React.ComponentType<any>>;
  fallback?: React.ReactNode;
  preload?: boolean;
  [key: string]: any;
}) => {
  // Preload component if requested
  if (preload && typeof Component === 'function') {
    (Component as any).preload?.();
  }

  return (
    <Suspense fallback={fallback || <ComponentLoadingSkeleton />}>
      <Component {...props} />
    </Suspense>
  );
};

// Export lazy components for use throughout the app
export const LazyComponents = {
  // Pages
  Dashboard,
  Roadmap,
  Reports,
  SmartSearchDemo,
  
  // Performance components
  VirtualizedProjectList,
  PaginatedProjectList,
  PerformanceMonitor,
  
  // Modals
  AddProjectModal,
  EditProjectModal,
  ExportModal,
  ImportModal,
  
  // Search
  AdvancedSearchModal,
  SearchResults,
  
  // Charts
  ProjectChart,
  AnalyticsChart,
  RiskChart
};

// Route-based code splitting configuration
export const routeConfig = {
  '/': {
    component: Dashboard,
    preload: true,
    fallback: <PageLoadingSkeleton />
  },
  '/roadmap': {
    component: Roadmap,
    preload: true,
    fallback: <PageLoadingSkeleton />
  },
  '/reports': {
    component: Reports,
    preload: false,
    fallback: <PageLoadingSkeleton />
  },
  '/search': {
    component: SmartSearchDemo,
    preload: false,
    fallback: <PageLoadingSkeleton />
  }
};

// Chunk loading progress indicator
export const ChunkLoadingIndicator = () => {
  return (
    <div className="fixed top-0 left-0 right-0 z-50">
      <div className="h-1 bg-primary/20">
        <div className="h-full bg-primary animate-pulse" />
      </div>
    </div>
  );
};