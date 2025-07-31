import { useMemo } from 'react';
import { Search, Calendar, User, Tag, AlertCircle, CheckCircle, Clock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/useTranslation';
import { IProject } from '@/types';
import { highlightSearchTerms } from '@/utils/searchPatterns';
import { cn } from '@/lib/utils';

interface SearchResultsProps {
  results: IProject[];
  query: string;
  highlights: Record<string, string[]>;
  onProjectClick: (project: IProject) => void;
  onQuickFilter: (filterType: string, value: any) => void;
}

const StatusIcons = {
  active: CheckCircle,
  pending: Clock,
  completed: CheckCircle,
  planning: Calendar,
  hold: AlertCircle,
  delayed: AlertCircle
};

export default function SearchResults({ 
  results, 
  query, 
  highlights, 
  onProjectClick, 
  onQuickFilter 
}: SearchResultsProps) {
  const { t, isRTL } = useTranslation();

  // Group results by relevance score
  const groupedResults = useMemo(() => {
    if (!results.length) return { exact: [], high: [], medium: [], low: [] };

    const groups = { exact: [], high: [], medium: [], low: [] } as Record<string, IProject[]>;
    
    results.forEach(project => {
      const projectHighlights = highlights[project.id] || [];
      const highlightCount = projectHighlights.length;
      
      // Check for exact title matches
      const titleMatch = project.title.hebrew.toLowerCase() === query.toLowerCase() ||
                        project.title.english.toLowerCase() === query.toLowerCase() ||
                        project.reqNumber.toLowerCase() === query.toLowerCase();
      
      if (titleMatch) {
        groups.exact.push(project);
      } else if (highlightCount >= 3) {
        groups.high.push(project);
      } else if (highlightCount >= 1) {
        groups.medium.push(project);
      } else {
        groups.low.push(project);
      }
    });

    return groups;
  }, [results, highlights, query]);

  const renderHighlightedText = (text: string, projectId: string) => {
    const projectHighlights = highlights[projectId] || [];
    if (projectHighlights.length === 0) return text;
    
    const highlightedHtml = highlightSearchTerms(text, projectHighlights);
    return <span dangerouslySetInnerHTML={{ __html: highlightedHtml }} />;
  };

  const renderProjectCard = (project: IProject, relevanceLabel?: string) => {
    const StatusIcon = StatusIcons[project.status] || Clock;
    const statusColor = getStatusColor(project.status);

    function getStatusColor(status: string) {
      const colors: Record<string, string> = {
        active: 'bg-green-500',
        pending: 'bg-yellow-500',
        completed: 'bg-blue-500',
        planning: 'bg-purple-500',
        hold: 'bg-orange-500',
        delayed: 'bg-red-500'
      };
      return colors[status] || 'bg-gray-500';
    }

    function formatDate(dateInput: string | Date): string {
      const date = new Date(dateInput);
      return date.toLocaleDateString();
    }

    return (
      <Card 
        key={project.id}
        className="bg-surface-100/30 backdrop-blur border-surface-200/50 hover:border-surface-300/70 transition-all cursor-pointer"
        onClick={() => onProjectClick(project)}
      >
        <CardContent className="p-4">
          <div className="space-y-3">
            {/* Header with relevance indicator */}
            <div className="flex items-start justify-between">
              <div className="flex-1 min-w-0">
                <h3 className="text-lg font-semibold text-slate-200 truncate">
                  {renderHighlightedText(
                    isRTL ? project.title.hebrew : project.title.english,
                    project.id
                  )}
                </h3>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="outline" className="text-xs">
                    {renderHighlightedText(project.reqNumber, project.id)}
                  </Badge>
                  {relevanceLabel && (
                    <Badge className="text-xs bg-blue-500/20 text-blue-300 border-blue-500/30">
                      {relevanceLabel}
                    </Badge>
                  )}
                </div>
              </div>
              
              <div className="flex items-center gap-2 ml-4">
                <Badge className={cn('text-white text-xs', statusColor)}>
                  <StatusIcon className="w-3 h-3 mr-1" />
                  {project.status}
                </Badge>
              </div>
            </div>

            {/* Description */}
            <p className="text-sm text-slate-400 line-clamp-2">
              {renderHighlightedText(
                isRTL ? project.description.hebrew : project.description.english,
                project.id
              )}
            </p>

            {/* Metadata */}
            <div className="flex items-center justify-between text-xs text-slate-500">
              <div className="flex items-center gap-4">
                {project.startDate && (
                  <div className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    <span>{formatDate(project.startDate)}</span>
                  </div>
                )}
                
                {project.teamMembers && project.teamMembers.length > 0 && (
                  <div className="flex items-center gap-1">
                    <User className="w-3 h-3" />
                    <span>{project.teamMembers.length} {isRTL ? 'חברים' : 'members'}</span>
                  </div>
                )}

                {project.tags && project.tags.length > 0 && (
                  <div className="flex items-center gap-1">
                    <Tag className="w-3 h-3" />
                    <span>{project.tags.length} {isRTL ? 'תגיות' : 'tags'}</span>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-1">
                <Badge 
                  className={cn(
                    'text-xs px-2 py-1',
                    project.priority === 'high' ? 'bg-orange-500/20 text-orange-300 border-orange-500/30' :
                    project.priority === 'medium' ? 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30' :
                    'bg-green-500/20 text-green-300 border-green-500/30'
                  )}
                >
                  {project.priority}
                </Badge>
              </div>
            </div>

            {/* Quick action buttons */}
            <div className="flex items-center gap-2 pt-2 border-t border-surface-200/30">
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  onQuickFilter('status', project.status);
                }}
                className="text-xs px-2 py-1 h-auto"
              >
                {isRTL ? `כל ה${project.status}` : `All ${project.status}`}
              </Button>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  onQuickFilter('priority', project.priority);
                }}
                className="text-xs px-2 py-1 h-auto"
              >
                {isRTL ? `כל ה${project.priority}` : `All ${project.priority}`}
              </Button>

              {project.teamMembers && project.teamMembers.length > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    onQuickFilter('teamMember', project.teamMembers![0]);
                  }}
                  className="text-xs px-2 py-1 h-auto"
                >
                  {isRTL ? `כל פרויקטי ${project.teamMembers![0]}` : `All by ${project.teamMembers![0]}`}
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  if (!results.length) {
    return (
      <Card className="bg-surface-100/30 backdrop-blur border-surface-200/50">
        <CardContent className="p-8 text-center">
          <Search className="w-12 h-12 mx-auto mb-4 text-slate-500" />
          <h3 className="text-lg font-semibold text-slate-300 mb-2">
            {isRTL ? 'לא נמצאו תוצאות' : 'No Results Found'}
          </h3>
          <p className="text-slate-400">
            {isRTL 
              ? `לא נמצאו פרויקטים המתאימים לחיפוש "${query}"`
              : `No projects found matching "${query}"`
            }
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Results Summary */}
      <Card className="bg-surface-100/30 backdrop-blur border-surface-200/50">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg text-slate-200 flex items-center gap-2">
            <Search className="w-5 h-5" />
            {isRTL ? 'תוצאות חיפוש' : 'Search Results'}
            <Badge variant="outline" className="ml-2">
              {results.length} {isRTL ? 'תוצאות' : 'results'}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-slate-400">
            {isRTL 
              ? `נמצאו ${results.length} פרויקטים עבור "${query}"`
              : `Found ${results.length} projects for "${query}"`
            }
          </p>
        </CardContent>
      </Card>

      {/* Exact Matches */}
      {groupedResults.exact.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-lg font-semibold text-slate-200 flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-green-400" />
            {isRTL ? 'התאמה מדויקת' : 'Exact Matches'}
            <Badge className="bg-green-500/20 text-green-300 border-green-500/30">
              {groupedResults.exact.length}
            </Badge>
          </h3>
          <div className="space-y-3">
            {groupedResults.exact.map(project => 
              renderProjectCard(project, isRTL ? 'התאמה מדויקת' : 'Exact')
            )}
          </div>
        </div>
      )}

      {/* High Relevance */}
      {groupedResults.high.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-lg font-semibold text-slate-200 flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-orange-400" />
            {isRTL ? 'רלבנטיות גבוהה' : 'High Relevance'}
            <Badge className="bg-orange-500/20 text-orange-300 border-orange-500/30">
              {groupedResults.high.length}
            </Badge>
          </h3>
          <div className="space-y-3">
            {groupedResults.high.map(project => 
              renderProjectCard(project, isRTL ? 'רלבנטי' : 'High')
            )}
          </div>
        </div>
      )}

      {/* Medium Relevance */}
      {groupedResults.medium.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-lg font-semibold text-slate-200 flex items-center gap-2">
            <Clock className="w-5 h-5 text-blue-400" />
            {isRTL ? 'רלבנטיות בינונית' : 'Medium Relevance'}
            <Badge className="bg-blue-500/20 text-blue-300 border-blue-500/30">
              {groupedResults.medium.length}
            </Badge>
          </h3>
          <div className="space-y-3">
            {groupedResults.medium.map(project => 
              renderProjectCard(project, isRTL ? 'בינוני' : 'Medium')
            )}
          </div>
        </div>
      )}

      {/* Low Relevance */}
      {groupedResults.low.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-lg font-semibold text-slate-200 flex items-center gap-2">
            <Search className="w-5 h-5 text-slate-400" />
            {isRTL ? 'רלבנטיות נמוכה' : 'Other Matches'}
            <Badge className="bg-slate-500/20 text-slate-300 border-slate-500/30">
              {groupedResults.low.length}
            </Badge>
          </h3>
          <div className="space-y-3">
            {groupedResults.low.map(project => 
              renderProjectCard(project, isRTL ? 'נמוך' : 'Low')
            )}
          </div>
        </div>
      )}
    </div>
  );
}