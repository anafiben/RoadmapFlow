import { useState, useEffect } from 'react';
import { Flag, Save, Trash2, Plus } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Slider } from '@/components/ui/slider';
import { useTranslation } from '@/hooks/useTranslation';
import { IMilestone, BilingualText, Priority } from '@/types';

interface EditMilestoneModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (milestone: Partial<IMilestone>) => void;
  onDelete: () => void;
  milestone: IMilestone;
  existingMilestones: IMilestone[];
}

const MILESTONE_TYPES = [
  { key: 'deliverable', label: { hebrew: 'תוצר', english: 'Deliverable' } },
  { key: 'review', label: { hebrew: 'סקירה', english: 'Review' } },
  { key: 'approval', label: { hebrew: 'אישור', english: 'Approval' } },
  { key: 'launch', label: { hebrew: 'השקה', english: 'Launch' } },
  { key: 'decision', label: { hebrew: 'החלטה', english: 'Decision' } },
  { key: 'checkpoint', label: { hebrew: 'נקודת ביקורת', english: 'Checkpoint' } }
];

const PRIORITY_LEVELS = [
  { key: 'low', label: { hebrew: 'נמוכה', english: 'Low' } },
  { key: 'medium', label: { hebrew: 'בינונית', english: 'Medium' } },
  { key: 'high', label: { hebrew: 'גבוהה', english: 'High' } },
  { key: 'critical', label: { hebrew: 'קריטית', english: 'Critical' } }
];

const STATUS_OPTIONS = [
  { key: 'pending', label: { hebrew: 'ממתין', english: 'Pending' } },
  { key: 'in-progress', label: { hebrew: 'בביצוע', english: 'In Progress' } },
  { key: 'completed', label: { hebrew: 'הושלם', english: 'Completed' } },
  { key: 'delayed', label: { hebrew: 'מתעכב', english: 'Delayed' } },
  { key: 'cancelled', label: { hebrew: 'בוטל', english: 'Cancelled' } }
];

export default function EditMilestoneModal({ 
  isOpen, 
  onClose, 
  onSubmit, 
  onDelete, 
  milestone,
  existingMilestones 
}: EditMilestoneModalProps) {
  const { t, isRTL } = useTranslation();
  
  const [formData, setFormData] = useState({
    title: { hebrew: '', english: '' } as BilingualText,
    description: { hebrew: '', english: '' } as BilingualText,
    targetDate: '',
    actualDate: '',
    status: 'pending' as IMilestone['status'],
    type: '' as IMilestone['type'],
    priority: 'medium' as Priority,
    completionCriteria: { hebrew: '', english: '' } as BilingualText,
    deliverables: [] as string[],
    responsibleTeam: [] as string[],
    dependencies: [] as string[],
    percentComplete: 0,
    newDeliverable: '',
    newTeamMember: ''
  });

  useEffect(() => {
    if (milestone) {
      setFormData({
        title: milestone.title,
        description: milestone.description || { hebrew: '', english: '' },
        targetDate: milestone.targetDate.toISOString().split('T')[0],
        actualDate: milestone.actualDate ? milestone.actualDate.toISOString().split('T')[0] : '',
        status: milestone.status,
        type: milestone.type,
        priority: milestone.priority,
        completionCriteria: milestone.completionCriteria || { hebrew: '', english: '' },
        deliverables: milestone.deliverables || [],
        responsibleTeam: milestone.responsibleTeam || [],
        dependencies: milestone.dependencies || [],
        percentComplete: milestone.percentComplete,
        newDeliverable: '',
        newTeamMember: ''
      });
    }
  }, [milestone]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title.hebrew || !formData.title.english || 
        !formData.targetDate || !formData.type) {
      return;
    }

    const updateData: Partial<IMilestone> = {
      title: formData.title,
      description: formData.description.hebrew || formData.description.english ? formData.description : undefined,
      targetDate: new Date(formData.targetDate),
      actualDate: formData.actualDate ? new Date(formData.actualDate) : undefined,
      status: formData.status,
      priority: formData.priority,
      type: formData.type,
      dependencies: formData.dependencies.length > 0 ? formData.dependencies : undefined,
      completionCriteria: formData.completionCriteria.hebrew || formData.completionCriteria.english ? formData.completionCriteria : undefined,
      deliverables: formData.deliverables.length > 0 ? formData.deliverables : undefined,
      responsibleTeam: formData.responsibleTeam.length > 0 ? formData.responsibleTeam : undefined,
      percentComplete: formData.percentComplete,
      updatedAt: new Date()
    };

    // If status changed to completed, set actual date if not provided
    if (formData.status === 'completed' && !formData.actualDate) {
      updateData.actualDate = new Date();
      updateData.percentComplete = 100;
    }

    onSubmit(updateData);
  };

  const addDeliverable = () => {
    if (formData.newDeliverable.trim()) {
      setFormData(prev => ({
        ...prev,
        deliverables: [...prev.deliverables, prev.newDeliverable.trim()],
        newDeliverable: ''
      }));
    }
  };

  const removeDeliverable = (index: number) => {
    setFormData(prev => ({
      ...prev,
      deliverables: prev.deliverables.filter((_, i) => i !== index)
    }));
  };

  const addTeamMember = () => {
    if (formData.newTeamMember.trim()) {
      setFormData(prev => ({
        ...prev,
        responsibleTeam: [...prev.responsibleTeam, prev.newTeamMember.trim()],
        newTeamMember: ''
      }));
    }
  };

  const removeTeamMember = (index: number) => {
    setFormData(prev => ({
      ...prev,
      responsibleTeam: prev.responsibleTeam.filter((_, i) => i !== index)
    }));
  };

  const toggleDependency = (milestoneId: string) => {
    setFormData(prev => ({
      ...prev,
      dependencies: prev.dependencies.includes(milestoneId)
        ? prev.dependencies.filter(id => id !== milestoneId)
        : [...prev.dependencies, milestoneId]
    }));
  };

  // Filter out current milestone from dependencies
  const availableMilestones = existingMilestones.filter(m => m.id !== milestone.id);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-surface-100 border-surface-200 max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl text-slate-200 flex items-center gap-2">
            <Flag className="w-5 h-5" />
            {isRTL ? 'עריכת אבן דרך' : 'Edit Milestone'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Title */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-slate-300">{isRTL ? 'כותרת (עברית)' : 'Title (Hebrew)'}</Label>
              <Input
                value={formData.title.hebrew}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  title: { ...prev.title, hebrew: e.target.value }
                }))}
                className="bg-surface-200 border-surface-300 text-slate-200"
                required
              />
            </div>
            <div className="space-y-2">
              <Label className="text-slate-300">{isRTL ? 'כותרת (אנגלית)' : 'Title (English)'}</Label>
              <Input
                value={formData.title.english}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  title: { ...prev.title, english: e.target.value }
                }))}
                className="bg-surface-200 border-surface-300 text-slate-200"
                required
              />
            </div>
          </div>

          {/* Status and Progress */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-slate-300">{isRTL ? 'סטטוס' : 'Status'}</Label>
              <Select value={formData.status} onValueChange={(value) => setFormData(prev => ({ ...prev, status: value as IMilestone['status'] }))}>
                <SelectTrigger className="bg-surface-200 border-surface-300 text-slate-200">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-surface-200 border-surface-300">
                  {STATUS_OPTIONS.map(status => (
                    <SelectItem key={status.key} value={status.key} className="text-slate-200">
                      {isRTL ? status.label.hebrew : status.label.english}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-slate-300">
                {isRTL ? `התקדמות: ${formData.percentComplete}%` : `Progress: ${formData.percentComplete}%`}
              </Label>
              <Slider
                value={[formData.percentComplete]}
                onValueChange={(value) => setFormData(prev => ({ ...prev, percentComplete: value[0] }))}
                max={100}
                step={5}
                className="w-full"
              />
            </div>
          </div>

          {/* Target Date and Actual Date */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-slate-300">{isRTL ? 'תאריך יעד' : 'Target Date'}</Label>
              <Input
                type="date"
                value={formData.targetDate}
                onChange={(e) => setFormData(prev => ({ ...prev, targetDate: e.target.value }))}
                className="bg-surface-200 border-surface-300 text-slate-200"
                required
              />
            </div>

            <div className="space-y-2">
              <Label className="text-slate-300">{isRTL ? 'תאריך השלמה בפועל' : 'Actual Completion Date'}</Label>
              <Input
                type="date"
                value={formData.actualDate}
                onChange={(e) => setFormData(prev => ({ ...prev, actualDate: e.target.value }))}
                className="bg-surface-200 border-surface-300 text-slate-200"
              />
            </div>
          </div>

          {/* Type and Priority */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-slate-300">{isRTL ? 'סוג' : 'Type'}</Label>
              <Select value={formData.type} onValueChange={(value) => setFormData(prev => ({ ...prev, type: value as IMilestone['type'] }))}>
                <SelectTrigger className="bg-surface-200 border-surface-300 text-slate-200">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-surface-200 border-surface-300">
                  {MILESTONE_TYPES.map(type => (
                    <SelectItem key={type.key} value={type.key} className="text-slate-200">
                      {isRTL ? type.label.hebrew : type.label.english}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-slate-300">{isRTL ? 'עדיפות' : 'Priority'}</Label>
              <Select value={formData.priority} onValueChange={(value) => setFormData(prev => ({ ...prev, priority: value as Priority }))}>
                <SelectTrigger className="bg-surface-200 border-surface-300 text-slate-200">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-surface-200 border-surface-300">
                  {PRIORITY_LEVELS.map(priority => (
                    <SelectItem key={priority.key} value={priority.key} className="text-slate-200">
                      {isRTL ? priority.label.hebrew : priority.label.english}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Description */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-slate-300">{isRTL ? 'תיאור (עברית)' : 'Description (Hebrew)'}</Label>
              <Textarea
                value={formData.description.hebrew}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  description: { ...prev.description, hebrew: e.target.value }
                }))}
                className="bg-surface-200 border-surface-300 text-slate-200 min-h-20"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-slate-300">{isRTL ? 'תיאור (אנגלית)' : 'Description (English)'}</Label>
              <Textarea
                value={formData.description.english}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  description: { ...prev.description, english: e.target.value }
                }))}
                className="bg-surface-200 border-surface-300 text-slate-200 min-h-20"
              />
            </div>
          </div>

          {/* Completion Criteria */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-slate-300">{isRTL ? 'קריטריוני השלמה (עברית)' : 'Completion Criteria (Hebrew)'}</Label>
              <Textarea
                value={formData.completionCriteria.hebrew}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  completionCriteria: { ...prev.completionCriteria, hebrew: e.target.value }
                }))}
                className="bg-surface-200 border-surface-300 text-slate-200 min-h-20"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-slate-300">{isRTL ? 'קריטריוני השלמה (אנגלית)' : 'Completion Criteria (English)'}</Label>
              <Textarea
                value={formData.completionCriteria.english}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  completionCriteria: { ...prev.completionCriteria, english: e.target.value }
                }))}
                className="bg-surface-200 border-surface-300 text-slate-200 min-h-20"
              />
            </div>
          </div>

          {/* Deliverables */}
          <div className="space-y-2">
            <Label className="text-slate-300">{isRTL ? 'תוצרים' : 'Deliverables'}</Label>
            <div className="flex gap-2">
              <Input
                value={formData.newDeliverable}
                onChange={(e) => setFormData(prev => ({ ...prev, newDeliverable: e.target.value }))}
                className="bg-surface-200 border-surface-300 text-slate-200"
                placeholder={isRTL ? 'הוסף תוצר חדש' : 'Add new deliverable'}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addDeliverable())}
              />
              <Button type="button" onClick={addDeliverable} variant="outline">
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            {formData.deliverables.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {formData.deliverables.map((deliverable, index) => (
                  <div key={index} className="flex items-center gap-1 bg-surface-300/30 rounded px-2 py-1 text-sm">
                    <span className="text-slate-300">{deliverable}</span>
                    <button
                      type="button"
                      onClick={() => removeDeliverable(index)}
                      className="text-slate-500 hover:text-red-400 ml-1"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Responsible Team */}
          <div className="space-y-2">
            <Label className="text-slate-300">{isRTL ? 'צוות אחראי' : 'Responsible Team'}</Label>
            <div className="flex gap-2">
              <Input
                value={formData.newTeamMember}
                onChange={(e) => setFormData(prev => ({ ...prev, newTeamMember: e.target.value }))}
                className="bg-surface-200 border-surface-300 text-slate-200"
                placeholder={isRTL ? 'הוסף חבר צוות' : 'Add team member'}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTeamMember())}
              />
              <Button type="button" onClick={addTeamMember} variant="outline">
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            {formData.responsibleTeam.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {formData.responsibleTeam.map((member, index) => (
                  <div key={index} className="flex items-center gap-1 bg-surface-300/30 rounded px-2 py-1 text-sm">
                    <span className="text-slate-300">{member}</span>
                    <button
                      type="button"
                      onClick={() => removeTeamMember(index)}
                      className="text-slate-500 hover:text-red-400 ml-1"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Dependencies */}
          {availableMilestones.length > 0 && (
            <div className="space-y-2">
              <Label className="text-slate-300">{isRTL ? 'תלות באבני דרך אחרות' : 'Dependencies on Other Milestones'}</Label>
              <div className="space-y-2 max-h-32 overflow-y-auto">
                {availableMilestones.map(m => (
                  <div key={m.id} className="flex items-center space-x-2">
                    <Checkbox
                      id={m.id}
                      checked={formData.dependencies.includes(m.id)}
                      onCheckedChange={() => toggleDependency(m.id)}
                    />
                    <Label htmlFor={m.id} className="text-slate-300 text-sm">
                      {isRTL ? m.title.hebrew : m.title.english}
                    </Label>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-between pt-4 border-t border-surface-200/50">
            <Button
              type="button"
              variant="destructive"
              onClick={onDelete}
              className="gap-2"
            >
              <Trash2 className="w-4 h-4" />
              {isRTL ? 'מחק אבן דרך' : 'Delete Milestone'}
            </Button>
            
            <div className="flex gap-3">
              <Button type="button" variant="outline" onClick={onClose}>
                {isRTL ? 'ביטול' : 'Cancel'}
              </Button>
              <Button type="submit" className="gap-2">
                <Save className="w-4 h-4" />
                {isRTL ? 'שמור שינויים' : 'Save Changes'}
              </Button>
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}