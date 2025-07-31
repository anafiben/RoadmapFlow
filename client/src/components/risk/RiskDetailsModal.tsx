import { AlertTriangle, Calendar, User, Shield } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useTranslation } from '@/hooks/useTranslation';
import { IRisk } from '@/types';
import { format } from 'date-fns';
import { he, enUS } from 'date-fns/locale';

interface RiskDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  risk: IRisk;
}

const PROBABILITY_LEVELS = [
  { key: 'low', label: { hebrew: 'נמוכה', english: 'Low' }, color: 'bg-green-500' },
  { key: 'medium', label: { hebrew: 'בינונית', english: 'Medium' }, color: 'bg-yellow-500' },
  { key: 'high', label: { hebrew: 'גבוהה', english: 'High' }, color: 'bg-red-500' },
  { key: 'very-high', label: { hebrew: 'גבוהה מאוד', english: 'Very High' }, color: 'bg-red-600' }
];

const IMPACT_LEVELS = [
  { key: 'low', label: { hebrew: 'נמוכה', english: 'Low' }, color: 'bg-green-500' },
  { key: 'medium', label: { hebrew: 'בינונית', english: 'Medium' }, color: 'bg-yellow-500' },
  { key: 'high', label: { hebrew: 'גבוהה', english: 'High' }, color: 'bg-red-500' },
  { key: 'critical', label: { hebrew: 'קריטית', english: 'Critical' }, color: 'bg-red-600' }
];

const RISK_CATEGORIES = [
  { key: 'technical', label: { hebrew: 'טכני', english: 'Technical' } },
  { key: 'financial', label: { hebrew: 'כלכלי', english: 'Financial' } },
  { key: 'schedule', label: { hebrew: 'לוחות זמנים', english: 'Schedule' } },
  { key: 'resource', label: { hebrew: 'משאבים', english: 'Resource' } },
  { key: 'external', label: { hebrew: 'חיצוני', english: 'External' } },
  { key: 'quality', label: { hebrew: 'איכות', english: 'Quality' } }
];

const STATUS_OPTIONS = [
  { key: 'identified', label: { hebrew: 'זוהה', english: 'Identified' }, color: 'bg-gray-500' },
  { key: 'analyzing', label: { hebrew: 'בניתוח', english: 'Analyzing' }, color: 'bg-blue-500' },
  { key: 'mitigating', label: { hebrew: 'במיטיגציה', english: 'Mitigating' }, color: 'bg-yellow-500' },
  { key: 'monitoring', label: { hebrew: 'במעקב', english: 'Monitoring' }, color: 'bg-orange-500' },
  { key: 'closed', label: { hebrew: 'סגור', english: 'Closed' }, color: 'bg-green-500' }
];

export default function RiskDetailsModal({ isOpen, onClose, risk }: RiskDetailsModalProps) {
  const { t, isRTL } = useTranslation();

  const probabilityLevel = PROBABILITY_LEVELS.find(p => p.key === risk.probability);
  const impactLevel = IMPACT_LEVELS.find(i => i.key === risk.impact);
  const category = RISK_CATEGORIES.find(c => c.key === risk.category);
  const status = STATUS_OPTIONS.find(s => s.key === risk.status);

  const getRiskColor = (score: number) => {
    if (score >= 12) return 'text-red-400 bg-red-500/20 border-red-500/30';
    if (score >= 8) return 'text-orange-400 bg-orange-500/20 border-orange-500/30';
    if (score >= 4) return 'text-yellow-400 bg-yellow-500/20 border-yellow-500/30';
    return 'text-green-400 bg-green-500/20 border-green-500/30';
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-surface-100 border-surface-200 max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl text-slate-200 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" />
            {isRTL ? risk.title.hebrew : risk.title.english}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Risk Overview */}
          <Card className="bg-surface-200/30 border-surface-300/50">
            <CardHeader>
              <CardTitle className="text-lg text-slate-200">
                {isRTL ? 'סקירת סיכון' : 'Risk Overview'}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <span className="text-sm text-slate-400">{isRTL ? 'תיאור:' : 'Description:'}</span>
                  <p className="text-slate-300">
                    {isRTL ? risk.description.hebrew : risk.description.english}
                  </p>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-slate-400">{isRTL ? 'סטטוס:' : 'Status:'}</span>
                    <Badge className={`${status?.color} text-white`}>
                      {isRTL ? status?.label.hebrew : status?.label.english}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-slate-400">{isRTL ? 'קטגוריה:' : 'Category:'}</span>
                    <Badge variant="outline" className="text-slate-300">
                      {isRTL ? category?.label.hebrew : category?.label.english}
                    </Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Risk Assessment */}
          <Card className="bg-surface-200/30 border-surface-300/50">
            <CardHeader>
              <CardTitle className="text-lg text-slate-200 flex items-center gap-2">
                <Shield className="w-5 h-5" />
                {isRTL ? 'הערכת סיכון' : 'Risk Assessment'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center">
                  <div className="text-sm text-slate-400 mb-2">{isRTL ? 'הסתברות' : 'Probability'}</div>
                  <div className={`inline-flex items-center px-3 py-2 rounded-full text-sm font-medium ${probabilityLevel?.color} text-white`}>
                    {isRTL ? probabilityLevel?.label.hebrew : probabilityLevel?.label.english}
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-sm text-slate-400 mb-2">{isRTL ? 'השפעה' : 'Impact'}</div>
                  <div className={`inline-flex items-center px-3 py-2 rounded-full text-sm font-medium ${impactLevel?.color} text-white`}>
                    {isRTL ? impactLevel?.label.hebrew : impactLevel?.label.english}
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-sm text-slate-400 mb-2">{isRTL ? 'ציון סיכון' : 'Risk Score'}</div>
                  <div className={`inline-flex items-center px-3 py-2 rounded-full text-lg font-bold border ${getRiskColor(risk.riskScore)}`}>
                    {risk.riskScore}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Plans */}
          {(risk.mitigationPlan || risk.contingencyPlan) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {risk.mitigationPlan && (
                <Card className="bg-surface-200/30 border-surface-300/50">
                  <CardHeader>
                    <CardTitle className="text-lg text-slate-200">
                      {isRTL ? 'תוכנית מיטיגציה' : 'Mitigation Plan'}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-slate-300 text-sm">
                      {isRTL ? risk.mitigationPlan.hebrew : risk.mitigationPlan.english}
                    </p>
                  </CardContent>
                </Card>
              )}

              {risk.contingencyPlan && (
                <Card className="bg-surface-200/30 border-surface-300/50">
                  <CardHeader>
                    <CardTitle className="text-lg text-slate-200">
                      {isRTL ? 'תוכנית חירום' : 'Contingency Plan'}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-slate-300 text-sm">
                      {isRTL ? risk.contingencyPlan.hebrew : risk.contingencyPlan.english}
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {/* Timeline and Ownership */}
          <Card className="bg-surface-200/30 border-surface-300/50">
            <CardHeader>
              <CardTitle className="text-lg text-slate-200 flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                {isRTL ? 'לוח זמנים ואחריות' : 'Timeline & Ownership'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-3">
                  <div>
                    <span className="text-sm text-slate-400">{isRTL ? 'תאריך זיהוי:' : 'Identified Date:'}</span>
                    <p className="text-slate-300">
                      {format(risk.identifiedDate, 'PPP', { locale: isRTL ? he : enUS })}
                    </p>
                  </div>
                  {risk.targetResolutionDate && (
                    <div>
                      <span className="text-sm text-slate-400">{isRTL ? 'תאריך יעד לפתרון:' : 'Target Resolution:'}</span>
                      <p className="text-slate-300">
                        {format(risk.targetResolutionDate, 'PPP', { locale: isRTL ? he : enUS })}
                      </p>
                    </div>
                  )}
                  {risk.actualResolutionDate && (
                    <div>
                      <span className="text-sm text-slate-400">{isRTL ? 'תאריך פתרון בפועל:' : 'Actual Resolution:'}</span>
                      <p className="text-slate-300">
                        {format(risk.actualResolutionDate, 'PPP', { locale: isRTL ? he : enUS })}
                      </p>
                    </div>
                  )}
                </div>
                <div className="space-y-3">
                  {risk.owner && (
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-slate-400" />
                      <div>
                        <span className="text-sm text-slate-400">{isRTL ? 'אחראי:' : 'Owner:'}</span>
                        <p className="text-slate-300">{risk.owner}</p>
                      </div>
                    </div>
                  )}
                  <div>
                    <span className="text-sm text-slate-400">{isRTL ? 'עודכן לאחרונה:' : 'Last Updated:'}</span>
                    <p className="text-slate-300">
                      {format(risk.updatedAt, 'PPpp', { locale: isRTL ? he : enUS })}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
}