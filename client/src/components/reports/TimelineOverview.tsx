import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar, Clock, TrendingUp, AlertTriangle } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import { format, differenceInDays, startOfMonth, endOfMonth, eachMonthOfInterval } from 'date-fns';
import { he, enUS } from 'date-fns/locale';
import type { IProject } from '@/types';
import type { DateRange, TimelineData } from '@/types/reports';

interface TimelineOverviewProps {
  projects: IProject[];
  dateRange: DateRange;
}

export default function TimelineOverview({ projects, dateRange }: TimelineOverviewProps) {
  const { t, isRTL } = useTranslation();

  const timelineData = useMemo((): TimelineData[] => {
    return projects
      .filter(project => project.startDate)
      .map(project => ({
        name: isRTL ? project.title.hebrew : project.title.english,
        start: new Date(project.startDate!),
        end: project.endDate ? new Date(project.endDate) : new Date(),
        progress: project.progress || 0,
        status: project.status,
        priority: project.priority,
        reqNumber: project.reqNumber
      }))
      .sort((a, b) => a.start.getTime() - b.start.getTime());
  }, [projects, isRTL]);

  const monthlyTimeline = useMemo(() => {
    const months = eachMonthOfInterval({
      start: startOfMonth(dateRange.from),
      end: endOfMonth(dateRange.to)
    });

    return months.map(month => {
      const monthStart = startOfMonth(month);
      const monthEnd = endOfMonth(month);

      const monthProjects = timelineData.filter(project => {
        return project.start <= monthEnd && project.end >= monthStart;
      });

      const startingProjects = monthProjects.filter(project => 
        project.start >= monthStart && project.start <= monthEnd
      );

      const endingProjects = monthProjects.filter(project => 
        project.end >= monthStart && project.end <= monthEnd && project.status === 'completed'
      );

      const ongoingProjects = monthProjects.filter(project => 
        project.start < monthStart && project.end > monthEnd
      );

      return {
        month,
        monthName: format(month, 'MMM yyyy', { locale: isRTL ? he : enUS }),
        totalProjects: monthProjects.length,
        startingProjects: startingProjects.length,
        endingProjects: endingProjects.length,
        ongoingProjects: ongoingProjects.length,
        projects: monthProjects
      };
    });
  }, [timelineData, dateRange, isRTL]);

  const getStatusColor = (status: string) => {
    const colors = {
      planning: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
      active: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
      completed: 'bg-green-500/20 text-green-300 border-green-500/30',
      delayed: 'bg-red-500/20 text-red-300 border-red-500/30',
      hold: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30'
    };
    return colors[status as keyof typeof colors] || colors.planning;
  };

  const getPriorityIcon = (priority?: string) => {
    if (priority === 'high') return <AlertTriangle className="w-4 h-4 text-red-400" />;
    if (priority === 'medium') return <Clock className="w-4 h-4 text-yellow-400" />;
    return <TrendingUp className="w-4 h-4 text-blue-400" />;
  };

  const getProjectDuration = (project: TimelineData) => {
    return differenceInDays(project.end, project.start);
  };

  return (
    <div className="space-y-6">
      {/* Timeline Summary */}
      <Card className="bg-surface-100/20 border-surface-200/50">
        <CardHeader>
          <CardTitle className="text-slate-100 font-rubik flex items-center gap-2">
            <Calendar className="w-5 h-5 text-blue-400" />
            {isRTL ? 'סקירת לוח זמנים' : 'Timeline Overview'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-400 mb-2">
                {timelineData.length}
              </div>
              <p className="text-slate-300">
                {isRTL ? 'סה״כ פרויקטים' : 'Total Projects'}
              </p>
            </div>
            
            <div className="text-center">
              <div className="text-3xl font-bold text-green-400 mb-2">
                {Math.round(timelineData.reduce((sum, p) => sum + p.progress, 0) / (timelineData.length || 1))}%
              </div>
              <p className="text-slate-300">
                {isRTL ? 'התקדמות ממוצעת' : 'Average Progress'}
              </p>
            </div>
            
            <div className="text-center">
              <div className="text-3xl font-bold text-yellow-400 mb-2">
                {Math.round(timelineData.reduce((sum, p) => sum + getProjectDuration(p), 0) / (timelineData.length || 1))}
              </div>
              <p className="text-slate-300">
                {isRTL ? 'ממוצע ימים' : 'Avg Days'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Monthly Timeline */}
      <Card className="bg-surface-100/20 border-surface-200/50">
        <CardHeader>
          <CardTitle className="text-slate-100 font-rubik">
            {isRTL ? 'לוח זמנים חודשי' : 'Monthly Timeline'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {monthlyTimeline.map((monthData, index) => (
              <div key={index} className="border border-surface-200/30 rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-slate-200">
                    {monthData.monthName}
                  </h3>
                  <div className="flex items-center gap-4 text-sm">
                    <span className="text-green-400">
                      {isRTL ? 'מתחילים:' : 'Starting:'} {monthData.startingProjects}
                    </span>
                    <span className="text-blue-400">
                      {isRTL ? 'נמשכים:' : 'Ongoing:'} {monthData.ongoingProjects}
                    </span>
                    <span className="text-purple-400">
                      {isRTL ? 'מסתיימים:' : 'Ending:'} {monthData.endingProjects}
                    </span>
                  </div>
                </div>

                {monthData.totalProjects > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {monthData.projects.slice(0, 6).map((project, projectIndex) => (
                      <div key={projectIndex} className="bg-surface-200/30 rounded-lg p-3 hover:bg-surface-200/40 transition-colors">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <h4 className="text-sm font-medium text-slate-200 mb-1 truncate">
                              {project.name}
                            </h4>
                            <p className="text-xs text-slate-400">
                              {project.reqNumber}
                            </p>
                          </div>
                          {getPriorityIcon(project.priority)}
                        </div>

                        <div className="flex items-center justify-between mb-2">
                          <Badge className={getStatusColor(project.status)}>
                            {project.status}
                          </Badge>
                          <span className="text-xs text-slate-400">
                            {project.progress}%
                          </span>
                        </div>

                        <div className="text-xs text-slate-500 space-y-1">
                          <div>
                            {isRTL ? 'התחלה:' : 'Start:'} {format(project.start, 'MMM dd', { locale: isRTL ? he : enUS })}
                          </div>
                          <div>
                            {isRTL ? 'סיום:' : 'End:'} {format(project.end, 'MMM dd', { locale: isRTL ? he : enUS })}
                          </div>
                          <div>
                            {isRTL ? 'משך:' : 'Duration:'} {getProjectDuration(project)} {isRTL ? 'ימים' : 'days'}
                          </div>
                        </div>

                        {/* Progress bar */}
                        <div className="mt-3">
                          <div className="w-full bg-surface-300/30 rounded-full h-1.5">
                            <div 
                              className="bg-gradient-to-r from-blue-500 to-purple-500 h-1.5 rounded-full transition-all duration-300"
                              style={{ width: `${project.progress}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                    
                    {monthData.projects.length > 6 && (
                      <div className="bg-surface-200/20 rounded-lg p-3 flex items-center justify-center border-2 border-dashed border-surface-300/50">
                        <p className="text-sm text-slate-400 text-center">
                          {isRTL ? 
                            `ו${monthData.projects.length - 6} פרויקטים נוספים` :
                            `+${monthData.projects.length - 6} more projects`
                          }
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-6 text-slate-400">
                    {isRTL ? 'אין פרויקטים החודש' : 'No projects this month'}
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Detailed Project Timeline */}
      <Card className="bg-surface-100/20 border-surface-200/50">
        <CardHeader>
          <CardTitle className="text-slate-100 font-rubik">
            {isRTL ? 'לוח זמנים מפורט' : 'Detailed Timeline'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {timelineData.map((project, index) => (
              <div key={index} className="flex items-center gap-4 p-3 bg-surface-200/20 rounded-lg hover:bg-surface-200/30 transition-colors">
                <div className="flex-shrink-0">
                  {getPriorityIcon(project.priority)}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="text-sm font-medium text-slate-200 truncate">
                      {project.name}
                    </h4>
                    <Badge className={getStatusColor(project.status)}>
                      {project.status}
                    </Badge>
                  </div>
                  
                  <div className="flex items-center gap-4 text-xs text-slate-400">
                    <span>
                      {format(project.start, 'MMM dd, yyyy', { locale: isRTL ? he : enUS })}
                    </span>
                    <span>→</span>
                    <span>
                      {format(project.end, 'MMM dd, yyyy', { locale: isRTL ? he : enUS })}
                    </span>
                    <span>
                      ({getProjectDuration(project)} {isRTL ? 'ימים' : 'days'})
                    </span>
                  </div>
                </div>
                
                <div className="flex-shrink-0 text-right">
                  <div className="text-sm font-medium text-slate-300">
                    {project.progress}%
                  </div>
                  <div className="w-16 bg-surface-300/30 rounded-full h-1.5 mt-1">
                    <div 
                      className="bg-gradient-to-r from-blue-500 to-purple-500 h-1.5 rounded-full transition-all duration-300"
                      style={{ width: `${project.progress}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}