import { useState, useMemo } from 'react';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import { Plus, X, Settings, BarChart3, PieChart, TrendingUp, Grid, Save, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useTranslation } from '@/hooks/useTranslation';
import { useToast } from '@/hooks/use-toast';
import type { IProject } from '@/types';
import type { ReportMetric, CustomReport, ReportLayout } from '@/types/reports';

interface ReportBuilderProps {
  isOpen: boolean;
  onClose: () => void;
  projects: IProject[];
}

const AVAILABLE_METRICS: ReportMetric[] = [
  {
    id: 'total-projects',
    name: 'Total Projects',
    type: 'number',
    category: 'overview',
    description: 'Total number of projects',
    calculation: (projects) => projects.length
  },
  {
    id: 'completed-projects',
    name: 'Completed Projects',
    type: 'number',
    category: 'overview',
    description: 'Number of completed projects',
    calculation: (projects) => projects.filter(p => p.status === 'completed').length
  },
  {
    id: 'active-projects',
    name: 'Active Projects',
    type: 'number',
    category: 'overview',
    description: 'Number of active projects',
    calculation: (projects) => projects.filter(p => p.status === 'active').length
  },
  {
    id: 'delayed-projects',
    name: 'Delayed Projects',
    type: 'number',
    category: 'overview',
    description: 'Number of delayed projects',
    calculation: (projects) => projects.filter(p => {
      if (!p.endDate || p.status === 'completed') return false;
      return new Date(p.endDate) < new Date();
    }).length
  },
  {
    id: 'avg-progress',
    name: 'Average Progress',
    type: 'percentage',
    category: 'progress',
    description: 'Average completion percentage across all projects',
    calculation: (projects) => {
      if (projects.length === 0) return 0;
      return Math.round(projects.reduce((sum, p) => sum + (p.progress || 0), 0) / projects.length);
    }
  },
  {
    id: 'status-distribution',
    name: 'Status Distribution',
    type: 'chart',
    category: 'status',
    description: 'Pie chart showing project status distribution',
    calculation: (projects) => {
      const statusCounts = projects.reduce((acc, project) => {
        const status = project.status || 'planning';
        acc[status] = (acc[status] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);
      return Object.entries(statusCounts).map(([status, count]) => ({ name: status, value: count }));
    }
  },
  {
    id: 'team-workload',
    name: 'Team Workload',
    type: 'table',
    category: 'resources',
    description: 'Table showing team member workload distribution',
    calculation: (projects) => {
      const memberProjects = new Map<string, IProject[]>();
      projects.forEach(project => {
        if (project.teamMembers) {
          project.teamMembers.forEach(member => {
            if (!memberProjects.has(member)) {
              memberProjects.set(member, []);
            }
            memberProjects.get(member)!.push(project);
          });
        }
      });
      return Array.from(memberProjects.entries()).map(([member, memberProjects]) => ({
        member,
        projects: memberProjects.length,
        active: memberProjects.filter(p => p.status === 'active').length,
        completed: memberProjects.filter(p => p.status === 'completed').length
      }));
    }
  }
];

export default function ReportBuilder({ isOpen, onClose, projects }: ReportBuilderProps) {
  const { t, isRTL } = useTranslation();
  const { toast } = useToast();
  
  const [reportName, setReportName] = useState('');
  const [reportDescription, setReportDescription] = useState('');
  const [selectedMetrics, setSelectedMetrics] = useState<ReportMetric[]>([]);
  const [reportLayout, setReportLayout] = useState<ReportLayout[]>([]);
  const [activeTab, setActiveTab] = useState('metrics');
  const [previewMode, setPreviewMode] = useState(false);

  const availableMetricsByCategory = useMemo(() => {
    return AVAILABLE_METRICS.reduce((acc, metric) => {
      if (!acc[metric.category]) {
        acc[metric.category] = [];
      }
      acc[metric.category].push(metric);
      return acc;
    }, {} as Record<string, ReportMetric[]>);
  }, []);

  const handleAddMetric = (metric: ReportMetric) => {
    if (!selectedMetrics.find(m => m.id === metric.id)) {
      setSelectedMetrics(prev => [...prev, metric]);
      
      // Add to layout with default position
      const newLayout: ReportLayout = {
        id: `layout-${metric.id}`,
        metricId: metric.id,
        x: (selectedMetrics.length % 3) * 4,
        y: Math.floor(selectedMetrics.length / 3) * 4,
        w: metric.type === 'chart' || metric.type === 'table' ? 6 : 3,
        h: metric.type === 'chart' || metric.type === 'table' ? 4 : 2
      };
      setReportLayout(prev => [...prev, newLayout]);
    }
  };

  const handleRemoveMetric = (metricId: string) => {
    setSelectedMetrics(prev => prev.filter(m => m.id !== metricId));
    setReportLayout(prev => prev.filter(l => l.metricId !== metricId));
  };

  const handleDragEnd = (result: any) => {
    if (!result.destination) return;

    const items = Array.from(selectedMetrics);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    setSelectedMetrics(items);
  };

  const handleSaveReport = () => {
    if (!reportName.trim()) {
      toast({
        title: isRTL ? 'שם הדוח נדרש' : 'Report name required',
        description: isRTL ? 'אנא הכנס שם לדוח' : 'Please enter a name for the report',
        variant: 'destructive',
      });
      return;
    }

    if (selectedMetrics.length === 0) {
      toast({
        title: isRTL ? 'נדרשים מדדים' : 'Metrics required',
        description: isRTL ? 'אנא בחר לפחות מדד אחד' : 'Please select at least one metric',
        variant: 'destructive',
      });
      return;
    }

    const customReport: CustomReport = {
      id: `report-${Date.now()}`,
      name: reportName,
      description: reportDescription,
      metrics: selectedMetrics,
      layout: reportLayout,
      filters: { status: 'all', team: 'all', priority: 'all' },
      dateRange: {
        from: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        to: new Date()
      },
      createdAt: new Date(),
      updatedAt: new Date()
    };

    // Save to localStorage for persistence
    const savedReports = JSON.parse(localStorage.getItem('customReports') || '[]');
    savedReports.push(customReport);
    localStorage.setItem('customReports', JSON.stringify(savedReports));

    toast({
      title: isRTL ? 'הדוח נשמר בהצלחה' : 'Report saved successfully',
      description: isRTL ? 
        `הדוח "${reportName}" נשמר ויהיה זמין בדשבורד` :
        `Report "${reportName}" has been saved and will be available in dashboard`,
    });

    onClose();
  };

  const renderMetricPreview = (metric: ReportMetric) => {
    const value = metric.calculation(projects);
    
    switch (metric.type) {
      case 'number':
        return (
          <div className="text-center p-4">
            <div className="text-3xl font-bold text-blue-400 mb-2">{value}</div>
            <div className="text-sm text-slate-300">{metric.name}</div>
          </div>
        );
      
      case 'percentage':
        return (
          <div className="text-center p-4">
            <div className="text-3xl font-bold text-green-400 mb-2">{value}%</div>
            <div className="text-sm text-slate-300">{metric.name}</div>
          </div>
        );
      
      case 'chart':
        return (
          <div className="p-4">
            <div className="text-sm font-medium text-slate-300 mb-2">{metric.name}</div>
            <div className="h-32 bg-surface-300/20 rounded-lg flex items-center justify-center">
              <PieChart className="w-16 h-16 text-slate-500" />
            </div>
          </div>
        );
      
      case 'table':
        return (
          <div className="p-4">
            <div className="text-sm font-medium text-slate-300 mb-2">{metric.name}</div>
            <div className="h-32 bg-surface-300/20 rounded-lg flex items-center justify-center">
              <Grid className="w-16 h-16 text-slate-500" />
            </div>
          </div>
        );
      
      default:
        return (
          <div className="p-4 text-center">
            <div className="text-slate-400">{metric.name}</div>
          </div>
        );
    }
  };

  const getMetricIcon = (type: ReportMetric['type']) => {
    switch (type) {
      case 'number':
      case 'percentage':
        return <TrendingUp className="w-4 h-4" />;
      case 'chart':
        return <PieChart className="w-4 h-4" />;
      case 'table':
        return <Grid className="w-4 h-4" />;
      default:
        return <BarChart3 className="w-4 h-4" />;
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex" onClick={onClose}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      
      <div 
        className="relative w-full bg-gradient-to-br from-surface-100/95 to-surface-200/95 backdrop-blur-xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        style={{ direction: isRTL ? 'rtl' : 'ltr' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-surface-200/50 bg-surface-200/30">
          <div className="flex items-center gap-3">
            <Settings className="w-6 h-6 text-purple-400" />
            <div>
              <h2 className="text-xl font-bold text-slate-100 font-rubik">
                {isRTL ? 'בונה דוחות מותאם אישית' : 'Custom Report Builder'}
              </h2>
              <p className="text-sm text-slate-400">
                {isRTL ? 
                  'צור דוחות מותאמים אישית עם מדדים לבחירתך' :
                  'Create custom reports with your choice of metrics'
                }
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              onClick={() => setPreviewMode(!previewMode)}
              variant="outline"
              className="border-slate-600 text-slate-200 hover:bg-slate-700"
              size="sm"
            >
              <Eye className="w-4 h-4 mr-2" />
              {previewMode ? (isRTL ? 'עריכה' : 'Edit') : (isRTL ? 'תצוגה מקדימה' : 'Preview')}
            </Button>
            <Button
              variant="ghost"
              onClick={onClose}
              className="text-slate-400 hover:text-slate-200"
              size="sm"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>
        </div>

        <div className="flex h-[calc(100vh-80px)]">
          {!previewMode && (
            <div className="w-80 border-r border-surface-200/50 bg-surface-100/20 overflow-y-auto">
              {/* Report Info */}
              <div className="p-4 border-b border-surface-200/50">
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium text-slate-300 mb-1 block">
                      {isRTL ? 'שם הדוח' : 'Report Name'}
                    </label>
                    <Input
                      value={reportName}
                      onChange={(e) => setReportName(e.target.value)}
                      placeholder={isRTL ? 'הכנס שם דוח...' : 'Enter report name...'}
                      className="bg-surface-200/50 border-surface-300/50 text-slate-200"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-slate-300 mb-1 block">
                      {isRTL ? 'תיאור' : 'Description'}
                    </label>
                    <Input
                      value={reportDescription}
                      onChange={(e) => setReportDescription(e.target.value)}
                      placeholder={isRTL ? 'תיאור קצר...' : 'Brief description...'}
                      className="bg-surface-200/50 border-surface-300/50 text-slate-200"
                    />
                  </div>
                </div>
              </div>

              {/* Available Metrics */}
              <div className="p-4">
                <h3 className="text-sm font-medium text-slate-300 mb-3">
                  {isRTL ? 'מדדים זמינים' : 'Available Metrics'}
                </h3>
                
                <Tabs defaultValue="overview" className="w-full">
                  <TabsList className="grid w-full grid-cols-2 bg-surface-300/20">
                    <TabsTrigger value="overview" className="text-xs">
                      {isRTL ? 'סקירה' : 'Overview'}
                    </TabsTrigger>
                    <TabsTrigger value="resources" className="text-xs">
                      {isRTL ? 'משאבים' : 'Resources'}
                    </TabsTrigger>
                  </TabsList>
                  
                  {Object.entries(availableMetricsByCategory).map(([category, metrics]) => (
                    <TabsContent key={category} value={category} className="space-y-2 mt-3">
                      {metrics.map(metric => (
                        <div
                          key={metric.id}
                          className="p-3 bg-surface-200/30 rounded-lg border border-surface-300/30 hover:bg-surface-200/40 cursor-pointer transition-colors"
                          onClick={() => handleAddMetric(metric)}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <div className="flex items-center gap-2">
                              {getMetricIcon(metric.type)}
                              <span className="text-sm font-medium text-slate-200">
                                {metric.name}
                              </span>
                            </div>
                            <Plus className="w-4 h-4 text-blue-400" />
                          </div>
                          <p className="text-xs text-slate-400">
                            {metric.description}
                          </p>
                          <Badge className="mt-2 text-xs bg-purple-500/20 text-purple-300">
                            {metric.type}
                          </Badge>
                        </div>
                      ))}
                    </TabsContent>
                  ))}
                </Tabs>
              </div>
            </div>
          )}

          {/* Main Content Area */}
          <div className="flex-1 overflow-y-auto">
            {previewMode ? (
              /* Preview Mode */
              <div className="p-6">
                <div className="mb-6">
                  <h3 className="text-2xl font-bold text-slate-100 mb-2">{reportName || 'Untitled Report'}</h3>
                  {reportDescription && (
                    <p className="text-slate-400">{reportDescription}</p>
                  )}
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {selectedMetrics.map(metric => (
                    <Card key={metric.id} className="bg-surface-100/20 border-surface-200/50">
                      <CardContent className="p-0">
                        {renderMetricPreview(metric)}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            ) : (
              /* Edit Mode */
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-medium text-slate-200">
                    {isRTL ? 'מדדים נבחרים' : 'Selected Metrics'}
                  </h3>
                  <Badge className="bg-blue-500/20 text-blue-300">
                    {selectedMetrics.length} {isRTL ? 'מדדים' : 'metrics'}
                  </Badge>
                </div>

                {selectedMetrics.length === 0 ? (
                  <div className="text-center py-12">
                    <BarChart3 className="w-16 h-16 text-slate-500 mx-auto mb-4" />
                    <h4 className="text-lg font-medium text-slate-300 mb-2">
                      {isRTL ? 'אין מדדים נבחרים' : 'No metrics selected'}
                    </h4>
                    <p className="text-slate-400">
                      {isRTL ? 
                        'בחר מדדים מהחלונית השמאלית כדי להתחיל לבנות את הדוח' :
                        'Select metrics from the left panel to start building your report'
                      }
                    </p>
                  </div>
                ) : (
                  <DragDropContext onDragEnd={handleDragEnd}>
                    <Droppable droppableId="metrics">
                      {(provided) => (
                        <div
                          {...provided.droppableProps}
                          ref={provided.innerRef}
                          className="space-y-4"
                        >
                          {selectedMetrics.map((metric, index) => (
                            <Draggable key={metric.id} draggableId={metric.id} index={index}>
                              {(provided, snapshot) => (
                                <Card
                                  ref={provided.innerRef}
                                  {...provided.draggableProps}
                                  {...provided.dragHandleProps}
                                  className={`bg-surface-100/20 border-surface-200/50 transition-transform ${
                                    snapshot.isDragging ? 'rotate-2 scale-105' : ''
                                  }`}
                                >
                                  <CardHeader className="pb-3">
                                    <div className="flex items-center justify-between">
                                      <div className="flex items-center gap-2">
                                        {getMetricIcon(metric.type)}
                                        <CardTitle className="text-slate-200 text-base">
                                          {metric.name}
                                        </CardTitle>
                                        <Badge className="bg-purple-500/20 text-purple-300 text-xs">
                                          {metric.type}
                                        </Badge>
                                      </div>
                                      <Button
                                        onClick={() => handleRemoveMetric(metric.id)}
                                        variant="ghost"
                                        size="sm"
                                        className="text-red-400 hover:text-red-300 hover:bg-red-500/20"
                                      >
                                        <X className="w-4 h-4" />
                                      </Button>
                                    </div>
                                  </CardHeader>
                                  <CardContent>
                                    <p className="text-sm text-slate-400 mb-3">
                                      {metric.description}
                                    </p>
                                    <div className="bg-surface-200/30 rounded-lg p-3">
                                      {renderMetricPreview(metric)}
                                    </div>
                                  </CardContent>
                                </Card>
                              )}
                            </Draggable>
                          ))}
                          {provided.placeholder}
                        </div>
                      )}
                    </Droppable>
                  </DragDropContext>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-3 p-6 border-t border-surface-200/50 bg-surface-100/20">
          <Button
            variant="outline"
            onClick={onClose}
            className="border-slate-600 text-slate-300 hover:bg-slate-700"
          >
            {isRTL ? 'ביטול' : 'Cancel'}
          </Button>
          <Button
            onClick={handleSaveReport}
            disabled={!reportName.trim() || selectedMetrics.length === 0}
            className="bg-purple-600 hover:bg-purple-700 text-white"
          >
            <Save className="w-4 h-4 mr-2" />
            {isRTL ? 'שמור דוח' : 'Save Report'}
          </Button>
        </div>
      </div>
    </div>
  );
}