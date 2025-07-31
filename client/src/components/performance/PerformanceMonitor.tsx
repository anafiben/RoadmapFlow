import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Activity, 
  Zap, 
  Database, 
  Clock, 
  TrendingUp, 
  AlertTriangle,
  RefreshCw,
  Download,
  Eye
} from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import { useCacheAnalytics } from '@/hooks/useCache';
import { useMemoryMonitor, useFPSMonitor } from '@/utils/performance';
import { PerformanceMonitor as PM } from '@/utils/performance';
import { cn } from '@/lib/utils';

interface PerformanceMonitorProps {
  className?: string;
  autoRefresh?: boolean;
  refreshInterval?: number;
}

export default function PerformanceMonitor({ 
  className, 
  autoRefresh = true, 
  refreshInterval = 5000 
}: PerformanceMonitorProps) {
  const { isRTL } = useTranslation();
  const { analytics, updateAnalytics } = useCacheAnalytics();
  const memoryInfo = useMemoryMonitor();
  const fps = useFPSMonitor();
  
  const [performanceMetrics, setPerformanceMetrics] = useState<Record<string, any>>({});
  const [isVisible, setIsVisible] = useState(false);
  const [alerts, setAlerts] = useState<Array<{ type: 'warning' | 'error'; message: string }>>([]);

  const pm = PM.getInstance();

  // Update performance metrics
  const updateMetrics = useCallback(() => {
    const metrics = pm.getMetrics();
    setPerformanceMetrics(metrics);
    updateAnalytics();

    // Check for performance issues
    const newAlerts: Array<{ type: 'warning' | 'error'; message: string }> = [];
    
    if (fps < 30) {
      newAlerts.push({
        type: 'warning',
        message: `Low FPS detected: ${fps} FPS`
      });
    }

    if (memoryInfo && memoryInfo.percentage > 80) {
      newAlerts.push({
        type: 'error',
        message: `High memory usage: ${memoryInfo.percentage.toFixed(1)}%`
      });
    }

    Object.entries(metrics).forEach(([name, data]) => {
      if (data.average > 1000) {
        newAlerts.push({
          type: 'warning',
          message: `Slow operation detected: ${name} (${data.average.toFixed(0)}ms avg)`
        });
      }
    });

    setAlerts(newAlerts);
  }, [pm, fps, memoryInfo, updateAnalytics]);

  // Auto-refresh metrics
  useEffect(() => {
    if (autoRefresh && isVisible) {
      updateMetrics();
      const interval = setInterval(updateMetrics, refreshInterval);
      return () => clearInterval(interval);
    }
  }, [autoRefresh, isVisible, refreshInterval, updateMetrics]);

  // Initialize performance observers
  useEffect(() => {
    pm.initializeObservers();
    return () => pm.cleanup();
  }, [pm]);

  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatTime = (ms: number): string => {
    if (ms < 1000) return `${ms.toFixed(1)}ms`;
    return `${(ms / 1000).toFixed(2)}s`;
  };

  const getPerformanceScore = (): number => {
    let score = 100;
    
    // FPS penalty
    if (fps < 60) score -= (60 - fps) * 0.5;
    
    // Memory penalty
    if (memoryInfo && memoryInfo.percentage > 50) {
      score -= (memoryInfo.percentage - 50) * 0.8;
    }
    
    // Operation speed penalty
    Object.values(performanceMetrics).forEach((metric: any) => {
      if (metric.average > 500) {
        score -= Math.min(20, (metric.average - 500) / 100);
      }
    });
    
    return Math.max(0, Math.min(100, score));
  };

  const exportMetrics = () => {
    const data = {
      timestamp: new Date().toISOString(),
      fps,
      memory: memoryInfo,
      performanceMetrics,
      cacheAnalytics: analytics,
      alerts
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `performance-metrics-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (!isVisible) {
    return (
      <div className={cn("fixed bottom-4 right-4 z-50", className)}>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setIsVisible(true)}
          className="bg-surface-100/90 backdrop-blur border-surface-200/50 text-slate-300 hover:bg-surface-200/90"
        >
          <Activity className="w-4 h-4 mr-2" />
          {isRTL ? 'ביצועים' : 'Performance'}
        </Button>
      </div>
    );
  }

  const performanceScore = getPerformanceScore();

  return (
    <div className={cn("fixed bottom-4 right-4 z-50 w-96", className)}>
      <Card className="bg-surface-100/95 backdrop-blur border-surface-200/50 shadow-xl">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg text-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5" />
              {isRTL ? 'מוניטור ביצועים' : 'Performance Monitor'}
            </div>
            <div className="flex items-center gap-2">
              <Badge 
                className={cn(
                  'text-xs',
                  performanceScore >= 80 ? 'bg-green-500/20 text-green-300 border-green-500/30' :
                  performanceScore >= 60 ? 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30' :
                  'bg-red-500/20 text-red-300 border-red-500/30'
                )}
              >
                {performanceScore.toFixed(0)}%
              </Badge>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsVisible(false)}
                className="p-1 hover:bg-surface-200/50"
              >
                <Eye className="w-4 h-4" />
              </Button>
            </div>
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Alerts */}
          {alerts.length > 0 && (
            <div className="space-y-2">
              {alerts.slice(0, 2).map((alert, index) => (
                <Alert key={index} className={cn(
                  'border text-xs py-2',
                  alert.type === 'error' 
                    ? 'border-red-500/30 bg-red-500/10 text-red-300' 
                    : 'border-yellow-500/30 bg-yellow-500/10 text-yellow-300'
                )}>
                  <AlertTriangle className="w-3 h-3" />
                  <AlertDescription className="text-xs">
                    {alert.message}
                  </AlertDescription>
                </Alert>
              ))}
            </div>
          )}

          <Tabs defaultValue="overview" className="w-full">
            <TabsList className="grid w-full grid-cols-3 bg-surface-200/50">
              <TabsTrigger value="overview" className="text-xs">
                {isRTL ? 'סקירה' : 'Overview'}
              </TabsTrigger>
              <TabsTrigger value="cache" className="text-xs">
                {isRTL ? 'מטמון' : 'Cache'}
              </TabsTrigger>
              <TabsTrigger value="metrics" className="text-xs">
                {isRTL ? 'מדדים' : 'Metrics'}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-3 mt-3">
              {/* FPS */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-blue-400" />
                  <span className="text-sm text-slate-300">FPS</span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={cn(
                    'text-xs',
                    fps >= 50 ? 'bg-green-500/20 text-green-300' :
                    fps >= 30 ? 'bg-yellow-500/20 text-yellow-300' :
                    'bg-red-500/20 text-red-300'
                  )}>
                    {fps}
                  </Badge>
                </div>
              </div>

              {/* Memory Usage */}
              {memoryInfo && (
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Database className="w-4 h-4 text-purple-400" />
                      <span className="text-sm text-slate-300">
                        {isRTL ? 'זיכרון' : 'Memory'}
                      </span>
                    </div>
                    <div className="text-xs text-slate-400">
                      {formatBytes(memoryInfo.used)} / {formatBytes(memoryInfo.total)}
                    </div>
                  </div>
                  <Progress 
                    value={memoryInfo.percentage} 
                    className="h-2 bg-surface-300/30"
                  />
                </div>
              )}

              {/* Top Operations */}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-orange-400" />
                  <span className="text-sm text-slate-300">
                    {isRTL ? 'פעולות איטיות' : 'Slow Operations'}
                  </span>
                </div>
                <div className="space-y-1 max-h-20 overflow-y-auto">
                  {Object.entries(performanceMetrics)
                    .sort(([,a], [,b]) => (b as any).average - (a as any).average)
                    .slice(0, 3)
                    .map(([name, data]) => (
                      <div key={name} className="flex items-center justify-between text-xs">
                        <span className="text-slate-400 truncate">{name}</span>
                        <span className="text-slate-300">
                          {formatTime((data as any).average)}
                        </span>
                      </div>
                    ))}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="cache" className="space-y-3 mt-3">
              {/* Memory Cache */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-300">
                    {isRTL ? 'מטמון זיכרון' : 'Memory Cache'}
                  </span>
                  <Badge variant="outline" className="text-xs">
                    {analytics.memoryCache.size}/{analytics.memoryCache.maxSize}
                  </Badge>
                </div>
                <div className="text-xs text-slate-400">
                  {formatBytes(analytics.memoryCache.totalSize)}
                </div>
              </div>

              {/* Query Cache */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-300">
                    {isRTL ? 'מטמון שאילתות' : 'Query Cache'}
                  </span>
                  <Badge variant="outline" className="text-xs">
                    {analytics.queryCache.size}
                  </Badge>
                </div>
              </div>

              {/* IndexedDB */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-300">IndexedDB</span>
                  <span className="text-xs text-slate-400">
                    {formatBytes(analytics.indexedDBSize)}
                  </span>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="metrics" className="space-y-3 mt-3">
              <div className="space-y-2 max-h-32 overflow-y-auto">
                {Object.entries(performanceMetrics).map(([name, data]) => (
                  <div key={name} className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-300 truncate">{name}</span>
                      <span className="text-xs text-slate-400">
                        {formatTime((data as any).average)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>Count: {(data as any).count}</span>
                      <span>Latest: {formatTime((data as any).latest)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>
          </Tabs>

          {/* Actions */}
          <div className="flex items-center gap-2 pt-2 border-t border-surface-200/30">
            <Button
              variant="outline"
              size="sm"
              onClick={updateMetrics}
              className="flex-1 text-xs"
            >
              <RefreshCw className="w-3 h-3 mr-1" />
              {isRTL ? 'רענן' : 'Refresh'}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={exportMetrics}
              className="flex-1 text-xs"
            >
              <Download className="w-3 h-3 mr-1" />
              {isRTL ? 'ייצא' : 'Export'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}