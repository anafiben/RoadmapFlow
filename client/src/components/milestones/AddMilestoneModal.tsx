import { useState } from 'react';
import { Flag, Plus } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { useTranslation } from '@/hooks/useTranslation';
import { IMilestone, BilingualText, Priority } from '@/types';

interface AddMilestoneModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (milestone: Omit<IMilestone, 'id' | 'createdAt' | 'updatedAt'>) => void;
  projectId: string;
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

export default function AddMilestoneModal({ 
  isOpen, 
  onClose, 
  onSubmit, 
  projectId, 
  existingMilestones 
}: AddMilestoneModalProps) {
  const { t, isRTL } = useTranslation();
  
  const [formData, setFormData] = useState({
    title: { hebrew: '', english: '' } as BilingualText,
    description: { hebrew: '', english: '' } as BilingualText,
    targetDate: '',
    type: '' as IMilestone['type'],
    priority: 'medium' as Priority,
    completionCriteria: { hebrew: '', english: '' } as BilingualText,
    deliverables: [] as string[],
    responsibleTeam: [] as string[],
    dependencies: [] as string[],
    newDeliverable: '',
    newTeamMember: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title.hebrew || !formData.title.english || 
        !formData.targetDate || !formData.type) {
      return;
    }

    const milestoneData: Omit<IMilestone, 'id' | 'createdAt' | 'updatedAt'> = {
      projectId,
      title: formData.title,
      description: formData.description.hebrew || formData.description.english ? formData.description : undefined,
      targetDate: new Date(formData.targetDate),
      status: 'pending',
      priority: formData.priority,
      type: formData.type,
      dependencies: formData.dependencies.length > 0 ? formData.dependencies : undefined,
      completionCriteria: formData.completionCriteria.hebrew || formData.completionCriteria.english ? formData.completionCriteria : undefined,
      deliverables: formData.deliverables.length > 0 ? formData.deliverables : undefined,
      responsibleTeam: formData.responsibleTeam.length > 0 ? formData.responsibleTeam : undefined,
      percentComplete: 0
    };

    onSubmit(milestoneData);
    
    // Reset form
    setFormData({
      title: { hebrew: '', english: '' },
      description: { hebrew: '', english: '' },
      targetDate: '',
      type: '' as IMilestone['type'],
      priority: 'medium',
      completionCriteria: { hebrew: '', english: '' },
      deliverables: [],
      responsibleTeam: [],
      dependencies: [],
      newDeliverable: '',
      newTeamMember: ''
    });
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

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-surface-100 border-surface-200 max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl text-slate-200 flex items-center gap-2">
            <Flag className="w-5 h-5" />
            {isRTL ? 'הוסף אבן דרך חדשה' : 'Add New Milestone'}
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

          {/* Target Date, Type, Priority */}
          <div className="grid grid-cols-3 gap-4">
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
              <Label className="text-slate-300">{isRTL ? 'סוג' : 'Type'}</Label>
              <Select value={formData.type} onValueChange={(value) => setFormData(prev => ({ ...prev, type: value as IMilestone['type'] }))}>
                <SelectTrigger className="bg-surface-200 border-surface-300 text-slate-200">
                  <SelectValue placeholder={isRTL ? 'בחר סוג' : 'Select type'} />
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
                placeholder={isRTL ? 'מה צריך להיות מושלם כדי להשיג את אבן הדרך' : 'What needs to be completed to achieve this milestone'}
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
                placeholder={isRTL ? 'What needs to be completed to achieve this milestone' : 'What needs to be completed to achieve this milestone'}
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
          {existingMilestones.length > 0 && (
            <div className="space-y-2">
              <Label className="text-slate-300">{isRTL ? 'תלות באבני דרך אחרות' : 'Dependencies on Other Milestones'}</Label>
              <div className="space-y-2 max-h-32 overflow-y-auto">
                {existingMilestones.map(milestone => (
                  <div key={milestone.id} className="flex items-center space-x-2">
                    <Checkbox
                      id={milestone.id}
                      checked={formData.dependencies.includes(milestone.id)}
                      onCheckedChange={() => toggleDependency(milestone.id)}
                    />
                    <Label htmlFor={milestone.id} className="text-slate-300 text-sm">
                      {isRTL ? milestone.title.hebrew : milestone.title.english}
                    </Label>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t border-surface-200/50">
            <Button type="button" variant="outline" onClick={onClose}>
              {isRTL ? 'ביטול' : 'Cancel'}
            </Button>
            <Button type="submit" className="gap-2">
              <Plus className="w-4 h-4" />
              {isRTL ? 'הוסף אבן דרך' : 'Add Milestone'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}