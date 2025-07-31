import { useState, useMemo } from 'react';
import { Calendar, Download, Settings, BarChart3, PieChart, TrendingUp, Users, Clock, FileText, Plus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useTranslation } from '@/hooks/useTranslation';
import { useProjects } from '@/hooks/useProjects';
import ProjectStatusChart from '@/components/reports/ProjectStatusChart';
import MonthlyProgressChart from '@/components/reports/MonthlyProgressChart';
import DelayedProjectsAnalysis from '@/components/reports/DelayedProjectsAnalysis';
import ResourceAllocationChart from '@/components/reports/ResourceAllocationChart';
import TimelineOverview from '@/components/reports/TimelineOverview';
import ReportBuilder from '@/components/reports/ReportBuilder';
import ExportReportModal from '@/components/reports/ExportReportModal';
import ScheduleReportModal from '@/components/reports/ScheduleReportModal';
import { format, subMonths, startOfMonth, endOfMonth } from 'date-fns';
import type { DateRange, ReportFilter } from '@/types/reports';

export default function Reports() {
  const { t, isRTL } = useTranslation();
  const { projects } = useProjects();
  
  const [activeTab, setActiveTab] = useState('overview');
  const [dateRange, setDateRange] = useState<DateRange>({
    from: startOfMonth(subMonths(new Date(), 5)),
    to: endOfMonth(new Date())
  });
  
  const [filters, setFilters] = useState<ReportFilter>({
    status: 'all',
    team: 'all',
    priority: 'all'
  });
  
  const [showExportModal, setShowExportModal] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [showReportBuilder, setShowReportBuilder] = useState(false);

  // Filter projects based on current filters and date range
  const filteredProjects = useMemo(() => {
    return projects.filter(project => {
      // Status filter
      if (filters.status !== 'all' && project.status !== filters.status) {
        return false;
      }
      
      // Team filter (check if any team member matches)
      if (filters.team !== 'all' && !project.teamMembers?.some(member => 
        member.toLowerCase().includes(filters.team!.toLowerCase())
      )) {
        return false;
      }
      
      // Priority filter
      if (filters.priority !== 'all' && project.priority !== filters.priority) {
        return false;
      }
      
      // Date range filter
      if (project.startDate) {
        const projectStart = new Date(project.startDate);
        if (projectStart < dateRange.from || projectStart > dateRange.to) {
          return false;
        }
      }
      
      return true;
    });
  }, [projects, filters, dateRange]);

  // Get unique team members for filter
  const teamMembers = useMemo(() => {
    const teams = new Set<string>();
    projects.forEach(project => {
      project.teamMembers?.forEach(member => teams.add(member));
    });
    return Array.from(teams);
  }, [projects]);

  // Calculate key metrics
  const metrics = useMemo(() => {
    const total = filteredProjects.length;
    const completed = filteredProjects.filter(p => p.status === 'completed').length;
    const delayed = filteredProjects.filter(p => {
      if (!p.endDate) return false;
      return new Date(p.endDate) < new Date() && p.status !== 'completed';
    }).length;
    const avgProgress = total > 0 ? 
      filteredProjects.reduce((sum, p) => sum + (p.progress || 0), 0) / total : 0;

    return {
      total,
      completed,
      delayed,
      avgProgress: Math.round(avgProgress),
      onTime: total - delayed - completed
    };
  }, [filteredProjects]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6" style={{ direction: isRTL ? 'rtl' : 'ltr' }}>
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-100 font-rubik">
              {isRTL ? 'דוחות ניהול' : 'Management Reports'}
            </h1>
            <p className="text-slate-400 mt-2">
              {isRTL ? 
                'ניתוח מפורט של ביצועי הפרויקטים והצוות' : 
                'Comprehensive analysis of project and team performance'
              }
            </p>
          </div>
          
          {/* Action Buttons */}
          <div className="flex items-center gap-3">
            <Button
              onClick={() => setShowReportBuilder(true)}
              className="bg-purple-600 hover:bg-purple-700 text-white"
            >
              <Plus className="w-4 h-4 mr-2" />
              {isRTL ? 'בונה דוחות' : 'Report Builder'}
            </Button>
            <Button
              onClick={() => setShowScheduleModal(true)}
              variant="outline"
              className="border-slate-600 text-slate-200 hover:bg-slate-700"
            >
              <Clock className="w-4 h-4 mr-2" />
              {isRTL ? 'תזמן דוח' : 'Schedule'}
            </Button>
            <Button
              onClick={() => setShowExportModal(true)}
              className="bg-green-600 hover:bg-green-700 text-white"
            >
              <Download className="w-4 h-4 mr-2" />
              {isRTL ? 'ייצא' : 'Export'}
            </Button>
          </div>
        </div>

        {/* Filters */}
        <Card className="bg-surface-100/20 border-surface-200/50">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {/* Date Range */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">
                  {isRTL ? 'טווח תאריכים' : 'Date Range'}
                </label>
                <div className="flex items-center gap-2">
                  <Input
                    type="date"
                    value={format(dateRange.from, 'yyyy-MM-dd')}
                    onChange={(e) => setDateRange(prev => ({ 
                      ...prev, 
                      from: new Date(e.target.value) 
                    }))}
                    className="bg-surface-200/50 border-surface-300/50 text-slate-200"
                  />
                  <span className="text-slate-400">-</span>
                  <Input
                    type="date"
                    value={format(dateRange.to, 'yyyy-MM-dd')}
                    onChange={(e) => setDateRange(prev => ({ 
                      ...prev, 
                      to: new Date(e.target.value) 
                    }))}
                    className="bg-surface-200/50 border-surface-300/50 text-slate-200"
                  />
                </div>
              </div>

              {/* Status Filter */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">
                  {isRTL ? 'סטטוס' : 'Status'}
                </label>
                <Select value={filters.status} onValueChange={(value) => 
                  setFilters(prev => ({ ...prev, status: value as any }))
                }>
                  <SelectTrigger className="bg-surface-200/50 border-surface-300/50 text-slate-200">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-surface-200 border-surface-300">
                    <SelectItem value="all" className="text-slate-200">
                      {isRTL ? 'כל הסטטוסים' : 'All Statuses'}
                    </SelectItem>
                    <SelectItem value="planning" className="text-slate-200">
                      {isRTL ? 'תכנון' : 'Planning'}
                    </SelectItem>
                    <SelectItem value="active" className="text-slate-200">
                      {isRTL ? 'פעיל' : 'Active'}
                    </SelectItem>
                    <SelectItem value="completed" className="text-slate-200">
                      {isRTL ? 'הושלם' : 'Completed'}
                    </SelectItem>
                    <SelectItem value="delayed" className="text-slate-200">
                      {isRTL ? 'מתעכב' : 'Delayed'}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Team Filter */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">
                  {isRTL ? 'צוות' : 'Team'}
                </label>
                <Select value={filters.team} onValueChange={(value) => 
                  setFilters(prev => ({ ...prev, team: value }))
                }>
                  <SelectTrigger className="bg-surface-200/50 border-surface-300/50 text-slate-200">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-surface-200 border-surface-300">
                    <SelectItem value="all" className="text-slate-200">
                      {isRTL ? 'כל הצוותים' : 'All Teams'}
                    </SelectItem>
                    {teamMembers.map(member => (
                      <SelectItem key={member} value={member} className="text-slate-200">
                        {member}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Priority Filter */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">
                  {isRTL ? 'עדיפות' : 'Priority'}
                </label>
                <Select value={filters.priority} onValueChange={(value) => 
                  setFilters(prev => ({ ...prev, priority: value as any }))
                }>
                  <SelectTrigger className="bg-surface-200/50 border-surface-300/50 text-slate-200">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-surface-200 border-surface-300">
                    <SelectItem value="all" className="text-slate-200">
                      {isRTL ? 'כל העדיפויות' : 'All Priorities'}
                    </SelectItem>
                    <SelectItem value="high" className="text-slate-200">
                      {isRTL ? 'גבוהה' : 'High'}
                    </SelectItem>
                    <SelectItem value="medium" className="text-slate-200">
                      {isRTL ? 'בינונית' : 'Medium'}
                    </SelectItem>
                    <SelectItem value="low" className="text-slate-200">
                      {isRTL ? 'נמוכה' : 'Low'}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="bg-gradient-to-br from-blue-500/20 to-blue-600/20 border-blue-500/30">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-200 text-sm font-medium">
                    {isRTL ? 'סה״כ פרויקטים' : 'Total Projects'}
                  </p>
                  <p className="text-3xl font-bold text-blue-100">{metrics.total}</p>
                </div>
                <BarChart3 className="w-12 h-12 text-blue-400" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-500/20 to-green-600/20 border-green-500/30">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-200 text-sm font-medium">
                    {isRTL ? 'הושלמו' : 'Completed'}
                  </p>
                  <p className="text-3xl font-bold text-green-100">{metrics.completed}</p>
                </div>
                <TrendingUp className="w-12 h-12 text-green-400" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-red-500/20 to-red-600/20 border-red-500/30">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-red-200 text-sm font-medium">
                    {isRTL ? 'מתעכבים' : 'Delayed'}
                  </p>
                  <p className="text-3xl font-bold text-red-100">{metrics.delayed}</p>
                </div>
                <Clock className="w-12 h-12 text-red-400" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-500/20 to-purple-600/20 border-purple-500/30">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-200 text-sm font-medium">
                    {isRTL ? 'התקדמות ממוצעת' : 'Avg Progress'}
                  </p>
                  <p className="text-3xl font-bold text-purple-100">{metrics.avgProgress}%</p>
                </div>
                <PieChart className="w-12 h-12 text-purple-400" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Report Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-5 bg-surface-100/20 border border-surface-200/50">
            <TabsTrigger value="overview" className="text-slate-300 data-[state=active]:text-slate-100">
              {isRTL ? 'סקירה' : 'Overview'}
            </TabsTrigger>
            <TabsTrigger value="status" className="text-slate-300 data-[state=active]:text-slate-100">
              {isRTL ? 'סטטוס' : 'Status'}
            </TabsTrigger>
            <TabsTrigger value="progress" className="text-slate-300 data-[state=active]:text-slate-100">
              {isRTL ? 'התקדמות' : 'Progress'}
            </TabsTrigger>
            <TabsTrigger value="resources" className="text-slate-300 data-[state=active]:text-slate-100">
              {isRTL ? 'משאבים' : 'Resources'}
            </TabsTrigger>
            <TabsTrigger value="timeline" className="text-slate-300 data-[state=active]:text-slate-100">
              {isRTL ? 'לוח זמנים' : 'Timeline'}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <ProjectStatusChart projects={filteredProjects} />
              <DelayedProjectsAnalysis projects={filteredProjects} />
            </div>
            <MonthlyProgressChart projects={filteredProjects} dateRange={dateRange} />
          </TabsContent>

          <TabsContent value="status" className="space-y-6">
            <ProjectStatusChart projects={filteredProjects} detailed={true} />
          </TabsContent>

          <TabsContent value="progress" className="space-y-6">
            <MonthlyProgressChart projects={filteredProjects} dateRange={dateRange} detailed={true} />
          </TabsContent>

          <TabsContent value="resources" className="space-y-6">
            <ResourceAllocationChart projects={filteredProjects} />
          </TabsContent>

          <TabsContent value="timeline" className="space-y-6">
            <TimelineOverview projects={filteredProjects} dateRange={dateRange} />
          </TabsContent>
        </Tabs>

        {/* Modals */}
        <ExportReportModal
          isOpen={showExportModal}
          onClose={() => setShowExportModal(false)}
          projects={filteredProjects}
          reportType={activeTab}
          dateRange={dateRange}
        />

        <ScheduleReportModal
          isOpen={showScheduleModal}
          onClose={() => setShowScheduleModal(false)}
          filters={filters}
          dateRange={dateRange}
        />

        <ReportBuilder
          isOpen={showReportBuilder}
          onClose={() => setShowReportBuilder(false)}
          projects={projects}
        />
      </div>
    </div>
  );
}