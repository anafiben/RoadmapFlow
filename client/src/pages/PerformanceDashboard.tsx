import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Activity, 
  Zap, 
  Database, 
  Settings, 
  TrendingUp,
  Monitor,
  Layers,
  Timer
} from 'lucide-react';
import Header from '@/components/common/Header';
import VirtualizedProjectList from '@/components/performance/VirtualizedProjectList';
import PaginatedProjectList from '@/components/performance/PaginatedProjectList';
import PerformanceMonitor from '@/components/performance/PerformanceMonitor';
import { LazyWrapper, ComponentLoadingSkeleton } from '@/components/performance/BundleSplitting';
import { useProjects } from '@/hooks/useProjects';
import { useTranslation } from '@/hooks/useTranslation';
import { useCacheAnalytics } from '@/hooks/useCache';
import { useMemoryMonitor, useFPSMonitor } from '@/utils/performance';
import { DatabaseManager } from '@/db/indexedDB';
import { IProject } from '@/types';
import PerformanceTestPanel from '@/components/performance/PerformanceTestPanel';
import AccessibilityTestPanel from '@/components/accessibility/AccessibilityTestPanel';
import EdgeCaseTestPanel from '@/components/testing/EdgeCaseTestPanel';
import BilingualTestPanel from '@/components/testing/BilingualTestPanel';
import TestRunner from '@/components/testing/TestRunner';

export default function PerformanceDashboard() {
  const { isRTL } = useTranslation();
  const { projects } = useProjects();
  const { analytics } = useCacheAnalytics();
  const memoryInfo = useMemoryMonitor();
  const fps = useFPSMonitor();
  
  const [selectedProject, setSelectedProject] = useState<IProject | null>(null);
  const [viewMode, setViewMode] = useState<'virtualized' | 'paginated'>('virtualized');
  const [enableLazyLoading, setEnableLazyLoading] = useState(true);
  const [enableCaching, setEnableCaching] = useState(true);
  const [showPerformanceMonitor, setShowPerformanceMonitor] = useState(true);
  const [batchSize, setBatchSize] = useState(50);
  const [dbHealth, setDbHealth] = useState<any>(null);

  // Generate large dataset for performance testing
  const [testProjects, setTestProjects] = useState<IProject[]>([]);
  const [projectCount, setProjectCount] = useState(100);

  useEffect(() => {
    // Generate test projects for performance testing
    const generateTestProjects = (count: number): IProject[] => {
      const statuses = ['active', 'pending', 'completed', 'planning', 'hold', 'delayed'];
      const priorities = ['low', 'medium', 'high'];
      const teamMembers = ['Alice', 'Bob', 'Charlie', 'Diana', 'Eve', 'Frank'];
      
      return Array.from({ length: count }, (_, i) => ({
        id: `test-project-${i}`,
        reqNumber: `REQ-${String(i + 1).padStart(4, '0')}`,
        title: {
          hebrew: `פרויקט בדיקה ${i + 1}`,
          english: `Test Project ${i + 1}`
        },
        description: {
          hebrew: `תיאור מפורט לפרויקט בדיקה מספר ${i + 1}. פרויקט זה נועד לבדוק ביצועים עם כמות גדולה של נתונים.`,
          english: `Detailed description for test project number ${i + 1}. This project is designed to test performance with large amounts of data.`
        },
        status: statuses[Math.floor(Math.random() * statuses.length)] as any,
        priority: priorities[Math.floor(Math.random() * priorities.length)] as any,
        progress: Math.floor(Math.random() * 101),
        startDate: new Date(2024, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1),
        endDate: new Date(2025, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1),
        teamMembers: Array.from(
          { length: Math.floor(Math.random() * 4) + 1 }, 
          () => teamMembers[Math.floor(Math.random() * teamMembers.length)]
        ),
        tags: [`tag-${Math.floor(Math.random() * 10)}`, `category-${Math.floor(Math.random() * 5)}`],
        tasks: [],
        risks: [],
        milestones: [],
        createdAt: new Date(),
        updatedAt: new Date()
      }));
    };

    setTestProjects(generateTestProjects(projectCount));
  }, [projectCount]);

  // Check database health
  useEffect(() => {
    const checkDbHealth = async () => {
      try {
        const health = await DatabaseManager.getHealthCheck();
        setDbHealth(health);
      } catch (error) {
        console.error('Failed to check database health:', error);
      }
    };

    checkDbHealth();
    const interval = setInterval(checkDbHealth, 30000); // Check every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const handleProjectClick = (project: IProject) => {
    setSelectedProject(project);
  };

  const projectsToShow = testProjects.length > 0 ? testProjects : projects;

  const getPerformanceScore = (): number => {
    let score = 100;
    
    // FPS penalty
    if (fps < 60) score -= (60 - fps) * 0.5;
    
    // Memory penalty
    if (memoryInfo && memoryInfo.percentage > 50) {
      score -= (memoryInfo.percentage - 50) * 0.8;
    }
    
    return Math.max(0, Math.min(100, score));
  };

  return (
    <div className="min-h-screen bg-gradient-dark">
      <Header />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <Card className="bg-surface-100/30 backdrop-blur rounded-xl p-6 border border-surface-200/50">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                  <Activity className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-slate-100 mb-1 font-rubik">
                    {isRTL ? 'לוח בקרת ביצועים' : 'Performance Dashboard'}
                  </h1>
                  <p className="text-slate-400">
                    {isRTL 
                      ? 'בדיקה וניטור ביצועים עם 1000+ פרויקטים'
                      : 'Testing and monitoring performance with 1000+ projects'
                    }
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <Badge 
                  className={`text-sm px-3 py-1 ${
                    getPerformanceScore() >= 80 
                      ? 'bg-green-500/20 text-green-300 border-green-500/30'
                      : getPerformanceScore() >= 60
                      ? 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30'
                      : 'bg-red-500/20 text-red-300 border-red-500/30'
                  }`}
                >
                  {getPerformanceScore().toFixed(0)}% {isRTL ? 'ביצועים' : 'Performance'}
                </Badge>
              </div>
            </div>
          </Card>
        </div>

        {/* Performance Metrics */}
        <div className="mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* FPS */}
            <Card className="bg-surface-100/30 backdrop-blur border-surface-200/50">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Zap className="w-5 h-5 text-blue-400" />
                    <span className="text-sm text-slate-300">FPS</span>
                  </div>
                  <Badge className={`text-lg font-bold ${
                    fps >= 50 ? 'text-green-300' : fps >= 30 ? 'text-yellow-300' : 'text-red-300'
                  }`}>
                    {fps}
                  </Badge>
                </div>
              </CardContent>
            </Card>

            {/* Memory */}
            <Card className="bg-surface-100/30 backdrop-blur border-surface-200/50">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Database className="w-5 h-5 text-purple-400" />
                    <span className="text-sm text-slate-300">
                      {isRTL ? 'זיכרון' : 'Memory'}
                    </span>
                  </div>
                  <Badge className="text-lg font-bold text-slate-300">
                    {memoryInfo ? `${memoryInfo.percentage.toFixed(1)}%` : 'N/A'}
                  </Badge>
                </div>
              </CardContent>
            </Card>

            {/* Cache Size */}
            <Card className="bg-surface-100/30 backdrop-blur border-surface-200/50">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Layers className="w-5 h-5 text-green-400" />
                    <span className="text-sm text-slate-300">
                      {isRTL ? 'מטמון' : 'Cache'}
                    </span>
                  </div>
                  <Badge className="text-lg font-bold text-slate-300">
                    {analytics.memoryCache.size}
                  </Badge>
                </div>
              </CardContent>
            </Card>

            {/* Database Health */}
            <Card className="bg-surface-100/30 backdrop-blur border-surface-200/50">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Monitor className="w-5 h-5 text-orange-400" />
                    <span className="text-sm text-slate-300">DB</span>
                  </div>
                  <Badge className={`text-lg font-bold ${
                    dbHealth?.status === 'healthy' ? 'text-green-300' :
                    dbHealth?.status === 'degraded' ? 'text-yellow-300' : 'text-red-300'
                  }`}>
                    {dbHealth?.status || 'Unknown'}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Controls */}
        <div className="mb-8">
          <Card className="bg-surface-100/30 backdrop-blur border-surface-200/50">
            <CardHeader>
              <CardTitle className="text-lg text-slate-200 flex items-center gap-2">
                <Settings className="w-5 h-5" />
                {isRTL ? 'הגדרות ביצועים' : 'Performance Settings'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* View Mode */}
                <div className="space-y-2">
                  <Label className="text-sm text-slate-300">
                    {isRTL ? 'מצב תצוגה' : 'View Mode'}
                  </Label>
                  <Select value={viewMode} onValueChange={(value: any) => setViewMode(value)}>
                    <SelectTrigger className="bg-surface-200 border-surface-300 text-slate-200">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-surface-200 border-surface-300">
                      <SelectItem value="virtualized" className="text-slate-200">
                        {isRTL ? 'וירטואלי' : 'Virtualized'}
                      </SelectItem>
                      <SelectItem value="paginated" className="text-slate-200">
                        {isRTL ? 'עמודים' : 'Paginated'}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Project Count */}
                <div className="space-y-2">
                  <Label className="text-sm text-slate-300">
                    {isRTL ? 'מספר פרויקטים' : 'Project Count'}
                  </Label>
                  <Select value={projectCount.toString()} onValueChange={(value) => setProjectCount(parseInt(value))}>
                    <SelectTrigger className="bg-surface-200 border-surface-300 text-slate-200">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-surface-200 border-surface-300">
                      <SelectItem value="100" className="text-slate-200">100</SelectItem>
                      <SelectItem value="500" className="text-slate-200">500</SelectItem>
                      <SelectItem value="1000" className="text-slate-200">1,000</SelectItem>
                      <SelectItem value="2000" className="text-slate-200">2,000</SelectItem>
                      <SelectItem value="5000" className="text-slate-200">5,000</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Batch Size */}
                <div className="space-y-2">
                  <Label className="text-sm text-slate-300">
                    {isRTL ? 'גודל אצווה' : 'Batch Size'}
                  </Label>
                  <Select value={batchSize.toString()} onValueChange={(value) => setBatchSize(parseInt(value))}>
                    <SelectTrigger className="bg-surface-200 border-surface-300 text-slate-200">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-surface-200 border-surface-300">
                      <SelectItem value="25" className="text-slate-200">25</SelectItem>
                      <SelectItem value="50" className="text-slate-200">50</SelectItem>
                      <SelectItem value="100" className="text-slate-200">100</SelectItem>
                      <SelectItem value="200" className="text-slate-200">200</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Toggle Settings */}
                <div className="space-y-4">
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="lazy-loading"
                      checked={enableLazyLoading}
                      onCheckedChange={setEnableLazyLoading}
                    />
                    <Label htmlFor="lazy-loading" className="text-sm text-slate-300">
                      {isRTL ? 'טעינה עצלה' : 'Lazy Loading'}
                    </Label>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="caching"
                      checked={enableCaching}
                      onCheckedChange={setEnableCaching}
                    />
                    <Label htmlFor="caching" className="text-sm text-slate-300">
                      {isRTL ? 'מטמון' : 'Caching'}
                    </Label>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Project List */}
        <div className="mb-8">
          <Card className="bg-surface-100/30 backdrop-blur border-surface-200/50">
            <CardHeader>
              <CardTitle className="text-lg text-slate-200 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  {isRTL ? 'רשימת פרויקטים' : 'Project List'}
                </div>
                <Badge variant="outline" className="text-sm">
                  {projectsToShow.length.toLocaleString()} {isRTL ? 'פרויקטים' : 'projects'}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {viewMode === 'virtualized' ? (
                <VirtualizedProjectList
                  projects={projectsToShow}
                  onProjectClick={handleProjectClick}
                  enableLazyLoading={enableLazyLoading}
                  batchSize={batchSize}
                />
              ) : (
                <PaginatedProjectList
                  projects={projectsToShow}
                  onProjectClick={handleProjectClick}
                  enableCaching={enableCaching}
                  defaultPageSize={batchSize}
                />
              )}
            </CardContent>
          </Card>
        </div>

        {/* Tabs for Different Views */}
        <Tabs defaultValue="testing" className="w-full">
          <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 bg-surface-200/30 mb-6">
            <TabsTrigger value="testing" className="data-[state=active]:bg-primary/20 text-slate-300 text-sm md:text-base">
              {isRTL ? 'ביצועים' : 'Performance'}
            </TabsTrigger>
            <TabsTrigger value="accessibility" className="data-[state=active]:bg-primary/20 text-slate-300 text-sm md:text-base">
              {isRTL ? 'נגישות' : 'Accessibility'}
            </TabsTrigger>
            <TabsTrigger value="optimization" className="data-[state=active]:bg-primary/20 text-slate-300 text-sm md:text-base">
              {isRTL ? 'מקרי קצה' : 'Edge Cases'}
            </TabsTrigger>
            <TabsTrigger value="bilingual" className="data-[state=active]:bg-primary/20 text-slate-300 text-sm md:text-base">
              {isRTL ? 'דו-לשוני' : 'Bilingual'}
            </TabsTrigger>
            <TabsTrigger value="unit-tests" className="data-[state=active]:bg-primary/20 text-slate-300 text-sm md:text-base">
              {isRTL ? 'בדיקות יחידה' : 'Unit Tests'}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="testing" className="space-y-6">
            <PerformanceTestPanel />
          </TabsContent>

          <TabsContent value="accessibility" className="space-y-6">
            <AccessibilityTestPanel />
          </TabsContent>

          <TabsContent value="optimization" className="space-y-6">
            <EdgeCaseTestPanel />
          </TabsContent>

          <TabsContent value="bilingual" className="space-y-6">
            <BilingualTestPanel />
          </TabsContent>

          <TabsContent value="unit-tests" className="space-y-6">
            <TestRunner />
          </TabsContent>

          <TabsContent value="overview" className="space-y-6">
            {/* Performance Monitor */}
            {showPerformanceMonitor && (
              <PerformanceMonitor 
                autoRefresh={true}
                refreshInterval={5000}
              />
            )}
          </TabsContent>

          <TabsContent value="optimization" className="space-y-6">
            <Card className="bg-surface-100/30 backdrop-blur border-surface-200/50">
              <CardHeader>
                <CardTitle className="text-lg text-slate-200">
                  {isRTL ? 'אופטימיזציה אוטומטית' : 'Automatic Optimization'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-300">
                  {isRTL 
                    ? 'הכלים לאופטימיזציה אוטומטית יהיו זמינים בקרוב'
                    : 'Automatic optimization tools will be available soon'}
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings" className="space-y-6">
            <Card className="bg-surface-100/30 backdrop-blur border-surface-200/50">
              <CardHeader>
                <CardTitle className="text-lg text-slate-200">
                  {isRTL ? 'הגדרות מתקדמות' : 'Advanced Settings'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="performance-monitor"
                      checked={showPerformanceMonitor}
                      onCheckedChange={setShowPerformanceMonitor}
                    />
                    <Label htmlFor="performance-monitor" className="text-sm text-slate-300">
                      {isRTL ? 'הצג מוניטור ביצועים' : 'Show Performance Monitor'}
                    </Label>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}