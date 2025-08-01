import { useState, useMemo } from 'react';
import { History, GitBranch, User, Clock, ChevronDown, ChevronRight, Diff, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useTranslation } from '@/hooks/useTranslation';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface ProjectVersion {
  id: string;
  version: number;
  data: any;
  changeDescription?: string;
  changedBy: {
    id: string;
    name: string;
    email: string;
    avatar?: string;
  };
  timestamp: Date;
}

interface ChangeLogEntry {
  id: string;
  action: string;
  field?: string;
  oldValue?: string;
  newValue?: string;
  description?: string;
  user: {
    id: string;
    name: string;
    email: string;
    avatar?: string;
  };
  timestamp: Date;
}

interface VersionHistoryProps {
  projectId: string;
  currentVersion: number;
  versions: ProjectVersion[];
  changeLog: ChangeLogEntry[];
  onRestoreVersion: (versionId: string) => Promise<void>;
  onCompareVersions: (versionA: string, versionB: string) => void;
  className?: string;
}

export default function VersionHistory({
  projectId,
  currentVersion,
  versions,
  changeLog,
  onRestoreVersion,
  onCompareVersions,
  className
}: VersionHistoryProps) {
  const { isRTL, t } = useTranslation();
  const { toast } = useToast();
  const [selectedVersions, setSelectedVersions] = useState<string[]>([]);
  const [expandedVersions, setExpandedVersions] = useState<Set<string>>(new Set());
  const [isRestoring, setIsRestoring] = useState(false);

  const sortedVersions = useMemo(() => {
    return [...versions].sort((a, b) => b.version - a.version);
  }, [versions]);

  const groupedChangeLog = useMemo(() => {
    const grouped: { [date: string]: ChangeLogEntry[] } = {};
    changeLog.forEach(entry => {
      const date = entry.timestamp.toDateString();
      if (!grouped[date]) {
        grouped[date] = [];
      }
      grouped[date].push(entry);
    });
    return grouped;
  }, [changeLog]);

  const handleVersionSelect = (versionId: string) => {
    setSelectedVersions(prev => {
      if (prev.includes(versionId)) {
        return prev.filter(id => id !== versionId);
      } else if (prev.length < 2) {
        return [...prev, versionId];
      } else {
        return [prev[1], versionId];
      }
    });
  };

  const handleRestoreVersion = async (versionId: string) => {
    setIsRestoring(true);
    try {
      await onRestoreVersion(versionId);
      toast({
        title: isRTL ? 'הגרסה שוחזרה בהצלחה' : 'Version restored successfully',
        description: isRTL ? 'הפרויקט הוחזר לגרסה הנבחרת' : 'Project has been restored to the selected version',
      });
    } catch (error) {
      toast({
        title: isRTL ? 'שגיאה' : 'Error',
        description: isRTL ? 'לא ניתן לשחזר גרסה' : 'Failed to restore version',
        variant: 'destructive',
      });
    } finally {
      setIsRestoring(false);
    }
  };

  const handleCompareVersions = () => {
    if (selectedVersions.length === 2) {
      onCompareVersions(selectedVersions[0], selectedVersions[1]);
    }
  };

  const toggleVersionExpanded = (versionId: string) => {
    setExpandedVersions(prev => {
      const newSet = new Set(prev);
      if (newSet.has(versionId)) {
        newSet.delete(versionId);
      } else {
        newSet.add(versionId);
      }
      return newSet;
    });
  };

  const getActionIcon = (action: string) => {
    switch (action.toLowerCase()) {
      case 'create': return <GitBranch className="w-4 h-4 text-green-400" />;
      case 'update': return <History className="w-4 h-4 text-blue-400" />;
      case 'delete': return <History className="w-4 h-4 text-red-400" />;
      default: return <History className="w-4 h-4 text-gray-400" />;
    }
  };

  const getActionText = (action: string, field?: string) => {
    const actionTexts = {
      create: isRTL ? 'נוצר' : 'Created',
      update: isRTL ? 'עודכן' : 'Updated',
      delete: isRTL ? 'נמחק' : 'Deleted',
      share: isRTL ? 'שותף' : 'Shared',
    };
    
    const baseText = actionTexts[action.toLowerCase() as keyof typeof actionTexts] || action;
    if (field) {
      return `${baseText} ${field}`;
    }
    return baseText;
  };

  const formatTimestamp = (timestamp: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - timestamp.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHours / 24);

    if (diffHours < 1) {
      const diffMinutes = Math.floor(diffMs / (1000 * 60));
      return isRTL ? `לפני ${diffMinutes} דקות` : `${diffMinutes} minutes ago`;
    } else if (diffHours < 24) {
      return isRTL ? `לפני ${diffHours} שעות` : `${diffHours} hours ago`;
    } else if (diffDays < 7) {
      return isRTL ? `לפני ${diffDays} ימים` : `${diffDays} days ago`;
    } else {
      return timestamp.toLocaleDateString(isRTL ? 'he-IL' : 'en-US');
    }
  };

  return (
    <div className={cn('space-y-6', className)}>
      {/* Header with Compare Button */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <History className="w-5 h-5 text-blue-400" />
          <h3 className="text-lg font-semibold">
            {isRTL ? 'היסטוריית גרסאות' : 'Version History'}
          </h3>
          <Badge variant="outline">
            {isRTL ? `גרסה נוכחית: ${currentVersion}` : `Current: v${currentVersion}`}
          </Badge>
        </div>
        
        {selectedVersions.length === 2 && (
          <Button onClick={handleCompareVersions} variant="outline" size="sm">
            <Diff className="w-4 h-4 mr-2" />
            {isRTL ? 'השווה גרסאות' : 'Compare Versions'}
          </Button>
        )}
      </div>

      {/* Version List */}
      <Card>
        <CardHeader>
          <CardTitle>{isRTL ? 'גרסאות פרויקט' : 'Project Versions'}</CardTitle>
          <CardDescription>
            {isRTL 
              ? 'בחר עד שתי גרסאות להשוואה או גרסה אחת לשחזור' 
              : 'Select up to two versions to compare or one to restore'
            }
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-96">
            <div className="space-y-2">
              {sortedVersions.map((version) => {
                const isSelected = selectedVersions.includes(version.id);
                const isCurrent = version.version === currentVersion;
                const isExpanded = expandedVersions.has(version.id);
                
                return (
                  <div
                    key={version.id}
                    className={cn(
                      'border rounded-lg p-4 transition-colors',
                      isSelected && 'border-blue-400 bg-blue-400/10',
                      isCurrent && 'border-green-400 bg-green-400/10'
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleVersionSelect(version.id)}
                          disabled={selectedVersions.length >= 2 && !isSelected}
                          className="rounded"
                        />
                        
                        <div className="flex items-center gap-2">
                          <Badge variant={isCurrent ? 'default' : 'secondary'}>
                            v{version.version}
                          </Badge>
                          {isCurrent && (
                            <Badge variant="outline" className="text-green-400 border-green-400">
                              {isRTL ? 'נוכחי' : 'Current'}
                            </Badge>
                          )}
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <Avatar className="w-6 h-6">
                            <AvatarImage src={version.changedBy.avatar} />
                            <AvatarFallback className="text-xs">
                              {version.changedBy.name.charAt(0)}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-sm font-medium">{version.changedBy.name}</span>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">
                          {formatTimestamp(version.timestamp)}
                        </span>
                        
                        {!isCurrent && (
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <RotateCcw className="w-4 h-4" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>
                                  {isRTL ? 'שחזר גרסה' : 'Restore Version'}
                                </DialogTitle>
                                <DialogDescription>
                                  {isRTL 
                                    ? `האם אתה בטוח שברצונך לשחזר לגרסה ${version.version}? פעולה זו תיצור גרסה חדשה.`
                                    : `Are you sure you want to restore to version ${version.version}? This will create a new version.`
                                  }
                                </DialogDescription>
                              </DialogHeader>
                              <div className="flex gap-2 justify-end">
                                <DialogTrigger asChild>
                                  <Button variant="outline">
                                    {isRTL ? 'ביטול' : 'Cancel'}
                                  </Button>
                                </DialogTrigger>
                                <Button 
                                  onClick={() => handleRestoreVersion(version.id)}
                                  disabled={isRestoring}
                                >
                                  {isRestoring ? (isRTL ? 'משחזר...' : 'Restoring...') : (isRTL ? 'שחזר' : 'Restore')}
                                </Button>
                              </div>
                            </DialogContent>
                          </Dialog>
                        )}
                        
                        <Collapsible>
                          <CollapsibleTrigger asChild>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => toggleVersionExpanded(version.id)}
                            >
                              {isExpanded ? 
                                <ChevronDown className="w-4 h-4" /> : 
                                <ChevronRight className="w-4 h-4" />
                              }
                            </Button>
                          </CollapsibleTrigger>
                        </Collapsible>
                      </div>
                    </div>
                    
                    {version.changeDescription && (
                      <p className="mt-2 text-sm text-muted-foreground">
                        {version.changeDescription}
                      </p>
                    )}
                    
                    <Collapsible open={isExpanded}>
                      <CollapsibleContent className="mt-3 pt-3 border-t border-surface-200/50">
                        <div className="space-y-2">
                          <h4 className="text-sm font-medium">
                            {isRTL ? 'שינויים בגרסה זו:' : 'Changes in this version:'}
                          </h4>
                          {/* This would show specific changes - simplified for now */}
                          <div className="text-sm text-muted-foreground">
                            {isRTL ? 'פרטי השינויים יוצגו כאן' : 'Detailed changes would be shown here'}
                          </div>
                        </div>
                      </CollapsibleContent>
                    </Collapsible>
                  </div>
                );
              })}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Change Log */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="w-5 h-5" />
            {isRTL ? 'יומן שינויים' : 'Change Log'}
          </CardTitle>
          <CardDescription>
            {isRTL ? 'רשימה מפורטת של כל השינויים בפרויקט' : 'Detailed log of all project changes'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-64">
            <div className="space-y-4">
              {Object.entries(groupedChangeLog).map(([date, entries]) => (
                <div key={date} className="space-y-2">
                  <h4 className="text-sm font-semibold text-muted-foreground">
                    {new Date(date).toLocaleDateString(isRTL ? 'he-IL' : 'en-US', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </h4>
                  
                  <div className="space-y-1">
                    {entries.map((entry) => (
                      <div key={entry.id} className="flex items-center gap-3 p-2 rounded bg-surface-50/50">
                        {getActionIcon(entry.action)}
                        
                        <div className="flex items-center gap-2">
                          <Avatar className="w-5 h-5">
                            <AvatarImage src={entry.user.avatar} />
                            <AvatarFallback className="text-xs">
                              {entry.user.name.charAt(0)}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-sm font-medium">{entry.user.name}</span>
                        </div>
                        
                        <span className="text-sm text-muted-foreground">
                          {getActionText(entry.action, entry.field)}
                        </span>
                        
                        {entry.oldValue && entry.newValue && (
                          <span className="text-xs text-blue-400">
                            {entry.oldValue} → {entry.newValue}
                          </span>
                        )}
                        
                        <span className="text-xs text-muted-foreground ml-auto">
                          {entry.timestamp.toLocaleTimeString(isRTL ? 'he-IL' : 'en-US', {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}