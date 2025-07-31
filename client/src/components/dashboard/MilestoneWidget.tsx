import { Flag, Calendar, CheckCircle, Clock, AlertTriangle, Eye, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { useTranslation } from '@/hooks/useTranslation';
import { IMilestone } from '@/types';
import { format, differenceInDays, isAfter, isBefore } from 'date-fns';
import { he, enUS } from 'date-fns/locale';
import { cn } from '@/lib/utils';

interface MilestoneWidgetProps {
  milestones: IMilestone[];
  onViewAll: () => void;
  onViewMilestone: (milestone: IMilestone) => void;
}

export default function MilestoneWidget({ milestones, onViewAll, onViewMilestone }: MilestoneWidgetProps) {
  const { t, isRTL } = useTranslation();

  // Calculate milestone statistics
  const now = new Date();
  const stats = {
    total: milestones.length,
    completed: milestones.filter(m => m.status === 'completed').length,
    inProgress: milestones.filter(m => m.status === 'in-progress').length,
    upcoming: milestones.filter(m => 
      m.status === 'pending' && 
      differenceInDays(m.targetDate, now) <= 14 && 
      differenceInDays(m.targetDate, now) >= 0
    ).length,
    overdue: milestones.filter(m => 
      m.status !== 'completed' && 
      m.status !== 'cancelled' && 
      isAfter(now, m.targetDate)
    ).length,
    thisMonth: milestones.filter(m => {
      const targetMonth = m.targetDate.getMonth();
      const currentMonth = now.getMonth();
      const targetYear = m.targetDate.getFullYear();
      const currentYear = now.getFullYear();
      return targetMonth === currentMonth && targetYear === currentYear;
    }).length
  };

  // Calculate overall progress
  const overallProgress = stats.total > 0 
    ? Math.round((stats.completed / stats.total) * 100)
    : 0;

  // Get upcoming and overdue milestones
  const upcomingMilestones = milestones
    .filter(m => 
      m.status !== 'completed' && 
      m.status !== 'cancelled' && 
      differenceInDays(m.targetDate, now) <= 14 &&
      differenceInDays(m.targetDate, now) >= 0
    )
    .sort((a, b) => new Date(a.targetDate).getTime() - new Date(b.targetDate).getTime())
    .slice(0, 3);

  const overdueMilestones = milestones
    .filter(m => 
      m.status !== 'completed' && 
      m.status !== 'cancelled' && 
      isAfter(now, m.targetDate)
    )
    .sort((a, b) => new Date(a.targetDate).getTime() - new Date(b.targetDate).getTime())
    .slice(0, 3);

  const getStatusColor = (milestone: IMilestone) => {
    if (milestone.status === 'completed') return 'text-green-400';
    if (milestone.status === 'cancelled') return 'text-gray-400';
    if (isAfter(now, milestone.targetDate)) return 'text-red-400';
    if (differenceInDays(milestone.targetDate, now) <= 7) return 'text-yellow-400';
    return 'text-blue-400';
  };

  const getStatusIcon = (milestone: IMilestone) => {
    if (milestone.status === 'completed') return CheckCircle;
    if (isAfter(now, milestone.targetDate)) return AlertTriangle;
    return Clock;
  };

  const MILESTONE_TYPES = [
    { key: 'deliverable', icon: '📦' },
    { key: 'review', icon: '👁️' },
    { key: 'approval', icon: '✅' },
    { key: 'launch', icon: '🚀' },
    { key: 'decision', icon: '⚖️' },
    { key: 'checkpoint', icon: '🎯' }
  ];

  const getMilestoneIcon = (type: IMilestone['type']) => {
    const config = MILESTONE_TYPES.find(t => t.key === type);
    return config?.icon || '🎯';
  };

  return (
    <Card className="bg-surface-100/30 backdrop-blur border-surface-200/50">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg text-slate-200 flex items-center gap-2">
            <Flag className="w-5 h-5" />
            {isRTL ? 'אבני דרך' : 'Milestones'}
          </CardTitle>
          <Button variant="ghost" size="sm" onClick={onViewAll}>
            <Eye className="w-4 h-4 mr-1" />
            {isRTL ? 'צפה בכל' : 'View All'}
          </Button>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Progress Overview */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-400">{isRTL ? 'התקדמות כללית' : 'Overall Progress'}</span>
            <span className="text-sm font-medium text-slate-200">{overallProgress}%</span>
          </div>
          <Progress value={overallProgress} className="h-2" />
          <div className="text-xs text-slate-500 text-center">
            {isRTL ? `${stats.completed} מתוך ${stats.total} הושלמו` : `${stats.completed} of ${stats.total} completed`}
          </div>
        </div>

        {/* Statistics Grid */}
        <div className="grid grid-cols-2 gap-3">
          <div className="text-center p-3 bg-surface-200/30 rounded-lg">
            <div className="text-xl font-bold text-yellow-400">{stats.upcoming}</div>
            <div className="text-xs text-slate-400">{isRTL ? 'קרובים' : 'Upcoming'}</div>
          </div>
          <div className="text-center p-3 bg-surface-200/30 rounded-lg">
            <div className="text-xl font-bold text-red-400">{stats.overdue}</div>
            <div className="text-xs text-slate-400">{isRTL ? 'מתעכבים' : 'Overdue'}</div>
          </div>
        </div>

        {/* Overdue Milestones Alert */}
        {overdueMilestones.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm text-red-400">
              <AlertTriangle className="w-4 h-4" />
              <span>{isRTL ? 'מתעכבים' : 'Overdue'}</span>
            </div>
            <div className="space-y-2">
              {overdueMilestones.map(milestone => {
                const StatusIcon = getStatusIcon(milestone);
                const daysOverdue = Math.abs(differenceInDays(now, milestone.targetDate));
                
                return (
                  <div
                    key={milestone.id}
                    className="flex items-center justify-between p-2 bg-red-500/10 border border-red-500/20 rounded cursor-pointer hover:bg-red-500/15 transition-colors"
                    onClick={() => onViewMilestone(milestone)}
                  >
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <span className="text-lg">{getMilestoneIcon(milestone.type)}</span>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-slate-200 truncate">
                          {isRTL ? milestone.title.hebrew : milestone.title.english}
                        </div>
                        <div className="text-xs text-red-400">
                          {isRTL ? `${daysOverdue} ימים איחור` : `${daysOverdue} days overdue`}
                        </div>
                      </div>
                    </div>
                    <StatusIcon className={cn('w-4 h-4', getStatusColor(milestone))} />
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Upcoming Milestones */}
        {upcomingMilestones.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm text-yellow-400">
              <Calendar className="w-4 h-4" />
              <span>{isRTL ? 'קרובים (14 ימים הקרובים)' : 'Upcoming (Next 14 days)'}</span>
            </div>
            <div className="space-y-2">
              {upcomingMilestones.map(milestone => {
                const StatusIcon = getStatusIcon(milestone);
                const daysUntil = differenceInDays(milestone.targetDate, now);
                
                return (
                  <div
                    key={milestone.id}
                    className="flex items-center justify-between p-2 bg-surface-200/20 rounded cursor-pointer hover:bg-surface-200/30 transition-colors"
                    onClick={() => onViewMilestone(milestone)}
                  >
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <span className="text-lg">{getMilestoneIcon(milestone.type)}</span>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-slate-200 truncate">
                          {isRTL ? milestone.title.hebrew : milestone.title.english}
                        </div>
                        <div className="text-xs text-slate-400">
                          {daysUntil === 0 
                            ? (isRTL ? 'היום' : 'Today')
                            : daysUntil === 1 
                            ? (isRTL ? 'מחר' : 'Tomorrow')
                            : (isRTL ? `בעוד ${daysUntil} ימים` : `In ${daysUntil} days`)
                          }
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="text-xs text-slate-400">
                        {milestone.percentComplete}%
                      </div>
                      <StatusIcon className={cn('w-4 h-4', getStatusColor(milestone))} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Status Summary */}
        <div className="pt-2 border-t border-surface-200/30">
          <div className="grid grid-cols-3 gap-2 text-xs text-slate-400">
            <div className="text-center">
              <div className="text-green-400 font-medium">{stats.completed}</div>
              <div>{isRTL ? 'הושלמו' : 'Completed'}</div>
            </div>
            <div className="text-center">
              <div className="text-blue-400 font-medium">{stats.inProgress}</div>
              <div>{isRTL ? 'בביצוע' : 'In Progress'}</div>
            </div>
            <div className="text-center">
              <div className="text-slate-400 font-medium">{stats.thisMonth}</div>
              <div>{isRTL ? 'החודש' : 'This Month'}</div>
            </div>
          </div>
        </div>

        {/* Empty State */}
        {milestones.length === 0 && (
          <div className="text-center py-6 text-slate-400">
            <Flag className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">{isRTL ? 'לא הוגדרו אבני דרך' : 'No milestones defined'}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}