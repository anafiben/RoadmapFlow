import { useState } from 'react';
import { AlertTriangle, X, Eye, Shield } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/hooks/useTranslation';
import { IRisk } from '@/types';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { he, enUS } from 'date-fns/locale';

interface HighRiskAlertProps {
  risks: IRisk[];
  onViewRisk: (risk: IRisk) => void;
  onDismiss?: () => void;
}

export default function HighRiskAlert({ risks, onViewRisk, onDismiss }: HighRiskAlertProps) {
  const { t, isRTL } = useTranslation();
  const [isDismissed, setIsDismissed] = useState(false);

  // Filter high-risk items that require attention
  const criticalRisks = risks.filter(r => 
    r.riskScore >= 12 && 
    r.status !== 'closed' && 
    r.status !== 'monitoring'
  );

  const highRisks = risks.filter(r => 
    r.riskScore >= 8 && 
    r.riskScore < 12 && 
    r.status !== 'closed' && 
    r.status !== 'monitoring'
  );

  const urgentRisks = risks.filter(r => {
    if (r.status === 'closed') return false;
    if (!r.targetResolutionDate) return false;
    
    const now = new Date();
    const daysUntilResolution = Math.ceil((r.targetResolutionDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return daysUntilResolution <= 7 && daysUntilResolution >= 0;
  });

  const totalAlerts = criticalRisks.length + urgentRisks.length;

  if (totalAlerts === 0 || isDismissed) {
    return null;
  }

  const handleDismiss = () => {
    setIsDismissed(true);
    onDismiss?.();
  };

  const getRiskColor = (score: number) => {
    if (score >= 12) return 'border-red-500 bg-red-500/10';
    if (score >= 8) return 'border-orange-500 bg-orange-500/10';
    return 'border-yellow-500 bg-yellow-500/10';
  };

  const getRiskBadgeColor = (score: number) => {
    if (score >= 12) return 'bg-red-500 text-red-100';
    if (score >= 8) return 'bg-orange-500 text-orange-100';
    return 'bg-yellow-500 text-yellow-900';
  };

  return (
    <Card className="bg-red-500/5 border-red-500/20 border-2">
      <CardContent className="pt-4">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-red-400" />
            <h3 className="text-lg font-semibold text-red-400">
              {isRTL ? 'התראת סיכונים גבוהים' : 'High Risk Alert'}
            </h3>
            <Badge variant="destructive" className="text-xs">
              {totalAlerts}
            </Badge>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleDismiss}
            className="text-slate-400 hover:text-slate-200"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        <div className="space-y-3">
          {/* Critical Risks */}
          {criticalRisks.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-medium text-red-400">
                <Shield className="w-4 h-4" />
                <span>{isRTL ? 'סיכונים קריטיים' : 'Critical Risks'}</span>
                <Badge className="bg-red-600 text-red-100 text-xs">
                  {criticalRisks.length}
                </Badge>
              </div>
              {criticalRisks.slice(0, 3).map(risk => (
                <div
                  key={risk.id}
                  className={cn(
                    'flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-colors hover:bg-red-500/15',
                    getRiskColor(risk.riskScore)
                  )}
                  onClick={() => onViewRisk(risk)}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-medium text-slate-200 truncate">
                        {isRTL ? risk.title.hebrew : risk.title.english}
                      </h4>
                      <Badge className={cn('text-xs', getRiskBadgeColor(risk.riskScore))}>
                        {risk.riskScore}
                      </Badge>
                    </div>
                    <p className="text-sm text-slate-400 line-clamp-2">
                      {isRTL ? risk.description.hebrew : risk.description.english}
                    </p>
                    <div className="flex items-center gap-3 mt-2 text-xs text-slate-500">
                      <span>{isRTL ? `סטטוס: ${risk.status}` : `Status: ${risk.status}`}</span>
                      {risk.owner && <span>{isRTL ? `אחראי: ${risk.owner}` : `Owner: ${risk.owner}`}</span>}
                      {risk.targetResolutionDate && (
                        <span>
                          {isRTL ? 'יעד: ' : 'Target: '}
                          {format(risk.targetResolutionDate, 'PP', { locale: isRTL ? he : enUS })}
                        </span>
                      )}
                    </div>
                  </div>
                  <Button variant="ghost" size="sm">
                    <Eye className="w-4 h-4" />
                  </Button>
                </div>
              ))}
              {criticalRisks.length > 3 && (
                <div className="text-center text-sm text-slate-400">
                  {isRTL ? `ועוד ${criticalRisks.length - 3} סיכונים קריטיים` : `And ${criticalRisks.length - 3} more critical risks`}
                </div>
              )}
            </div>
          )}

          {/* Urgent Risks (approaching deadline) */}
          {urgentRisks.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-medium text-orange-400">
                <AlertTriangle className="w-4 h-4" />
                <span>{isRTL ? 'סיכונים דחופים' : 'Urgent Risks'}</span>
                <Badge className="bg-orange-600 text-orange-100 text-xs">
                  {urgentRisks.length}
                </Badge>
              </div>
              {urgentRisks.slice(0, 2).map(risk => {
                const daysUntilResolution = Math.ceil((risk.targetResolutionDate!.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
                
                return (
                  <div
                    key={risk.id}
                    className={cn(
                      'flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-colors hover:bg-orange-500/15',
                      getRiskColor(risk.riskScore)
                    )}
                    onClick={() => onViewRisk(risk)}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-medium text-slate-200 truncate">
                          {isRTL ? risk.title.hebrew : risk.title.english}
                        </h4>
                        <Badge className={cn('text-xs', getRiskBadgeColor(risk.riskScore))}>
                          {risk.riskScore}
                        </Badge>
                      </div>
                      <p className="text-sm text-orange-400">
                        {daysUntilResolution === 0 
                          ? (isRTL ? 'יעד פתרון היום!' : 'Resolution due today!')
                          : (isRTL ? `יעד פתרון בעוד ${daysUntilResolution} ימים` : `Resolution due in ${daysUntilResolution} days`)
                        }
                      </p>
                      <div className="flex items-center gap-3 mt-1 text-xs text-slate-500">
                        <span>{isRTL ? `סטטוס: ${risk.status}` : `Status: ${risk.status}`}</span>
                        {risk.owner && <span>{isRTL ? `אחראי: ${risk.owner}` : `Owner: ${risk.owner}`}</span>}
                      </div>
                    </div>
                    <Button variant="ghost" size="sm">
                      <Eye className="w-4 h-4" />
                    </Button>
                  </div>
                );
              })}
            </div>
          )}

          {/* Action buttons */}
          <div className="flex gap-2 pt-2 border-t border-red-500/20">
            <Button variant="outline" size="sm" className="text-xs">
              {isRTL ? 'צפה בכל הסיכונים' : 'View All Risks'}
            </Button>
            <Button variant="outline" size="sm" className="text-xs">
              {isRTL ? 'עדכן סטטוס' : 'Update Status'}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}