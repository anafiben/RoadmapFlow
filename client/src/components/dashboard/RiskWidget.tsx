import { AlertTriangle, Shield, TrendingUp, Eye } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/useTranslation';
import { IRisk } from '@/types';
import { cn } from '@/lib/utils';

interface RiskWidgetProps {
  risks: IRisk[];
  onViewAll: () => void;
  onViewRisk: (risk: IRisk) => void;
}

export default function RiskWidget({ risks, onViewAll, onViewRisk }: RiskWidgetProps) {
  const { t, isRTL } = useTranslation();

  // Calculate risk statistics
  const stats = {
    total: risks.length,
    critical: risks.filter(r => r.riskScore >= 12).length,
    high: risks.filter(r => r.riskScore >= 8 && r.riskScore < 12).length,
    medium: risks.filter(r => r.riskScore >= 4 && r.riskScore < 8).length,
    low: risks.filter(r => r.riskScore < 4).length,
    open: risks.filter(r => r.status !== 'closed').length,
    mitigated: risks.filter(r => r.status === 'mitigating' || r.status === 'monitoring').length
  };

  // Get high-priority risks for alerts
  const highRisks = risks
    .filter(r => r.riskScore >= 8 && r.status !== 'closed')
    .sort((a, b) => b.riskScore - a.riskScore)
    .slice(0, 3);

  const getRiskColor = (score: number) => {
    if (score >= 12) return 'bg-red-500 text-red-100';
    if (score >= 8) return 'bg-orange-500 text-orange-100';
    if (score >= 4) return 'bg-yellow-500 text-yellow-900';
    return 'bg-green-500 text-green-100';
  };

  return (
    <Card className="bg-surface-100/30 backdrop-blur border-surface-200/50">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg text-slate-200 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" />
            {isRTL ? 'סיכונים' : 'Risks'}
          </CardTitle>
          <Button variant="ghost" size="sm" onClick={onViewAll}>
            <Eye className="w-4 h-4 mr-1" />
            {isRTL ? 'צפה בכל' : 'View All'}
          </Button>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Risk Statistics */}
        <div className="grid grid-cols-2 gap-3">
          <div className="text-center p-3 bg-surface-200/30 rounded-lg">
            <div className="text-2xl font-bold text-slate-200">{stats.total}</div>
            <div className="text-xs text-slate-400">{isRTL ? 'סה"כ סיכונים' : 'Total Risks'}</div>
          </div>
          <div className="text-center p-3 bg-surface-200/30 rounded-lg">
            <div className="text-2xl font-bold text-red-400">{stats.critical}</div>
            <div className="text-xs text-slate-400">{isRTL ? 'קריטיים' : 'Critical'}</div>
          </div>
        </div>

        {/* Risk Level Distribution */}
        <div className="space-y-2">
          <div className="text-sm text-slate-400">{isRTL ? 'התפלגות לפי רמת סיכון' : 'Risk Level Distribution'}</div>
          <div className="flex gap-1 h-2 rounded-full overflow-hidden bg-surface-300/30">
            {stats.critical > 0 && (
              <div 
                className="bg-red-500" 
                style={{ width: `${(stats.critical / stats.total) * 100}%` }}
                title={`${stats.critical} Critical`}
              />
            )}
            {stats.high > 0 && (
              <div 
                className="bg-orange-500" 
                style={{ width: `${(stats.high / stats.total) * 100}%` }}
                title={`${stats.high} High`}
              />
            )}
            {stats.medium > 0 && (
              <div 
                className="bg-yellow-500" 
                style={{ width: `${(stats.medium / stats.total) * 100}%` }}
                title={`${stats.medium} Medium`}
              />
            )}
            {stats.low > 0 && (
              <div 
                className="bg-green-500" 
                style={{ width: `${(stats.low / stats.total) * 100}%` }}
                title={`${stats.low} Low`}
              />
            )}
          </div>
          <div className="flex justify-between text-xs text-slate-500">
            <span className="flex items-center gap-1">
              <div className="w-2 h-2 bg-red-500 rounded-full"></div>
              {stats.critical}
            </span>
            <span className="flex items-center gap-1">
              <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
              {stats.high}
            </span>
            <span className="flex items-center gap-1">
              <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
              {stats.medium}
            </span>
            <span className="flex items-center gap-1">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              {stats.low}
            </span>
          </div>
        </div>

        {/* High-Priority Risks Alert */}
        {highRisks.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm text-red-400">
              <AlertTriangle className="w-4 h-4" />
              <span>{isRTL ? 'דורש תשומת לב' : 'Requires Attention'}</span>
            </div>
            <div className="space-y-2">
              {highRisks.map(risk => (
                <div
                  key={risk.id}
                  className="flex items-center justify-between p-2 bg-surface-200/20 rounded cursor-pointer hover:bg-surface-200/30 transition-colors"
                  onClick={() => onViewRisk(risk)}
                >
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-slate-200 truncate">
                      {isRTL ? risk.title.hebrew : risk.title.english}
                    </div>
                    <div className="text-xs text-slate-400">
                      {risk.owner && `${isRTL ? 'אחראי:' : 'Owner:'} ${risk.owner}`}
                    </div>
                  </div>
                  <Badge className={cn('text-xs', getRiskColor(risk.riskScore))}>
                    {risk.riskScore}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Status Summary */}
        <div className="pt-2 border-t border-surface-200/30">
          <div className="flex justify-between text-xs text-slate-400">
            <span>{isRTL ? `${stats.open} פתוחים` : `${stats.open} Open`}</span>
            <span>{isRTL ? `${stats.mitigated} במיטיגציה` : `${stats.mitigated} Mitigated`}</span>
            <span>{isRTL ? `${stats.total - stats.open} סגורים` : `${stats.total - stats.open} Closed`}</span>
          </div>
        </div>

        {/* Empty State */}
        {risks.length === 0 && (
          <div className="text-center py-6 text-slate-400">
            <Shield className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">{isRTL ? 'לא זוהו סיכונים' : 'No risks identified'}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}