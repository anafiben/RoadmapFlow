import { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useProjectStore } from '@/store/projectStore';
import { generateTestProjects, measurePerformance, getMemoryUsage, PerformanceMonitor } from '@/utils/performanceTestData';
import { useTranslation } from '@/hooks/useTranslation';
import { Clock, Database, Monitor, Zap, AlertTriangle, CheckCircle, Play, Trash2 } from 'lucide-react';

const performanceMonitor = new PerformanceMonitor();

export default function PerformanceTestPanel() {
  const { t, isRTL } = useTranslation();
  const { projects, addProject, setFilters, getFilteredProjects, clearFilters } = useProjectStore();
  const [isGenerating, setIsGenerating] = useState(false);
  const [testResults, setTestResults] = useState<any>(null);
  const [memoryUsage, setMemoryUsage] = useState(getMemoryUsage());

  const updateMemoryUsage = useCallback(() => {
    setMemoryUsage(getMemoryUsage());
  }, []);

  const generateTestData = async (count: number) => {
    setIsGenerating(true);
    try {
      const endMeasure = performanceMonitor.startMeasure('generateProjects');
      
      const testProjects = generateTestProjects(count);
      console.log(`Generated ${count} test projects`);
      
      // Add projects in batches to avoid UI blocking
      const batchSize = 10;
      for (let i = 0; i < testProjects.length; i += batchSize) {
        const batch = testProjects.slice(i, i + batchSize);
        batch.forEach(project => addProject(project));
        
        // Allow UI to update between batches
        await new Promise(resolve => setTimeout(resolve, 10));
      }
      
      const generateDuration = endMeasure();
      updateMemoryUsage();
      
      console.log(`Added ${count} projects in ${generateDuration.toFixed(2)}ms`);
    } finally {
      setIsGenerating(false);
    }
  };

  const runPerformanceTests = () => {
    console.log('Starting performance tests...');
    
    const results: any = {
      projectCount: projects.length,
      timestamp: new Date().toISOString()
    };

    // Test filtering performance
    const { duration: filterDuration } = measurePerformance(() => {
      setFilters({ status: 'active' });
      return getFilteredProjects();
    }, 'Filter by status');
    results.filterDuration = filterDuration;

    // Test search performance  
    const { duration: searchDuration } = measurePerformance(() => {
      setFilters({ search: 'פרויקט' });
      return getFilteredProjects();
    }, 'Search Hebrew text');
    results.searchDuration = searchDuration;

    // Test combined filters
    const { duration: combinedDuration } = measurePerformance(() => {
      setFilters({ status: 'active', month: 0, search: 'מערכת' });
      return getFilteredProjects();
    }, 'Combined filters');
    results.combinedDuration = combinedDuration;

    // Clear filters
    clearFilters();

    // Memory usage
    results.memoryUsage = getMemoryUsage();
    setMemoryUsage(results.memoryUsage);

    setTestResults(results);
    console.log('Performance test results:', results);
  };

  const clearTestData = () => {
    // Remove test projects (keep only non-test projects)
    const testProjectIds = projects
      .filter(p => p.id.startsWith('test-project-'))
      .map(p => p.id);
    
    // Note: We don't have a bulk delete function, so we'll need to add one or manually clear
    console.log(`Would remove ${testProjectIds.length} test projects`);
    
    // For now, just clear filters and update memory
    clearFilters();
    updateMemoryUsage();
    setTestResults(null);
    performanceMonitor.clearMetrics();
  };

  const getPerformanceStatus = (duration: number) => {
    if (duration < 50) return { status: 'excellent', color: 'bg-green-500', icon: CheckCircle };
    if (duration < 100) return { status: 'good', color: 'bg-yellow-500', icon: Clock };
    return { status: 'needs-optimization', color: 'bg-red-500', icon: AlertTriangle };
  };

  const currentTestProjectCount = projects.filter(p => p.id.startsWith('test-project-')).length;

  return (
    <div className="space-y-6">
      {/* Test Data Generation */}
      <Card className="bg-surface-100/30 backdrop-blur rounded-xl border border-surface-200/50">
        <CardHeader>
          <CardTitle className="text-xl text-slate-200 flex items-center gap-2">
            <Database className="w-6 h-6 text-blue-400" />
            {isRTL ? 'יצירת נתוני בדיקה' : 'Test Data Generation'}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-300">
                {isRTL ? 'פרויקטים כוללים:' : 'Total Projects:'} {projects.length}
              </p>
              <p className="text-slate-400 text-sm">
                {isRTL ? 'פרויקטי בדיקה:' : 'Test Projects:'} {currentTestProjectCount}
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                onClick={() => generateTestData(50)}
                disabled={isGenerating}
                size="sm"
                className="bg-blue-600 hover:bg-blue-700"
              >
                {isGenerating ? (isRTL ? 'מייצר...' : 'Generating...') : (isRTL ? 'הוסף 50' : 'Add 50')}
              </Button>
              <Button
                onClick={() => generateTestData(100)}
                disabled={isGenerating}
                size="sm"
                className="bg-blue-600 hover:bg-blue-700"
              >
                {isGenerating ? (isRTL ? 'מייצר...' : 'Generating...') : (isRTL ? 'הוסף 100' : 'Add 100')}
              </Button>
              <Button
                onClick={clearTestData}
                disabled={isGenerating}
                size="sm"
                variant="outline"
                className="border-slate-600 text-slate-300 hover:bg-slate-700"
              >
                <Trash2 className="w-4 h-4 mr-1" />
                {isRTL ? 'נקה' : 'Clear'}
              </Button>
            </div>
          </div>
          
          {isGenerating && (
            <Progress value={50} className="w-full" />
          )}
        </CardContent>
      </Card>

      {/* Performance Testing */}
      <Card className="bg-surface-100/30 backdrop-blur rounded-xl border border-surface-200/50">
        <CardHeader>
          <CardTitle className="text-xl text-slate-200 flex items-center gap-2">
            <Zap className="w-6 h-6 text-yellow-400" />
            {isRTL ? 'בדיקות ביצועים' : 'Performance Testing'}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button
            onClick={runPerformanceTests}
            disabled={isGenerating}
            className="w-full bg-yellow-600 hover:bg-yellow-700"
          >
            <Play className="w-4 h-4 mr-2" />
            {isRTL ? 'הרץ בדיקות ביצועים' : 'Run Performance Tests'}
          </Button>

          {testResults && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
              {/* Filter Performance */}
              <div className="bg-surface-200/30 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  {(() => {
                    const { status, color, icon: Icon } = getPerformanceStatus(testResults.filterDuration);
                    return (
                      <>
                        <Icon className={`w-4 h-4 text-white`} />
                        <Badge className={`${color} text-white`}>
                          {isRTL ? 'סינון' : 'Filter'}
                        </Badge>
                      </>
                    );
                  })()}
                </div>
                <p className="text-xl font-bold text-slate-200">
                  {testResults.filterDuration.toFixed(1)}ms
                </p>
              </div>

              {/* Search Performance */}
              <div className="bg-surface-200/30 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  {(() => {
                    const { status, color, icon: Icon } = getPerformanceStatus(testResults.searchDuration);
                    return (
                      <>
                        <Icon className={`w-4 h-4 text-white`} />
                        <Badge className={`${color} text-white`}>
                          {isRTL ? 'חיפוש' : 'Search'}
                        </Badge>
                      </>
                    );
                  })()}
                </div>
                <p className="text-xl font-bold text-slate-200">
                  {testResults.searchDuration.toFixed(1)}ms
                </p>
              </div>

              {/* Combined Filters */}
              <div className="bg-surface-200/30 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  {(() => {
                    const { status, color, icon: Icon } = getPerformanceStatus(testResults.combinedDuration);
                    return (
                      <>
                        <Icon className={`w-4 h-4 text-white`} />
                        <Badge className={`${color} text-white`}>
                          {isRTL ? 'משולב' : 'Combined'}
                        </Badge>
                      </>
                    );
                  })()}
                </div>
                <p className="text-xl font-bold text-slate-200">
                  {testResults.combinedDuration.toFixed(1)}ms
                </p>
              </div>

              {/* Project Count */}
              <div className="bg-surface-200/30 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Database className="w-4 h-4 text-blue-400" />
                  <Badge className="bg-blue-500 text-white">
                    {isRTL ? 'פרויקטים' : 'Projects'}
                  </Badge>
                </div>
                <p className="text-xl font-bold text-slate-200">
                  {testResults.projectCount}
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Memory Usage */}
      <Card className="bg-surface-100/30 backdrop-blur rounded-xl border border-surface-200/50">
        <CardHeader>
          <CardTitle className="text-xl text-slate-200 flex items-center gap-2">
            <Monitor className="w-6 h-6 text-purple-400" />
            {isRTL ? 'שימוש בזיכרון' : 'Memory Usage'}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-slate-300">
              {isRTL ? 'זיכרון בשימוש:' : 'Used Memory:'}
            </span>
            <span className="text-slate-200 font-bold">
              {memoryUsage.used}MB / {memoryUsage.total}MB ({memoryUsage.percentage}%)
            </span>
          </div>
          <Progress value={memoryUsage.percentage} className="w-full" />
          <Button
            onClick={updateMemoryUsage}
            size="sm"
            variant="outline"
            className="border-slate-600 text-slate-300 hover:bg-slate-700"
          >
            <Monitor className="w-4 h-4 mr-1" />
            {isRTL ? 'רענן' : 'Refresh'}
          </Button>
        </CardContent>
      </Card>

      {/* Performance Recommendations */}
      {testResults && (
        <Card className="bg-surface-100/30 backdrop-blur rounded-xl border border-surface-200/50">
          <CardHeader>
            <CardTitle className="text-xl text-slate-200">
              {isRTL ? 'המלצות ביצועים' : 'Performance Recommendations'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {testResults.filterDuration > 100 && (
                <div className="flex items-start gap-2 p-3 bg-yellow-500/20 rounded-lg border border-yellow-500/50">
                  <AlertTriangle className="w-5 h-5 text-yellow-400 mt-0.5" />
                  <div>
                    <p className="text-yellow-200 font-semibold">
                      {isRTL ? 'סינון איטי' : 'Slow Filtering'}
                    </p>
                    <p className="text-yellow-300 text-sm">
                      {isRTL ? 'שקול להשתמש ב-virtual scrolling או pagination' : 'Consider using virtual scrolling or pagination'}
                    </p>
                  </div>
                </div>
              )}
              
              {memoryUsage.percentage > 80 && (
                <div className="flex items-start gap-2 p-3 bg-red-500/20 rounded-lg border border-red-500/50">
                  <AlertTriangle className="w-5 h-5 text-red-400 mt-0.5" />
                  <div>
                    <p className="text-red-200 font-semibold">
                      {isRTL ? 'שימוש גבוה בזיכרון' : 'High Memory Usage'}
                    </p>
                    <p className="text-red-300 text-sm">
                      {isRTL ? 'שקול להטמיע lazy loading או cache cleanup' : 'Consider implementing lazy loading or cache cleanup'}
                    </p>
                  </div>
                </div>
              )}
              
              {testResults.filterDuration < 50 && testResults.searchDuration < 50 && (
                <div className="flex items-start gap-2 p-3 bg-green-500/20 rounded-lg border border-green-500/50">
                  <CheckCircle className="w-5 h-5 text-green-400 mt-0.5" />
                  <div>
                    <p className="text-green-200 font-semibold">
                      {isRTL ? 'ביצועים מעולים' : 'Excellent Performance'}
                    </p>
                    <p className="text-green-300 text-sm">
                      {isRTL ? 'כל הפעולות מתבצעות במהירות אופטימלית' : 'All operations are performing optimally'}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}