import { useState, useEffect } from 'react';
import { AlertTriangle, Save, Trash2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useTranslation } from '@/hooks/useTranslation';
import { IRisk, BilingualText } from '@/types';

interface EditRiskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (risk: Partial<IRisk>) => void;
  onDelete: () => void;
  risk: IRisk;
}

const RISK_CATEGORIES = [
  { key: 'technical', label: { hebrew: 'טכני', english: 'Technical' } },
  { key: 'financial', label: { hebrew: 'כלכלי', english: 'Financial' } },
  { key: 'schedule', label: { hebrew: 'לוחות זמנים', english: 'Schedule' } },
  { key: 'resource', label: { hebrew: 'משאבים', english: 'Resource' } },
  { key: 'external', label: { hebrew: 'חיצוני', english: 'External' } },
  { key: 'quality', label: { hebrew: 'איכות', english: 'Quality' } }
];

const PROBABILITY_LEVELS = [
  { key: 'low', label: { hebrew: 'נמוכה', english: 'Low' } },
  { key: 'medium', label: { hebrew: 'בינונית', english: 'Medium' } },
  { key: 'high', label: { hebrew: 'גבוהה', english: 'High' } },
  { key: 'very-high', label: { hebrew: 'גבוהה מאוד', english: 'Very High' } }
];

const IMPACT_LEVELS = [
  { key: 'low', label: { hebrew: 'נמוכה', english: 'Low' } },
  { key: 'medium', label: { hebrew: 'בינונית', english: 'Medium' } },
  { key: 'high', label: { hebrew: 'גבוהה', english: 'High' } },
  { key: 'critical', label: { hebrew: 'קריטית', english: 'Critical' } }
];

const STATUS_OPTIONS = [
  { key: 'identified', label: { hebrew: 'זוהה', english: 'Identified' } },
  { key: 'analyzing', label: { hebrew: 'בניתוח', english: 'Analyzing' } },
  { key: 'mitigating', label: { hebrew: 'במיטיגציה', english: 'Mitigating' } },
  { key: 'monitoring', label: { hebrew: 'במעקב', english: 'Monitoring' } },
  { key: 'closed', label: { hebrew: 'סגור', english: 'Closed' } }
];

export default function EditRiskModal({ isOpen, onClose, onSubmit, onDelete, risk }: EditRiskModalProps) {
  const { t, isRTL } = useTranslation();
  
  const [formData, setFormData] = useState({
    title: { hebrew: '', english: '' } as BilingualText,
    description: { hebrew: '', english: '' } as BilingualText,
    category: '' as IRisk['category'],
    probability: '' as IRisk['probability'],
    impact: '' as IRisk['impact'],
    status: '' as IRisk['status'],
    mitigationPlan: { hebrew: '', english: '' } as BilingualText,
    contingencyPlan: { hebrew: '', english: '' } as BilingualText,
    owner: '',
    targetResolutionDate: ''
  });

  useEffect(() => {
    if (risk) {
      setFormData({
        title: risk.title,
        description: risk.description,
        category: risk.category,
        probability: risk.probability,
        impact: risk.impact,
        status: risk.status,
        mitigationPlan: risk.mitigationPlan || { hebrew: '', english: '' },
        contingencyPlan: risk.contingencyPlan || { hebrew: '', english: '' },
        owner: risk.owner || '',
        targetResolutionDate: risk.targetResolutionDate ? risk.targetResolutionDate.toISOString().split('T')[0] : ''
      });
    }
  }, [risk]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title.hebrew || !formData.title.english || 
        !formData.description.hebrew || !formData.description.english ||
        !formData.category || !formData.probability || !formData.impact || !formData.status) {
      return;
    }

    const updateData: Partial<IRisk> = {
      title: formData.title,
      description: formData.description,
      category: formData.category,
      probability: formData.probability,
      impact: formData.impact,
      status: formData.status,
      mitigationPlan: formData.mitigationPlan.hebrew || formData.mitigationPlan.english ? formData.mitigationPlan : undefined,
      contingencyPlan: formData.contingencyPlan.hebrew || formData.contingencyPlan.english ? formData.contingencyPlan : undefined,
      owner: formData.owner || undefined,
      targetResolutionDate: formData.targetResolutionDate ? new Date(formData.targetResolutionDate) : undefined,
      updatedAt: new Date()
    };

    // If status changed to closed, set actual resolution date
    if (formData.status === 'closed' && risk.status !== 'closed') {
      updateData.actualResolutionDate = new Date();
    }

    onSubmit(updateData);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-surface-100 border-surface-200 max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl text-slate-200 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" />
            {isRTL ? 'עריכת סיכון' : 'Edit Risk'}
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
                required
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
                required
              />
            </div>
          </div>

          {/* Status, Category, Probability, Impact */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-slate-300">{isRTL ? 'סטטוס' : 'Status'}</Label>
              <Select value={formData.status} onValueChange={(value) => setFormData(prev => ({ ...prev, status: value as IRisk['status'] }))}>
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
              <Label className="text-slate-300">{isRTL ? 'קטגוריה' : 'Category'}</Label>
              <Select value={formData.category} onValueChange={(value) => setFormData(prev => ({ ...prev, category: value as IRisk['category'] }))}>
                <SelectTrigger className="bg-surface-200 border-surface-300 text-slate-200">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-surface-200 border-surface-300">
                  {RISK_CATEGORIES.map(category => (
                    <SelectItem key={category.key} value={category.key} className="text-slate-200">
                      {isRTL ? category.label.hebrew : category.label.english}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-slate-300">{isRTL ? 'הסתברות' : 'Probability'}</Label>
              <Select value={formData.probability} onValueChange={(value) => setFormData(prev => ({ ...prev, probability: value as IRisk['probability'] }))}>
                <SelectTrigger className="bg-surface-200 border-surface-300 text-slate-200">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-surface-200 border-surface-300">
                  {PROBABILITY_LEVELS.map(level => (
                    <SelectItem key={level.key} value={level.key} className="text-slate-200">
                      {isRTL ? level.label.hebrew : level.label.english}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-slate-300">{isRTL ? 'השפעה' : 'Impact'}</Label>
              <Select value={formData.impact} onValueChange={(value) => setFormData(prev => ({ ...prev, impact: value as IRisk['impact'] }))}>
                <SelectTrigger className="bg-surface-200 border-surface-300 text-slate-200">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-surface-200 border-surface-300">
                  {IMPACT_LEVELS.map(level => (
                    <SelectItem key={level.key} value={level.key} className="text-slate-200">
                      {isRTL ? level.label.hebrew : level.label.english}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Owner and Target Resolution Date */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-slate-300">{isRTL ? 'אחראי' : 'Risk Owner'}</Label>
              <Input
                value={formData.owner}
                onChange={(e) => setFormData(prev => ({ ...prev, owner: e.target.value }))}
                className="bg-surface-200 border-surface-300 text-slate-200"
                placeholder={isRTL ? 'שם האחראי לניהול הסיכון' : 'Name of risk owner'}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-slate-300">{isRTL ? 'תאריך יעד לפתרון' : 'Target Resolution Date'}</Label>
              <Input
                type="date"
                value={formData.targetResolutionDate}
                onChange={(e) => setFormData(prev => ({ ...prev, targetResolutionDate: e.target.value }))}
                className="bg-surface-200 border-surface-300 text-slate-200"
              />
            </div>
          </div>

          {/* Mitigation Plan */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-slate-300">{isRTL ? 'תוכנית מיטיגציה (עברית)' : 'Mitigation Plan (Hebrew)'}</Label>
              <Textarea
                value={formData.mitigationPlan.hebrew}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  mitigationPlan: { ...prev.mitigationPlan, hebrew: e.target.value }
                }))}
                className="bg-surface-200 border-surface-300 text-slate-200 min-h-20"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-slate-300">{isRTL ? 'תוכנית מיטיגציה (אנגלית)' : 'Mitigation Plan (English)'}</Label>
              <Textarea
                value={formData.mitigationPlan.english}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  mitigationPlan: { ...prev.mitigationPlan, english: e.target.value }
                }))}
                className="bg-surface-200 border-surface-300 text-slate-200 min-h-20"
              />
            </div>
          </div>

          {/* Contingency Plan */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-slate-300">{isRTL ? 'תוכנית חירום (עברית)' : 'Contingency Plan (Hebrew)'}</Label>
              <Textarea
                value={formData.contingencyPlan.hebrew}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  contingencyPlan: { ...prev.contingencyPlan, hebrew: e.target.value }
                }))}
                className="bg-surface-200 border-surface-300 text-slate-200 min-h-20"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-slate-300">{isRTL ? 'תוכנית חירום (אנגלית)' : 'Contingency Plan (English)'}</Label>
              <Textarea
                value={formData.contingencyPlan.english}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  contingencyPlan: { ...prev.contingencyPlan, english: e.target.value }
                }))}
                className="bg-surface-200 border-surface-300 text-slate-200 min-h-20"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-between pt-4 border-t border-surface-200/50">
            <Button
              type="button"
              variant="destructive"
              onClick={onDelete}
              className="gap-2"
            >
              <Trash2 className="w-4 h-4" />
              {isRTL ? 'מחק סיכון' : 'Delete Risk'}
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