import { useState, useMemo } from 'react';
import { Plus, AlertTriangle, Shield, Eye, X, Edit } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/hooks/useTranslation';
import { IRisk } from '@/types';
import { cn } from '@/lib/utils';
import AddRiskModal from './AddRiskModal';
import EditRiskModal from './EditRiskModal';
import RiskDetailsModal from './RiskDetailsModal';

interface RiskMatrixProps {
  projectId: string;
  risks: IRisk[];
  onAddRisk: (risk: Omit<IRisk, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onUpdateRisk: (id: string, risk: Partial<IRisk>) => void;
  onDeleteRisk: (id: string) => void;
}

const PROBABILITY_LEVELS = [
  { key: 'very-high', value: 4, label: { hebrew: 'גבוהה מאוד', english: 'Very High' }, color: 'bg-red-600' },
  { key: 'high', value: 3, label: { hebrew: 'גבוהה', english: 'High' }, color: 'bg-red-500' },
  { key: 'medium', value: 2, label: { hebrew: 'בינונית', english: 'Medium' }, color: 'bg-yellow-500' },
  { key: 'low', value: 1, label: { hebrew: 'נמוכה', english: 'Low' }, color: 'bg-green-500' }
];

const IMPACT_LEVELS = [
  { key: 'critical', value: 4, label: { hebrew: 'קריטי', english: 'Critical' }, color: 'bg-red-600' },
  { key: 'high', value: 3, label: { hebrew: 'גבוהה', english: 'High' }, color: 'bg-red-500' },
  { key: 'medium', value: 2, label: { hebrew: 'בינונית', english: 'Medium' }, color: 'bg-yellow-500' },
  { key: 'low', value: 1, label: { hebrew: 'נמוכה', english: 'Low' }, color: 'bg-green-500' }
];

export default function RiskMatrix({ projectId, risks, onAddRisk, onUpdateRisk, onDeleteRisk }: RiskMatrixProps) {
  const { t, isRTL } = useTranslation();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedRisk, setSelectedRisk] = useState<IRisk | null>(null);
  const [viewingRisk, setViewingRisk] = useState<IRisk | null>(null);

  // Calculate risk score
  const calculateRiskScore = (probability: string, impact: string) => {
    const probValue = PROBABILITY_LEVELS.find(p => p.key === probability)?.value || 1;
    const impactValue = IMPACT_LEVELS.find(i => i.key === impact)?.value || 1;
    return probValue * impactValue;
  };

  // Get risk color based on score
  const getRiskColor = (score: number) => {
    if (score >= 12) return 'bg-red-600 border-red-500';
    if (score >= 8) return 'bg-red-500 border-red-400';
    if (score >= 4) return 'bg-yellow-500 border-yellow-400';
    return 'bg-green-500 border-green-400';
  };

  // Group risks by matrix position
  const riskMatrix = useMemo(() => {
    const matrix: { [key: string]: IRisk[] } = {};
    
    risks.forEach(risk => {
      const key = `${risk.probability}-${risk.impact}`;
      if (!matrix[key]) {
        matrix[key] = [];
      }
      matrix[key].push(risk);
    });
    
    return matrix;
  }, [risks]);

  // Risk statistics
  const riskStats = useMemo(() => {
    const stats = {
      total: risks.length,
      critical: risks.filter(r => r.riskScore >= 12).length,
      high: risks.filter(r => r.riskScore >= 8 && r.riskScore < 12).length,
      medium: risks.filter(r => r.riskScore >= 4 && r.riskScore < 8).length,
      low: risks.filter(r => r.riskScore < 4).length,
      byStatus: {
        identified: risks.filter(r => r.status === 'identified').length,
        analyzing: risks.filter(r => r.status === 'analyzing').length,
        mitigating: risks.filter(r => r.status === 'mitigating').length,
        monitoring: risks.filter(r => r.status === 'monitoring').length,
        closed: risks.filter(r => r.status === 'closed').length,
      }
    };
    return stats;
  }, [risks]);

  const handleAddRisk = (riskData: Omit<IRisk, 'id' | 'createdAt' | 'updatedAt'>) => {
    const riskScore = calculateRiskScore(riskData.probability, riskData.impact);
    onAddRisk({
      ...riskData,
      riskScore
    });
    setIsAddModalOpen(false);
  };

  const handleUpdateRisk = (id: string, riskData: Partial<IRisk>) => {
    if (riskData.probability || riskData.impact) {
      const risk = risks.find(r => r.id === id);
      if (risk) {
        const probability = riskData.probability || risk.probability;
        const impact = riskData.impact || risk.impact;
        riskData.riskScore = calculateRiskScore(probability, impact);
      }
    }
    onUpdateRisk(id, riskData);
    setSelectedRisk(null);
  };

  return (
    <div className="space-y-6">
      {/* Header with Statistics */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-100 mb-2">
            {isRTL ? 'מטריצת סיכונים' : 'Risk Matrix'}
          </h2>
          <div className="flex items-center gap-4 text-sm text-slate-400">
            <span>{riskStats.total} {isRTL ? 'סיכונים' : 'risks'}</span>
            <span className="text-red-400">{riskStats.critical} {isRTL ? 'קריטיים' : 'critical'}</span>
            <span className="text-yellow-400">{riskStats.high + riskStats.medium} {isRTL ? 'בינוניים-גבוהים' : 'medium-high'}</span>
            <span className="text-green-400">{riskStats.low} {isRTL ? 'נמוכים' : 'low'}</span>
          </div>
        </div>
        
        <Button onClick={() => setIsAddModalOpen(true)} className="gap-2">
          <Plus className="w-4 h-4" />
          {isRTL ? 'הוסף סיכון' : 'Add Risk'}
        </Button>
      </div>

      {/* Risk Matrix Grid */}
      <Card className="bg-surface-100/30 backdrop-blur border-surface-200/50">
        <CardHeader>
          <CardTitle className="text-lg text-slate-200">
            {isRTL ? 'מטריצת הסתברות × השפעה' : 'Probability × Impact Matrix'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-6 gap-1 text-xs">
            {/* Header row */}
            <div className="p-2 text-center font-semibold text-slate-300"></div>
            {IMPACT_LEVELS.map(impact => (
              <div key={impact.key} className="p-2 text-center font-semibold text-slate-300">
                {isRTL ? impact.label.hebrew : impact.label.english}
              </div>
            ))}

            {/* Matrix rows */}
            {PROBABILITY_LEVELS.map(probability => (
              <div key={probability.key} className="contents">
                <div className="p-2 text-center font-semibold text-slate-300 flex items-center justify-center">
                  {isRTL ? probability.label.hebrew : probability.label.english}
                </div>
                {IMPACT_LEVELS.map(impact => {
                  const cellKey = `${probability.key}-${impact.key}`;
                  const cellRisks = riskMatrix[cellKey] || [];
                  const score = probability.value * impact.value;
                  
                  return (
                    <div
                      key={cellKey}
                      className={cn(
                        'min-h-16 p-1 border border-surface-300/30 rounded',
                        getRiskColor(score),
                        'bg-opacity-20 hover:bg-opacity-30 transition-colors'
                      )}
                    >
                      <div className="space-y-1">
                        {cellRisks.map(risk => (
                          <div
                            key={risk.id}
                            className="bg-white/90 dark:bg-slate-800/90 rounded px-1 py-0.5 cursor-pointer hover:bg-white dark:hover:bg-slate-700 transition-colors"
                            onClick={() => setViewingRisk(risk)}
                          >
                            <div className="text-xs font-medium text-slate-800 dark:text-slate-200 truncate">
                              {isRTL ? risk.title.hebrew : risk.title.english}
                            </div>
                            <div className="flex items-center justify-between">
                              <Badge
                                variant="outline"
                                className={cn(
                                  'text-xs px-1 py-0',
                                  risk.status === 'closed' ? 'border-green-500 text-green-600' :
                                  risk.status === 'mitigating' ? 'border-blue-500 text-blue-600' :
                                  'border-yellow-500 text-yellow-600'
                                )}
                              >
                                {risk.status}
                              </Badge>
                            </div>
                          </div>
                        ))}
                        
                        {cellRisks.length === 0 && (
                          <div className="text-center text-slate-500 text-xs opacity-50">
                            {score}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Risk List */}
      <Card className="bg-surface-100/30 backdrop-blur border-surface-200/50">
        <CardHeader>
          <CardTitle className="text-lg text-slate-200 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" />
            {isRTL ? 'רשימת סיכונים' : 'Risk List'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {risks.length === 0 ? (
              <div className="text-center py-8 text-slate-400">
                <AlertTriangle className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>{isRTL ? 'לא זוהו סיכונים עדיין' : 'No risks identified yet'}</p>
                <Button 
                  variant="outline" 
                  className="mt-3"
                  onClick={() => setIsAddModalOpen(true)}
                >
                  {isRTL ? 'הוסף סיכון ראשון' : 'Add First Risk'}
                </Button>
              </div>
            ) : (
              risks.map(risk => (
                <div
                  key={risk.id}
                  className={cn(
                    'flex items-center justify-between p-4 rounded-lg border',
                    getRiskColor(risk.riskScore),
                    'bg-opacity-10 border-opacity-30'
                  )}
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h4 className="font-medium text-slate-200">
                        {isRTL ? risk.title.hebrew : risk.title.english}
                      </h4>
                      <Badge
                        className={cn(
                          'text-xs',
                          risk.status === 'closed' ? 'bg-green-500/20 text-green-300 border-green-500/30' :
                          risk.status === 'mitigating' ? 'bg-blue-500/20 text-blue-300 border-blue-500/30' :
                          'bg-yellow-500/20 text-yellow-300 border-yellow-500/30'
                        )}
                      >
                        {risk.status}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {isRTL ? `ציון: ${risk.riskScore}` : `Score: ${risk.riskScore}`}
                      </Badge>
                    </div>
                    <p className="text-sm text-slate-400 mb-2">
                      {isRTL ? risk.description.hebrew : risk.description.english}
                    </p>
                    <div className="flex items-center gap-4 text-xs text-slate-500">
                      <span>{isRTL ? `הסתברות: ${PROBABILITY_LEVELS.find(p => p.key === risk.probability)?.label.hebrew}` : 
                        `Probability: ${PROBABILITY_LEVELS.find(p => p.key === risk.probability)?.label.english}`}</span>
                      <span>{isRTL ? `השפעה: ${IMPACT_LEVELS.find(i => i.key === risk.impact)?.label.hebrew}` : 
                        `Impact: ${IMPACT_LEVELS.find(i => i.key === risk.impact)?.label.english}`}</span>
                      {risk.owner && <span>{isRTL ? `אחראי: ${risk.owner}` : `Owner: ${risk.owner}`}</span>}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setViewingRisk(risk)}
                    >
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSelectedRisk(risk)}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Modals */}
      <AddRiskModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSubmit={handleAddRisk}
        projectId={projectId}
      />

      {selectedRisk && (
        <EditRiskModal
          isOpen={!!selectedRisk}
          onClose={() => setSelectedRisk(null)}
          onSubmit={(data) => handleUpdateRisk(selectedRisk.id, data)}
          onDelete={() => {
            onDeleteRisk(selectedRisk.id);
            setSelectedRisk(null);
          }}
          risk={selectedRisk}
        />
      )}

      {viewingRisk && (
        <RiskDetailsModal
          isOpen={!!viewingRisk}
          onClose={() => setViewingRisk(null)}
          risk={viewingRisk}
        />
      )}
    </div>
  );
}