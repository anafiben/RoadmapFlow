import { useState, useMemo } from 'react';
import { CheckCircle, Clock, XCircle, Settings, Filter, Search, Download, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/hooks/useTranslation';
import { useComments } from '@/hooks/useComments';
import { formatDistanceToNow } from 'date-fns';
import { he, enUS } from 'date-fns/locale';
import type { IProject } from '@/types';
import type { IDecision, DecisionFilters } from '@/types/comments';

interface DecisionLogProps {
  project: IProject;
  isOpen: boolean;
  onClose: () => void;
}

const impactLevels = [
  { value: 'low', label: { hebrew: 'נמוך', english: 'Low' }, color: 'bg-green-500/20 text-green-300' },
  { value: 'medium', label: { hebrew: 'בינוני', english: 'Medium' }, color: 'bg-yellow-500/20 text-yellow-300' },
  { value: 'high', label: { hebrew: 'גבוה', english: 'High' }, color: 'bg-orange-500/20 text-orange-300' },
  { value: 'critical', label: { hebrew: 'קריטי', english: 'Critical' }, color: 'bg-red-500/20 text-red-300' },
] as const;

const statusTypes = [
  { value: 'proposed', label: { hebrew: 'מוצע', english: 'Proposed' }, icon: Clock, color: 'text-yellow-400' },
  { value: 'approved', label: { hebrew: 'מאושר', english: 'Approved' }, icon: CheckCircle, color: 'text-green-400' },
  { value: 'rejected', label: { hebrew: 'נדחה', english: 'Rejected' }, icon: XCircle, color: 'text-red-400' },
  { value: 'implemented', label: { hebrew: 'יושם', english: 'Implemented' }, icon: Settings, color: 'text-blue-400' },
] as const;

export default function DecisionLog({ project, isOpen, onClose }: DecisionLogProps) {
  const { t, isRTL } = useTranslation();
  const { decisions, getDecisionsByProject } = useComments();
  
  const [filters, setFilters] = useState<DecisionFilters>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'date' | 'impact' | 'status'>('date');

  const projectDecisions = useMemo(() => {
    let filtered = getDecisionsByProject(project.id);

    // Apply filters
    if (filters.impact) {
      filtered = filtered.filter(d => d.impact === filters.impact);
    }
    if (filters.status) {
      filtered = filtered.filter(d => d.status === filters.status);
    }
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(d => 
        d.title.toLowerCase().includes(query) ||
        d.description.toLowerCase().includes(query) ||
        d.author.name.toLowerCase().includes(query)
      );
    }

    // Sort decisions
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'impact':
          const impactOrder = { low: 1, medium: 2, high: 3, critical: 4 };
          return impactOrder[b.impact] - impactOrder[a.impact];
        case 'status':
          return a.status.localeCompare(b.status);
        case 'date':
        default:
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
    });

    return filtered;
  }, [decisions, project.id, filters, searchQuery, sortBy, getDecisionsByProject]);

  const exportDecisions = () => {
    const data = projectDecisions.map(decision => ({
      Title: decision.title,
      Description: decision.description,
      Impact: decision.impact,
      Status: decision.status,
      Author: decision.author.name,
      'Created At': new Date(decision.createdAt).toLocaleDateString(),
      'Implemented At': decision.implementedAt ? new Date(decision.implementedAt).toLocaleDateString() : '',
      Tags: decision.tags?.join(', ') || ''
    }));

    const csv = [
      Object.keys(data[0] || {}).join(','),
      ...data.map(row => Object.values(row).map(val => `"${val}"`).join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${project.title.english || project.title.hebrew}-decisions.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const formatDate = (date: Date) => {
    return formatDistanceToNow(date, {
      addSuffix: true,
      locale: isRTL ? he : enUS
    });
  };

  const getImpactConfig = (impact: IDecision['impact']) => {
    return impactLevels.find(level => level.value === impact)!;
  };

  const getStatusConfig = (status: IDecision['status']) => {
    return statusTypes.find(type => type.value === status)!;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex" onClick={onClose}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      
      {/* Decision Log Panel */}
      <div 
        className={`relative w-full max-w-4xl bg-gradient-to-br from-surface-100/95 to-surface-200/95 backdrop-blur-xl border-l border-surface-200/50 shadow-2xl overflow-hidden ${
          isRTL ? 'mr-auto' : 'ml-auto'
        }`}
        onClick={(e) => e.stopPropagation()}
        style={{ direction: isRTL ? 'rtl' : 'ltr' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-surface-200/50 bg-surface-200/30">
          <div className="flex items-center gap-3">
            <Settings className="w-6 h-6 text-blue-400" />
            <div>
              <h2 className="text-xl font-bold text-slate-100 font-rubik">
                {isRTL ? 'יומן החלטות' : 'Decision Log'}
              </h2>
              <p className="text-sm text-slate-400">
                {isRTL ? project.title.hebrew : project.title.english}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              onClick={exportDecisions}
              disabled={projectDecisions.length === 0}
              className="bg-green-600 hover:bg-green-700 text-white"
              size="sm"
            >
              <Download className="w-4 h-4 mr-2" />
              {isRTL ? 'ייצא' : 'Export'}
            </Button>
            <Button
              variant="ghost"
              onClick={onClose}
              className="text-slate-400 hover:text-slate-200"
              size="sm"
            >
              ✕
            </Button>
          </div>
        </div>

        {/* Filters and Controls */}
        <div className="p-4 border-b border-surface-200/50 bg-surface-100/20">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                placeholder={isRTL ? 'חיפוש החלטות...' : 'Search decisions...'}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-surface-200/50 border-surface-300/50 text-slate-200"
              />
            </div>

            {/* Impact Filter */}
            <Select 
              value={filters.impact || 'all'} 
              onValueChange={(value) => setFilters(prev => ({ 
                ...prev, 
                impact: value === 'all' ? null : value as IDecision['impact']
              }))}
            >
              <SelectTrigger className="bg-surface-200/50 border-surface-300/50 text-slate-200">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-surface-200 border-surface-300">
                <SelectItem value="all" className="text-slate-200">
                  {isRTL ? 'כל הרמות' : 'All Impacts'}
                </SelectItem>
                {impactLevels.map(level => (
                  <SelectItem key={level.value} value={level.value} className="text-slate-200">
                    <span className={level.color.split(' ')[2]}>
                      {isRTL ? level.label.hebrew : level.label.english}
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Status Filter */}
            <Select 
              value={filters.status || 'all'} 
              onValueChange={(value) => setFilters(prev => ({ 
                ...prev, 
                status: value === 'all' ? null : value as IDecision['status']
              }))}
            >
              <SelectTrigger className="bg-surface-200/50 border-surface-300/50 text-slate-200">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-surface-200 border-surface-300">
                <SelectItem value="all" className="text-slate-200">
                  {isRTL ? 'כל הסטטוסים' : 'All Statuses'}
                </SelectItem>
                {statusTypes.map(status => (
                  <SelectItem key={status.value} value={status.value} className="text-slate-200">
                    <div className="flex items-center gap-2">
                      <status.icon className={`w-4 h-4 ${status.color}`} />
                      <span>{isRTL ? status.label.hebrew : status.label.english}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Sort */}
            <Select value={sortBy} onValueChange={(value: 'date' | 'impact' | 'status') => setSortBy(value)}>
              <SelectTrigger className="bg-surface-200/50 border-surface-300/50 text-slate-200">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-surface-200 border-surface-300">
                <SelectItem value="date" className="text-slate-200">
                  {isRTL ? 'תאריך' : 'Date'}
                </SelectItem>
                <SelectItem value="impact" className="text-slate-200">
                  {isRTL ? 'השפעה' : 'Impact'}
                </SelectItem>
                <SelectItem value="status" className="text-slate-200">
                  {isRTL ? 'סטטוס' : 'Status'}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Stats */}
          <div className="flex items-center justify-between text-sm text-slate-400">
            <div>
              {isRTL ? 
                `${projectDecisions.length} החלטות סה״כ` :
                `${projectDecisions.length} total decisions`
              }
            </div>
            <div className="flex items-center gap-4">
              {statusTypes.map(status => {
                const count = projectDecisions.filter(d => d.status === status.value).length;
                return count > 0 ? (
                  <div key={status.value} className="flex items-center gap-1">
                    <status.icon className={`w-3 h-3 ${status.color}`} />
                    <span>{count}</span>
                  </div>
                ) : null;
              })}
            </div>
          </div>
        </div>

        {/* Decisions List */}
        <div className="flex-1 overflow-y-auto p-4">
          {projectDecisions.length === 0 ? (
            <div className="text-center py-12">
              <Settings className="w-12 h-12 text-slate-500 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-300 mb-2">
                {isRTL ? 'אין החלטות עדיין' : 'No decisions yet'}
              </h3>
              <p className="text-slate-400">
                {isRTL ? 
                  'החלטות פרויקט יופיעו כאן' : 
                  'Project decisions will appear here'
                }
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {projectDecisions.map(decision => {
                const impactConfig = getImpactConfig(decision.impact);
                const statusConfig = getStatusConfig(decision.status);
                const StatusIcon = statusConfig.icon;

                return (
                  <Card key={decision.id} className="bg-surface-200/30 border-surface-300/50 p-6 hover:bg-surface-200/40 transition-colors">
                    {/* Header */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-slate-200 mb-2">
                          {decision.title}
                        </h3>
                        <div className="flex items-center gap-3 mb-2">
                          <Badge className={impactConfig.color}>
                            {isRTL ? impactConfig.label.hebrew : impactConfig.label.english}
                          </Badge>
                          <div className={`flex items-center gap-1 ${statusConfig.color}`}>
                            <StatusIcon className="w-4 h-4" />
                            <span className="text-sm">
                              {isRTL ? statusConfig.label.hebrew : statusConfig.label.english}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Description */}
                    <p className="text-slate-300 mb-4 leading-relaxed">
                      {decision.description}
                    </p>

                    {/* Tags */}
                    {decision.tags && decision.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-4">
                        {decision.tags.map(tag => (
                          <span 
                            key={tag}
                            className="px-2 py-1 text-xs bg-blue-500/20 text-blue-300 rounded-full"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Footer */}
                    <div className="flex items-center justify-between pt-4 border-t border-surface-200/20">
                      <div className="flex items-center gap-2 text-sm text-slate-400">
                        <div className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white text-xs font-bold">
                          {decision.author.name.charAt(0).toUpperCase()}
                        </div>
                        <span>{decision.author.name}</span>
                        <span>•</span>
                        <span>{formatDate(decision.createdAt)}</span>
                      </div>

                      {decision.implementedAt && (
                        <div className="flex items-center gap-1 text-sm text-green-400">
                          <Calendar className="w-4 h-4" />
                          <span>
                            {isRTL ? 'יושם ב-' : 'Implemented '}
                            {formatDate(decision.implementedAt)}
                          </span>
                        </div>
                      )}
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}