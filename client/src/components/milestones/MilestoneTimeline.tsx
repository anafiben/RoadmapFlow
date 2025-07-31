import { useState, useMemo } from 'react';
import { Flag, Plus, Calendar, CheckCircle, Clock, AlertTriangle, Edit, Eye } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useTranslation } from '@/hooks/useTranslation';
import { IMilestone } from '@/types';
import { cn } from '@/lib/utils';
import { format, differenceInDays, isAfter, isBefore } from 'date-fns';
import { he, enUS } from 'date-fns/locale';
import AddMilestoneModal from './AddMilestoneModal';
import EditMilestoneModal from './EditMilestoneModal';
import MilestoneDetailsModal from './MilestoneDetailsModal';

interface MilestoneTimelineProps {
  projectId: string;
  milestones: IMilestone[];
  onAddMilestone: (milestone: Omit<IMilestone, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onUpdateMilestone: (id: string, milestone: Partial<IMilestone>) => void;
  onDeleteMilestone: (id: string) => void;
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
  { key: 'pending', label: { hebrew: 'ממתין', english: 'Pending' }, color: 'bg-gray-500' },
  { key: 'in-progress', label: { hebrew: 'בביצוע', english: 'In Progress' }, color: 'bg-blue-500' },
  { key: 'completed', label: { hebrew: 'הושלם', english: 'Completed' }, color: 'bg-green-500' },
  { key: 'delayed', label: { hebrew: 'מתעכב', english: 'Delayed' }, color: 'bg-red-500' },
  { key: 'cancelled', label: { hebrew: 'בוטל', english: 'Cancelled' }, color: 'bg-gray-600' }
];

export default function MilestoneTimeline({ 
  projectId, 
  milestones, 
  onAddMilestone, 
  onUpdateMilestone, 
  onDeleteMilestone 
}: MilestoneTimelineProps) {
  const { t, isRTL } = useTranslation();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedMilestone, setSelectedMilestone] = useState<IMilestone | null>(null);
  const [viewingMilestone, setViewingMilestone] = useState<IMilestone | null>(null);

  // Sort milestones by target date
  const sortedMilestones = useMemo(() => {
    return [...milestones].sort((a, b) => new Date(a.targetDate).getTime() - new Date(b.targetDate).getTime());
  }, [milestones]);

  // Milestone statistics
  const stats = useMemo(() => {
    const total = milestones.length;
    const completed = milestones.filter(m => m.status === 'completed').length;
    const inProgress = milestones.filter(m => m.status === 'in-progress').length;
    const delayed = milestones.filter(m => m.status === 'delayed' || 
      (m.status !== 'completed' && isAfter(new Date(), m.targetDate))).length;
    const upcoming = milestones.filter(m => 
      m.status === 'pending' && differenceInDays(m.targetDate, new Date()) <= 7 && 
      differenceInDays(m.targetDate, new Date()) >= 0).length;

    return { total, completed, inProgress, delayed, upcoming };
  }, [milestones]);

  const getMilestoneTypeConfig = (type: IMilestone['type']) => {
    return MILESTONE_TYPES.find(t => t.key === type) || MILESTONE_TYPES[0];
  };

  const getStatusConfig = (status: IMilestone['status']) => {
    return STATUS_CONFIG.find(s => s.key === status) || STATUS_CONFIG[0];
  };

  const getMilestoneStatus = (milestone: IMilestone) => {
    if (milestone.status === 'completed') return 'completed';
    if (milestone.status === 'cancelled') return 'cancelled';
    if (milestone.status === 'delayed') return 'delayed';
    
    const now = new Date();
    const isOverdue = isAfter(now, milestone.targetDate);
    
    if (isOverdue && milestone.status !== 'completed') return 'overdue';
    if (milestone.status === 'in-progress') return 'in-progress';
    
    const daysUntil = differenceInDays(milestone.targetDate, now);
    if (daysUntil <= 7 && daysUntil >= 0) return 'upcoming';
    
    return 'pending';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'border-green-500 bg-green-500/10';
      case 'in-progress': return 'border-blue-500 bg-blue-500/10';
      case 'delayed':
      case 'overdue': return 'border-red-500 bg-red-500/10';
      case 'upcoming': return 'border-yellow-500 bg-yellow-500/10';
      case 'cancelled': return 'border-gray-500 bg-gray-500/10';
      default: return 'border-slate-500 bg-slate-500/10';
    }
  };

  const handleAddMilestone = (milestoneData: Omit<IMilestone, 'id' | 'createdAt' | 'updatedAt'>) => {
    onAddMilestone(milestoneData);
    setIsAddModalOpen(false);
  };

  const handleUpdateMilestone = (id: string, milestoneData: Partial<IMilestone>) => {
    onUpdateMilestone(id, milestoneData);
    setSelectedMilestone(null);
  };

  return (
    <div className="space-y-6">
      {/* Header with Statistics */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-100 mb-2">
            {isRTL ? 'לוח זמנים - אבני דרך' : 'Milestone Timeline'}
          </h2>
          <div className="flex items-center gap-4 text-sm text-slate-400">
            <span>{stats.total} {isRTL ? 'אבני דרך' : 'milestones'}</span>
            <span className="text-green-400">{stats.completed} {isRTL ? 'הושלמו' : 'completed'}</span>
            <span className="text-blue-400">{stats.inProgress} {isRTL ? 'בביצוע' : 'in progress'}</span>
            <span className="text-yellow-400">{stats.upcoming} {isRTL ? 'קרובים' : 'upcoming'}</span>
            <span className="text-red-400">{stats.delayed} {isRTL ? 'מתעכבים' : 'delayed'}</span>
          </div>
        </div>
        
        <Button onClick={() => setIsAddModalOpen(true)} className="gap-2">
          <Plus className="w-4 h-4" />
          {isRTL ? 'הוסף אבן דרך' : 'Add Milestone'}
        </Button>
      </div>

      {/* Timeline */}
      <Card className="bg-surface-100/30 backdrop-blur border-surface-200/50">
        <CardHeader>
          <CardTitle className="text-lg text-slate-200 flex items-center gap-2">
            <Flag className="w-5 h-5" />
            {isRTL ? 'ציר זמן' : 'Timeline'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {sortedMilestones.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <Flag className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p className="mb-3">{isRTL ? 'לא הוגדרו אבני דרך עדיין' : 'No milestones defined yet'}</p>
              <Button 
                variant="outline" 
                onClick={() => setIsAddModalOpen(true)}
                className="gap-2"
              >
                <Plus className="w-4 h-4" />
                {isRTL ? 'הוסף אבן דרך ראשונה' : 'Add First Milestone'}
              </Button>
            </div>
          ) : (
            <div className="relative">
              {/* Timeline line */}
              <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gradient-to-b from-blue-500 via-purple-500 to-green-500 opacity-30"></div>
              
              <div className="space-y-6">
                {sortedMilestones.map((milestone, index) => {
                  const typeConfig = getMilestoneTypeConfig(milestone.type);
                  const statusConfig = getStatusConfig(milestone.status);
                  const actualStatus = getMilestoneStatus(milestone);
                  const isOverdue = actualStatus === 'overdue';
                  const isUpcoming = actualStatus === 'upcoming';
                  const isCompleted = milestone.status === 'completed';
                  
                  return (
                    <div key={milestone.id} className="relative flex items-start gap-6">
                      {/* Timeline marker */}
                      <div className={cn(
                        'relative z-10 w-16 h-16 rounded-full border-4 flex items-center justify-center text-white font-bold text-lg transition-all duration-300',
                        isCompleted ? 'border-green-500 bg-green-500' :
                        isOverdue ? 'border-red-500 bg-red-500' :
                        isUpcoming ? 'border-yellow-500 bg-yellow-500' :
                        milestone.status === 'in-progress' ? 'border-blue-500 bg-blue-500' :
                        'border-slate-500 bg-slate-600'
                      )}>
                        {isCompleted ? (
                          <CheckCircle className="w-6 h-6" />
                        ) : isOverdue ? (
                          <AlertTriangle className="w-6 h-6" />
                        ) : (
                          <span className="text-lg">{typeConfig.icon}</span>
                        )}
                      </div>

                      {/* Milestone content */}
                      <div className={cn(
                        'flex-1 p-4 rounded-lg border-2 transition-all duration-300',
                        getStatusColor(actualStatus)
                      )}>
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h3 className="text-lg font-semibold text-slate-200">
                                {isRTL ? milestone.title.hebrew : milestone.title.english}
                              </h3>
                              <Badge className={`${typeConfig.color} text-white text-xs`}>
                                {isRTL ? typeConfig.label.hebrew : typeConfig.label.english}
                              </Badge>
                              <Badge className={`${statusConfig.color} text-white text-xs`}>
                                {isRTL ? statusConfig.label.hebrew : statusConfig.label.english}
                              </Badge>
                            </div>
                            
                            {milestone.description && (
                              <p className="text-slate-400 text-sm mb-3">
                                {isRTL ? milestone.description.hebrew : milestone.description.english}
                              </p>
                            )}

                            <div className="flex items-center gap-6 text-sm text-slate-500">
                              <div className="flex items-center gap-1">
                                <Calendar className="w-4 h-4" />
                                <span>
                                  {format(milestone.targetDate, 'PPP', { locale: isRTL ? he : enUS })}
                                </span>
                              </div>
                              
                              {milestone.actualDate && (
                                <div className="flex items-center gap-1">
                                  <CheckCircle className="w-4 h-4 text-green-400" />
                                  <span className="text-green-400">
                                    {format(milestone.actualDate, 'PPP', { locale: isRTL ? he : enUS })}
                                  </span>
                                </div>
                              )}

                              {milestone.responsibleTeam && milestone.responsibleTeam.length > 0 && (
                                <div className="flex items-center gap-1">
                                  <span>{isRTL ? 'צוות:' : 'Team:'}</span>
                                  <span>{milestone.responsibleTeam.slice(0, 2).join(', ')}</span>
                                  {milestone.responsibleTeam.length > 2 && (
                                    <span>+{milestone.responsibleTeam.length - 2}</span>
                                  )}
                                </div>
                              )}
                            </div>

                            {/* Progress bar */}
                            <div className="mt-3">
                              <div className="flex items-center justify-between text-xs mb-1">
                                <span className="text-slate-400">{isRTL ? 'התקדמות' : 'Progress'}</span>
                                <span className="text-slate-300">{milestone.percentComplete}%</span>
                              </div>
                              <Progress 
                                value={milestone.percentComplete} 
                                className="h-2 bg-surface-300/30"
                              />
                            </div>

                            {/* Dependencies */}
                            {milestone.dependencies && milestone.dependencies.length > 0 && (
                              <div className="mt-3 p-2 bg-surface-300/20 rounded text-xs">
                                <span className="text-slate-400">
                                  {isRTL ? 'תלוי ב:' : 'Depends on:'} 
                                </span>
                                <div className="flex flex-wrap gap-1 mt-1">
                                  {milestone.dependencies.map(depId => {
                                    const dep = milestones.find(m => m.id === depId);
                                    return dep ? (
                                      <Badge key={depId} variant="outline" className="text-xs">
                                        {isRTL ? dep.title.hebrew : dep.title.english}
                                      </Badge>
                                    ) : null;
                                  })}
                                </div>
                              </div>
                            )}
                          </div>

                          <div className="flex items-center gap-2 ml-4">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setViewingMilestone(milestone)}
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setSelectedMilestone(milestone)}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modals */}
      <AddMilestoneModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSubmit={handleAddMilestone}
        projectId={projectId}
        existingMilestones={milestones}
      />

      {selectedMilestone && (
        <EditMilestoneModal
          isOpen={!!selectedMilestone}
          onClose={() => setSelectedMilestone(null)}
          onSubmit={(data) => handleUpdateMilestone(selectedMilestone.id, data)}
          onDelete={() => {
            onDeleteMilestone(selectedMilestone.id);
            setSelectedMilestone(null);
          }}
          milestone={selectedMilestone}
          existingMilestones={milestones}
        />
      )}

      {viewingMilestone && (
        <MilestoneDetailsModal
          isOpen={!!viewingMilestone}
          onClose={() => setViewingMilestone(null)}
          milestone={viewingMilestone}
          allMilestones={milestones}
        />
      )}
    </div>
  );
}