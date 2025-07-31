import { useMemo } from 'react';
import { AlertTriangle, Clock, Calendar, TrendingDown } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/hooks/useTranslation';
import { format, differenceInDays } from 'date-fns';
import { he, enUS } from 'date-fns/locale';
import type { IProject } from '@/types';

interface DelayedProjectsAnalysisProps {
  projects: IProject[];
}

interface DelayedProject extends IProject {
  daysDelayed: number;
  expectedCompletion: Date;
  impactLevel: 'low' | 'medium' | 'high' | 'critical';
}

export default function DelayedProjectsAnalysis({ projects }: DelayedProjectsAnalysisProps) {
  const { t, isRTL } = useTranslation();

  const delayedProjects = useMemo((): DelayedProject[] => {
    const now = new Date();
    
    return projects
      .filter(project => {
        if (!project.endDate || project.status === 'completed') return false;
        return new Date(project.endDate) < now;
      })
      .map(project => {
        const endDate = new Date(project.endDate!);
        const daysDelayed = differenceInDays(now, endDate);
        
        // Calculate impact level based on delay duration and priority
        let impactLevel: DelayedProject['impactLevel'] = 'low';
        if (daysDelayed > 30 || project.priority === 'high') {
          impactLevel = 'critical';
        } else if (daysDelayed > 14 || project.priority === 'medium') {
          impactLevel = 'high';
        } else if (daysDelayed > 7) {
          impactLevel = 'medium';
        }

        // Estimate new completion date based on current progress
        const progressRatio = (project.progress || 0) / 100;
        const totalDuration = differenceInDays(endDate, new Date(project.startDate || endDate));
        const remainingWork = Math.max(0, 1 - progressRatio);
        const estimatedRemainingDays = totalDuration * remainingWork;
        const expectedCompletion = new Date(Date.now() + estimatedRemainingDays * 24 * 60 * 60 * 1000);

        return {
          ...project,
          daysDelayed,
          expectedCompletion,
          impactLevel
        };
      })
      .sort((a, b) => {
        // Sort by impact level first, then by days delayed
        const impactOrder = { critical: 4, high: 3, medium: 2, low: 1 };
        if (impactOrder[a.impactLevel] !== impactOrder[b.impactLevel]) {
          return impactOrder[b.impactLevel] - impactOrder[a.impactLevel];
        }
        return b.daysDelayed - a.daysDelayed;
      });
  }, [projects]);

  const delayStats = useMemo(() => {
    const total = delayedProjects.length;
    const critical = delayedProjects.filter(p => p.impactLevel === 'critical').length;
    const high = delayedProjects.filter(p => p.impactLevel === 'high').length;
    const avgDelay = total > 0 ? 
      Math.round(delayedProjects.reduce((sum, p) => sum + p.daysDelayed, 0) / total) : 0;
    
    return { total, critical, high, avgDelay };
  }, [delayedProjects]);

  const getImpactColor = (level: DelayedProject['impactLevel']) => {
    const colors = {
      low: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
      medium: 'bg-orange-500/20 text-orange-300 border-orange-500/30',
      high: 'bg-red-500/20 text-red-300 border-red-500/30',
      critical: 'bg-red-600/30 text-red-200 border-red-600/50'
    };
    return colors[level];
  };

  const getImpactLabel = (level: DelayedProject['impactLevel']) => {
    const labels = {
      low: { hebrew: 'נמוך', english: 'Low' },
      medium: { hebrew: 'בינוני', english: 'Medium' },
      high: { hebrew: 'גבוה', english: 'High' },
      critical: { hebrew: 'קריטי', english: 'Critical' }
    };
    return isRTL ? labels[level].hebrew : labels[level].english;
  };

  return (
    <Card className="bg-surface-100/20 border-surface-200/50">
      <CardHeader>
        <CardTitle className="text-slate-100 font-rubik flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-red-400" />
          {isRTL ? 'ניתוח פרויקטים מתעכבים' : 'Delayed Projects Analysis'}
        </CardTitle>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-red-400">{delayStats.total}</p>
            <p className="text-xs text-slate-400">
              {isRTL ? 'סה״כ מתעכבים' : 'Total Delayed'}
            </p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-red-500">{delayStats.critical}</p>
            <p className="text-xs text-slate-400">
              {isRTL ? 'קריטיים' : 'Critical'}
            </p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-orange-400">{delayStats.high}</p>
            <p className="text-xs text-slate-400">
              {isRTL ? 'עדיפות גבוהה' : 'High Priority'}
            </p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-slate-300">{delayStats.avgDelay}</p>
            <p className="text-xs text-slate-400">
              {isRTL ? 'ממוצע ימי איחור' : 'Avg Days Delayed'}
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {delayedProjects.length === 0 ? (
          <div className="text-center py-8">
            <Clock className="w-12 h-12 text-green-500 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-green-400 mb-2">
              {isRTL ? 'כל הפרויקטים בזמן!' : 'All Projects On Time!'}
            </h3>
            <p className="text-slate-400">
              {isRTL ? 
                'אין פרויקטים מתעכבים כרגע' : 
                'No delayed projects at the moment'
              }
            </p>
          </div>
        ) : (
          <div className="space-y-4 max-h-80 overflow-y-auto">
            {delayedProjects.slice(0, 10).map((project) => (
              <div 
                key={project.id}
                className="bg-surface-200/30 rounded-lg p-4 border border-surface-300/30 hover:bg-surface-200/40 transition-colors"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h4 className="font-medium text-slate-200 mb-1">
                      {isRTL ? project.title.hebrew : project.title.english}
                    </h4>
                    <p className="text-sm text-slate-400">
                      {project.reqNumber}
                    </p>
                  </div>
                  <Badge className={getImpactColor(project.impactLevel)}>
                    {getImpactLabel(project.impactLevel)}
                  </Badge>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div className="flex items-center gap-2 text-red-400">
                    <Clock className="w-4 h-4" />
                    <span>
                      {project.daysDelayed} {isRTL ? 'ימים' : 'days'}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-2 text-slate-400">
                    <TrendingDown className="w-4 h-4" />
                    <span>{project.progress || 0}%</span>
                  </div>
                  
                  <div className="flex items-center gap-2 text-slate-400">
                    <Calendar className="w-4 h-4" />
                    <span>
                      {isRTL ? 'היה אמור:' : 'Due:'} {format(new Date(project.endDate!), 'MMM dd', { locale: isRTL ? he : enUS })}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-2 text-blue-400">
                    <Calendar className="w-4 h-4" />
                    <span>
                      {isRTL ? 'צפוי:' : 'Est:'} {format(project.expectedCompletion, 'MMM dd', { locale: isRTL ? he : enUS })}
                    </span>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mt-3">
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                    <span>{isRTL ? 'התקדמות' : 'Progress'}</span>
                    <span>{project.progress || 0}%</span>
                  </div>
                  <div className="w-full bg-surface-300/30 rounded-full h-2">
                    <div 
                      className="bg-gradient-to-r from-red-500 to-orange-500 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${project.progress || 0}%` }}
                    />
                  </div>
                </div>

                {/* Team Members */}
                {project.teamMembers && project.teamMembers.length > 0 && (
                  <div className="mt-3 flex items-center gap-2">
                    <span className="text-xs text-slate-400">
                      {isRTL ? 'צוות:' : 'Team:'}
                    </span>
                    <div className="flex items-center gap-1">
                      {project.teamMembers.slice(0, 3).map((member, index) => (
                        <div 
                          key={index}
                          className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white text-xs font-bold"
                          title={member}
                        >
                          {member.charAt(0).toUpperCase()}
                        </div>
                      ))}
                      {project.teamMembers.length > 3 && (
                        <span className="text-xs text-slate-400">
                          +{project.teamMembers.length - 3}
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
            
            {delayedProjects.length > 10 && (
              <div className="text-center pt-4 border-t border-surface-200/50">
                <p className="text-sm text-slate-400">
                  {isRTL ? 
                    `ו${delayedProjects.length - 10} פרויקטים נוספים...` :
                    `And ${delayedProjects.length - 10} more projects...`
                  }
                </p>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}