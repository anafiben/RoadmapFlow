import { useState } from 'react';
import { CheckSquare, Square, Trash2, Archive, Share2, Tag, Filter, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useTranslation } from '@/hooks/useTranslation';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface BulkAction {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  action: (selectedIds: string[]) => Promise<void>;
  requiresConfirmation?: boolean;
  confirmationTitle?: string;
  confirmationMessage?: string;
  destructive?: boolean;
}

interface BulkOperationsProps {
  items: Array<{
    id: string;
    title: string;
    status: string;
    type: 'project' | 'task';
    [key: string]: any;
  }>;
  selectedIds: string[];
  onSelectionChange: (selectedIds: string[]) => void;
  onBulkAction: (action: string, selectedIds: string[], options?: any) => Promise<void>;
  availableActions?: string[];
  className?: string;
}

export default function BulkOperations({
  items,
  selectedIds,
  onSelectionChange,
  onBulkAction,
  availableActions = ['delete', 'archive', 'share', 'export', 'status', 'tags'],
  className
}: BulkOperationsProps) {
  const { isRTL, t } = useTranslation();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingProgress, setProcessingProgress] = useState(0);
  const [statusChange, setStatusChange] = useState('');
  const [newTags, setNewTags] = useState('');

  const bulkActions: BulkAction[] = [
    {
      id: 'delete',
      label: isRTL ? 'מחק' : 'Delete',
      icon: Trash2,
      action: async (ids) => onBulkAction('delete', ids),
      requiresConfirmation: true,
      confirmationTitle: isRTL ? 'מחק פריטים' : 'Delete Items',
      confirmationMessage: isRTL 
        ? `האם אתה בטוח שברצונך למחוק פריטים? פעולה זו לא ניתנת לביטול.`
        : `Are you sure you want to delete items? This action cannot be undone.`,
      destructive: true
    },
    {
      id: 'archive',
      label: isRTL ? 'העבר לארכיון' : 'Archive',
      icon: Archive,
      action: async (ids) => onBulkAction('archive', ids),
      requiresConfirmation: true,
      confirmationTitle: isRTL ? 'העבר לארכיון' : 'Archive Items',
      confirmationMessage: isRTL 
        ? `העבר פריטים לארכיון?`
        : `Archive items?`
    },
    {
      id: 'share',
      label: isRTL ? 'שתף' : 'Share',
      icon: Share2,
      action: async (ids) => onBulkAction('share', ids)
    },
    {
      id: 'export',
      label: isRTL ? 'ייצא' : 'Export',
      icon: Download,
      action: async (ids) => onBulkAction('export', ids)
    }
  ];

  const filteredActions = bulkActions.filter(action => 
    availableActions.includes(action.id)
  );

  const handleSelectAll = () => {
    if (selectedIds.length === items.length) {
      onSelectionChange([]);
    } else {
      onSelectionChange(items.map(item => item.id));
    }
  };

  const handleSelectItem = (itemId: string) => {
    if (selectedIds.includes(itemId)) {
      onSelectionChange(selectedIds.filter(id => id !== itemId));
    } else {
      onSelectionChange([...selectedIds, itemId]);
    }
  };

  const handleBulkAction = async (action: BulkAction, additionalOptions?: any) => {
    if (selectedIds.length === 0) return;

    setIsProcessing(true);
    setProcessingProgress(0);

    try {
      // Simulate progress updates
      const progressInterval = setInterval(() => {
        setProcessingProgress(prev => Math.min(prev + 10, 90));
      }, 200);

      await action.action(selectedIds);
      
      clearInterval(progressInterval);
      setProcessingProgress(100);

      toast({
        title: isRTL ? 'הפעולה הושלמה בהצלחה' : 'Operation completed successfully',
        description: isRTL 
          ? `${selectedIds.length} פריטים עובדו בהצלחה`
          : `${selectedIds.length} items processed successfully`,
      });

      // Clear selection after successful operation
      onSelectionChange([]);
    } catch (error) {
      toast({
        title: isRTL ? 'שגיאה' : 'Error',
        description: isRTL ? 'הפעולה נכשלה' : 'Operation failed',
        variant: 'destructive',
      });
    } finally {
      setIsProcessing(false);
      setProcessingProgress(0);
    }
  };

  const handleStatusChange = async () => {
    if (!statusChange || selectedIds.length === 0) return;
    await handleBulkAction({
      id: 'status',
      label: '',
      icon: Tag,
      action: async (ids) => onBulkAction('status', ids, { status: statusChange })
    });
    setStatusChange('');
  };

  const handleTagsChange = async () => {
    if (!newTags || selectedIds.length === 0) return;
    const tags = newTags.split(',').map(tag => tag.trim()).filter(Boolean);
    await handleBulkAction({
      id: 'tags',
      label: '',
      icon: Tag,
      action: async (ids) => onBulkAction('tags', ids, { tags })
    });
    setNewTags('');
  };

  const isAllSelected = selectedIds.length === items.length && items.length > 0;
  const isPartiallySelected = selectedIds.length > 0 && selectedIds.length < items.length;

  return (
    <div className={cn('space-y-4', className)}>
      {/* Selection Header */}
      <div className="flex items-center justify-between p-4 bg-surface-100/50 rounded-lg">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Checkbox
              checked={isAllSelected}
              onCheckedChange={handleSelectAll}
            />
            <span className="text-sm font-medium">
              {isAllSelected ? (
                isRTL ? 'בטל בחירה מהכל' : 'Deselect all'
              ) : (
                isRTL ? 'בחר הכל' : 'Select all'
              )}
            </span>
          </div>
          
          {selectedIds.length > 0 && (
            <Badge variant="secondary">
              {isRTL ? `${selectedIds.length} נבחרו` : `${selectedIds.length} selected`}
            </Badge>
          )}
        </div>

        {selectedIds.length > 0 && (
          <div className="flex items-center gap-2">
            {/* Quick Actions */}
            {filteredActions.map((action) => (
              action.requiresConfirmation ? (
                <Dialog key={action.id}>
                  <DialogTrigger asChild>
                    <Button
                      variant={action.destructive ? "destructive" : "outline"}
                      size="sm"
                      disabled={isProcessing}
                    >
                      <action.icon className="w-4 h-4 mr-1" />
                      {action.label}
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>{action.confirmationTitle}</DialogTitle>
                      <DialogDescription>
                        {action.confirmationMessage}
                      </DialogDescription>
                    </DialogHeader>
                    <div className="flex gap-2 justify-end">
                      <DialogTrigger asChild>
                        <Button variant="outline">
                          {isRTL ? 'ביטול' : 'Cancel'}
                        </Button>
                      </DialogTrigger>
                      <Button 
                        variant={action.destructive ? "destructive" : "default"}
                        onClick={() => handleBulkAction(action)}
                        disabled={isProcessing}
                      >
                        {action.label}
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              ) : (
                <Button
                  key={action.id}
                  variant="outline"
                  size="sm"
                  onClick={() => handleBulkAction(action)}
                  disabled={isProcessing}
                >
                  <action.icon className="w-4 h-4 mr-1" />
                  {action.label}
                </Button>
              )
            ))}
          </div>
        )}
      </div>

      {/* Advanced Bulk Operations */}
      {selectedIds.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              {isRTL ? 'פעולות מתקדמות' : 'Advanced Operations'}
            </CardTitle>
            <CardDescription>
              {isRTL 
                ? 'בצע פעולות מתקדמות על הפריטים הנבחרים'
                : 'Perform advanced operations on selected items'
              }
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Status Change */}
            {availableActions.includes('status') && (
              <div className="flex items-center gap-2">
                <Select value={statusChange} onValueChange={setStatusChange}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder={isRTL ? 'שנה סטטוס' : 'Change status'} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="planning">{isRTL ? 'תכנון' : 'Planning'}</SelectItem>
                    <SelectItem value="active">{isRTL ? 'פעיל' : 'Active'}</SelectItem>
                    <SelectItem value="on-hold">{isRTL ? 'במתנה' : 'On Hold'}</SelectItem>
                    <SelectItem value="completed">{isRTL ? 'הושלם' : 'Completed'}</SelectItem>
                    <SelectItem value="cancelled">{isRTL ? 'בוטל' : 'Cancelled'}</SelectItem>
                  </SelectContent>
                </Select>
                <Button 
                  onClick={handleStatusChange} 
                  disabled={!statusChange || isProcessing}
                  size="sm"
                >
                  {isRTL ? 'עדכן' : 'Update'}
                </Button>
              </div>
            )}

            {/* Tags Management */}
            {availableActions.includes('tags') && (
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder={isRTL ? 'הוסף תגיות (מופרדות בפסיקים)' : 'Add tags (comma separated)'}
                  value={newTags}
                  onChange={(e) => setNewTags(e.target.value)}
                  className="flex-1 px-3 py-2 text-sm border rounded-md bg-background"
                  disabled={isProcessing}
                />
                <Button 
                  onClick={handleTagsChange} 
                  disabled={!newTags || isProcessing}
                  size="sm"
                >
                  <Tag className="w-4 h-4 mr-1" />
                  {isRTL ? 'הוסף' : 'Add'}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Progress Indicator */}
      {isProcessing && (
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>{isRTL ? 'מעבד פריטים...' : 'Processing items...'}</span>
                <span>{processingProgress}%</span>
              </div>
              <Progress value={processingProgress} className="h-2" />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Items List with Selection */}
      <div className="space-y-2">
        {items.map((item) => (
          <div
            key={item.id}
            className={cn(
              'flex items-center gap-3 p-3 border rounded-lg cursor-pointer transition-colors',
              selectedIds.includes(item.id) && 'border-blue-400 bg-blue-400/10'
            )}
            onClick={() => handleSelectItem(item.id)}
          >
            <Checkbox
              checked={selectedIds.includes(item.id)}
              onCheckedChange={() => {}} // Handled by parent onClick
            />
            
            <div className="flex-1 min-w-0">
              <h4 className="font-medium text-sm truncate">{item.title}</h4>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="outline" className="text-xs">
                  {item.type === 'project' ? (isRTL ? 'פרויקט' : 'Project') : (isRTL ? 'משימה' : 'Task')}
                </Badge>
                <Badge variant="secondary" className="text-xs">
                  {item.status}
                </Badge>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}