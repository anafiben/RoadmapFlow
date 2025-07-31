import { Flag, Calendar, User, CheckCircle, Clock, AlertTriangle, Target } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useTranslation } from '@/hooks/useTranslation';
import { IMilestone } from '@/types';
import { format, differenceInDays, isAfter } from 'date-fns';
import { he, enUS } from 'date-fns/locale';
import { cn } from '@/lib/utils';

interface MilestoneDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  milestone: IMilestone;
  allMilestones: IMilestone[];
}

const MILESTONE_TYPES = [
  { key: 'deliverable', label: { hebrew: 'תוצר', english: 'Deliverable' }, icon: '📦', color: 'bg-blue-500' },
  { key: 'review', label: { hebrew: 'סקירה', english: 'Review' }, icon: '👁️', color: 'bg-purple-500' },
  { key: 'approval', label: { hebrew: 'אישור', english: 'Approval' }, icon: '✅', color: 'bg-green-500' },
  { key: 'launch', label: { hebrew: 'השקה', english: 'Launch' }, icon: '🚀', color: 'bg-red-500' },
  { key: 'decision', label: { hebrew: 'החלטה', english: 'Decision' }, icon: '⚖️', color: 'bg-yellow-500' },
  { key: 'checkpoint', label: { hebrew: 'נקודת ביקורת', english: 'Checkpoint' }, icon: '🎯', color: 'bg-orange-500' }
];

const STATUS_CONFIG = [
  { key: 'pending', label: { hebrew: 'ממתין', english: 'Pending' }, color: 'bg-gray-500', icon: Clock },
  { key: 'in-progress', label: { hebrew: 'בביצוע', english: 'In Progress' }, color: 'bg-blue-500', icon: Clock },
  { key: 'completed', label: { hebrew: 'הושלם', english: 'Completed' }, color: 'bg-green-500', icon: CheckCircle },
  { key: 'delayed', label: { hebrew: 'מתעכב', english: 'Delayed' }, color: 'bg-red-500', icon: AlertTriangle },
  { key: 'cancelled', label: { hebrew: 'בוטל', english: 'Cancelled' }, color: 'bg-gray-600', icon: AlertTriangle }
];

const PRIORITY_LEVELS = [
  { key: 'low', label: { hebrew: 'נמוכה', english: 'Low' }, color: 'bg-green-500' },
  { key: 'medium', label: { hebrew: 'בינונית', english: 'Medium' }, color: 'bg-yellow-500' },
  { key: 'high', label: { hebrew: 'גבוהה', english: 'High' }, color: 'bg-orange-500' },
  { key: 'critical', label: { hebrew: 'קריטית', english: 'Critical' }, color: 'bg-red-500' }
];

export default function MilestoneDetailsModal({ 
  isOpen, 
  onClose, 
  milestone, 
  allMilestones 
}: MilestoneDetailsModalProps) {
  const { t, isRTL } = useTranslation();

  const typeConfig = MILESTONE_TYPES.find(t => t.key === milestone.type) || MILESTONE_TYPES[0];
  const statusConfig = STATUS_CONFIG.find(s => s.key === milestone.status) || STATUS_CONFIG[0];
  const priorityConfig = PRIORITY_LEVELS.find(p => p.key === milestone.priority) || PRIORITY_LEVELS[0];

  // Calculate milestone status
  const now = new Date();
  const isOverdue = isAfter(now, milestone.targetDate) && milestone.status !== 'completed';
  const daysUntilTarget = differenceInDays(milestone.targetDate, now);
  const daysFromActual = milestone.actualDate ? differenceInDays(milestone.actualDate, milestone.targetDate) : null;

  // Get dependent milestones
  const dependentMilestones = milestone.dependencies?.map(depId => 
    allMilestones.find(m => m.id === depId)
  ).filter(Boolean) || [];

  // Get milestones that depend on this one
  const dependentOnThis = allMilestones.filter(m => 
    m.dependencies?.includes(milestone.id)
  );

  const StatusIcon = statusConfig.icon;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-surface-100 border-surface-200 max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl text-slate-200 flex items-center gap-2">
            <Flag className="w-5 h-5" />
            {isRTL ? milestone.title.hebrew : milestone.title.english}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Overview */}
          <Card className="bg-surface-200/30 border-surface-300/50">
            <CardContent className="pt-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{typeConfig.icon}</span>
                    <Badge className={`${typeConfig.color} text-white`}>
                      {isRTL ? typeConfig.label.hebrew : typeConfig.label.english}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusIcon className="w-4 h-4" />
                    <Badge className={`${statusConfig.color} text-white`}>
                      {isRTL ? statusConfig.label.hebrew : statusConfig.label.english}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <Target className="w-4 h-4 text-slate-400" />
                    <Badge className={`${priorityConfig.color} text-white`}>
                      {isRTL ? priorityConfig.label.hebrew : priorityConfig.label.english}
                    </Badge>
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <span className="text-sm text-slate-400">{isRTL ? 'תאריך יעד:' : 'Target Date:'}</span>
                    <p className="text-slate-200 font-medium">
                      {format(milestone.targetDate, 'PPP', { locale: isRTL ? he : enUS })}
                    </p>
                    {isOverdue && (
                      <p className="text-red-400 text-sm">
                        {isRTL ? `מתעכב ב-${Math.abs(daysUntilTarget)} ימים` : `${Math.abs(daysUntilTarget)} days overdue`}
                      </p>
                    )}
                  </div>
                  
                  {milestone.actualDate && (
                    <div>
                      <span className="text-sm text-slate-400">{isRTL ? 'הושלם בתאריך:' : 'Completed on:'}</span>
                      <p className="text-green-400 font-medium">
                        {format(milestone.actualDate, 'PPP', { locale: isRTL ? he : enUS })}
                      </p>
                      {daysFromActual !== null && (
                        <p className={cn(
                          "text-sm",
                          daysFromActual > 0 ? "text-red-400" : daysFromActual < 0 ? "text-green-400" : "text-slate-400"
                        )}>
                          {daysFromActual > 0 
                            ? (isRTL ? `${daysFromActual} ימים איחור` : `${daysFromActual} days late`)
                            : daysFromActual < 0 
                            ? (isRTL ? `${Math.abs(daysFromActual)} ימים מוקדם` : `${Math.abs(daysFromActual)} days early`)
                            : (isRTL ? 'בזמן' : 'On time')
                          }
                        </p>
                      )}
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-slate-400">{isRTL ? 'התקדמות' : 'Progress'}</span>
                      <span className="text-slate-200 font-medium">{milestone.percentComplete}%</span>
                    </div>
                    <Progress value={milestone.percentComplete} className="h-3" />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Description */}
          {milestone.description && (
            <Card className="bg-surface-200/30 border-surface-300/50">
              <CardHeader>
                <CardTitle className="text-lg text-slate-200">
                  {isRTL ? 'תיאור' : 'Description'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-300">
                  {isRTL ? milestone.description.hebrew : milestone.description.english}
                </p>
              </CardContent>
            </Card>
          )}

          {/* Completion Criteria */}
          {milestone.completionCriteria && (
            <Card className="bg-surface-200/30 border-surface-300/50">
              <CardHeader>
                <CardTitle className="text-lg text-slate-200 flex items-center gap-2">
                  <CheckCircle className="w-5 h-5" />
                  {isRTL ? 'קריטריוני השלמה' : 'Completion Criteria'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-300">
                  {isRTL ? milestone.completionCriteria.hebrew : milestone.completionCriteria.english}
                </p>
              </CardContent>
            </Card>
          )}

          {/* Deliverables and Team */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Deliverables */}
            {milestone.deliverables && milestone.deliverables.length > 0 && (
              <Card className="bg-surface-200/30 border-surface-300/50">
                <CardHeader>
                  <CardTitle className="text-lg text-slate-200">
                    {isRTL ? 'תוצרים' : 'Deliverables'}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {milestone.deliverables.map((deliverable, index) => (
                      <li key={index} className="flex items-center gap-2 text-slate-300">
                        <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                        {deliverable}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            {/* Responsible Team */}
            {milestone.responsibleTeam && milestone.responsibleTeam.length > 0 && (
              <Card className="bg-surface-200/30 border-surface-300/50">
                <CardHeader>
                  <CardTitle className="text-lg text-slate-200 flex items-center gap-2">
                    <User className="w-5 h-5" />
                    {isRTL ? 'צוות אחראי' : 'Responsible Team'}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {milestone.responsibleTeam.map((member, index) => (
                      <Badge key={index} variant="outline" className="text-slate-300">
                        {member}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Dependencies */}
          {(dependentMilestones.length > 0 || dependentOnThis.length > 0) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* This milestone depends on */}
              {dependentMilestones.length > 0 && (
                <Card className="bg-surface-200/30 border-surface-300/50">
                  <CardHeader>
                    <CardTitle className="text-lg text-slate-200">
                      {isRTL ? 'תלוי באבני דרך' : 'Depends on Milestones'}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {dependentMilestones.map(dep => {
                        if (!dep) return null;
                        const depStatus = STATUS_CONFIG.find(s => s.key === dep.status);
                        return (
                          <div key={dep.id} className="flex items-center justify-between p-2 bg-surface-300/20 rounded">
                            <div>
                              <p className="text-slate-300 font-medium">
                                {isRTL ? dep.title.hebrew : dep.title.english}
                              </p>
                              <p className="text-xs text-slate-500">
                                {format(dep.targetDate, 'PP', { locale: isRTL ? he : enUS })}
                              </p>
                            </div>
                            <Badge className={`${depStatus?.color} text-white text-xs`}>
                              {isRTL ? depStatus?.label.hebrew : depStatus?.label.english}
                            </Badge>
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Milestones that depend on this one */}
              {dependentOnThis.length > 0 && (
                <Card className="bg-surface-200/30 border-surface-300/50">
                  <CardHeader>
                    <CardTitle className="text-lg text-slate-200">
                      {isRTL ? 'אבני דרך תלויות' : 'Dependent Milestones'}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {dependentOnThis.map(dep => {
                        const depStatus = STATUS_CONFIG.find(s => s.key === dep.status);
                        return (
                          <div key={dep.id} className="flex items-center justify-between p-2 bg-surface-300/20 rounded">
                            <div>
                              <p className="text-slate-300 font-medium">
                                {isRTL ? dep.title.hebrew : dep.title.english}
                              </p>
                              <p className="text-xs text-slate-500">
                                {format(dep.targetDate, 'PP', { locale: isRTL ? he : enUS })}
                              </p>
                            </div>
                            <Badge className={`${depStatus?.color} text-white text-xs`}>
                              {isRTL ? depStatus?.label.hebrew : depStatus?.label.english}
                            </Badge>
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {/* Timeline */}
          <Card className="bg-surface-200/30 border-surface-300/50">
            <CardHeader>
              <CardTitle className="text-lg text-slate-200 flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                {isRTL ? 'ציר זמן' : 'Timeline'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div>
                  <span className="text-sm text-slate-400">{isRTL ? 'נוצר בתאריך:' : 'Created on:'}</span>
                  <p className="text-slate-300">
                    {format(milestone.createdAt, 'PPpp', { locale: isRTL ? he : enUS })}
                  </p>
                </div>
                <div>
                  <span className="text-sm text-slate-400">{isRTL ? 'עודכן לאחרונה:' : 'Last updated:'}</span>
                  <p className="text-slate-300">
                    {format(milestone.updatedAt, 'PPpp', { locale: isRTL ? he : enUS })}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
}