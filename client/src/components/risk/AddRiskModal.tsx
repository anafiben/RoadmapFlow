import { useState } from 'react';
import { AlertTriangle, Plus } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useTranslation } from '@/hooks/useTranslation';
import { IRisk, BilingualText } from '@/types';

interface AddRiskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (risk: Omit<IRisk, 'id' | 'createdAt' | 'updatedAt'>) => void;
  projectId: string;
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

export default function AddRiskModal({ isOpen, onClose, onSubmit, projectId }: AddRiskModalProps) {
  const { t, isRTL } = useTranslation();
  
  const [formData, setFormData] = useState({
    title: { hebrew: '', english: '' } as BilingualText,
    description: { hebrew: '', english: '' } as BilingualText,
    category: '' as IRisk['category'],
    probability: '' as IRisk['probability'],
    impact: '' as IRisk['impact'],
    mitigationPlan: { hebrew: '', english: '' } as BilingualText,
    contingencyPlan: { hebrew: '', english: '' } as BilingualText,
    owner: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title.hebrew || !formData.title.english || 
        !formData.description.hebrew || !formData.description.english ||
        !formData.category || !formData.probability || !formData.impact) {
      return;
    }

    const riskData: Omit<IRisk, 'id' | 'createdAt' | 'updatedAt'> = {
      projectId,
      title: formData.title,
      description: formData.description,
      category: formData.category,
      probability: formData.probability,
      impact: formData.impact,
      status: 'identified',
      riskScore: 0, // Will be calculated in parent component
      mitigationPlan: formData.mitigationPlan.hebrew || formData.mitigationPlan.english ? formData.mitigationPlan : undefined,
      contingencyPlan: formData.contingencyPlan.hebrew || formData.contingencyPlan.english ? formData.contingencyPlan : undefined,
      owner: formData.owner || undefined,
      identifiedDate: new Date()
    };

    onSubmit(riskData);
    
    // Reset form
    setFormData({
      title: { hebrew: '', english: '' },
      description: { hebrew: '', english: '' },
      category: '' as IRisk['category'],
      probability: '' as IRisk['probability'],
      impact: '' as IRisk['impact'],
      mitigationPlan: { hebrew: '', english: '' },
      contingencyPlan: { hebrew: '', english: '' },
      owner: ''
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-surface-100 border-surface-200 max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl text-slate-200 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" />
            {isRTL ? 'הוסף סיכון חדש' : 'Add New Risk'}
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

          {/* Category, Probability, Impact */}
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label className="text-slate-300">{isRTL ? 'קטגוריה' : 'Category'}</Label>
              <Select value={formData.category} onValueChange={(value) => setFormData(prev => ({ ...prev, category: value as IRisk['category'] }))}>
                <SelectTrigger className="bg-surface-200 border-surface-300 text-slate-200">
                  <SelectValue placeholder={isRTL ? 'בחר קטגוריה' : 'Select category'} />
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

            <div className="space-y-2">
              <Label className="text-slate-300">{isRTL ? 'הסתברות' : 'Probability'}</Label>
              <Select value={formData.probability} onValueChange={(value) => setFormData(prev => ({ ...prev, probability: value as IRisk['probability'] }))}>
                <SelectTrigger className="bg-surface-200 border-surface-300 text-slate-200">
                  <SelectValue placeholder={isRTL ? 'בחר הסתברות' : 'Select probability'} />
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
                  <SelectValue placeholder={isRTL ? 'בחר השפעה' : 'Select impact'} />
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

          {/* Owner */}
          <div className="space-y-2">
            <Label className="text-slate-300">{isRTL ? 'אחראי' : 'Risk Owner'}</Label>
            <Input
              value={formData.owner}
              onChange={(e) => setFormData(prev => ({ ...prev, owner: e.target.value }))}
              className="bg-surface-200 border-surface-300 text-slate-200"
              placeholder={isRTL ? 'שם האחראי לניהול הסיכון' : 'Name of risk owner'}
            />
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
                placeholder={isRTL ? 'כיצד למנוע או להפחית את הסיכון' : 'How to prevent or reduce the risk'}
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
                placeholder={isRTL ? 'How to prevent or reduce the risk' : 'How to prevent or reduce the risk'}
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
                placeholder={isRTL ? 'מה לעשות אם הסיכון יתממש' : 'What to do if the risk occurs'}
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
                placeholder={isRTL ? 'What to do if the risk occurs' : 'What to do if the risk occurs'}
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t border-surface-200/50">
            <Button type="button" variant="outline" onClick={onClose}>
              {isRTL ? 'ביטול' : 'Cancel'}
            </Button>
            <Button type="submit" className="gap-2">
              <Plus className="w-4 h-4" />
              {isRTL ? 'הוסף סיכון' : 'Add Risk'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}