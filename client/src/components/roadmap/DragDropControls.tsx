import { Undo2, Redo2, X, CheckSquare, Keyboard, HelpCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useTranslation } from '@/hooks/useTranslation';
import { useDragAndDrop } from '@/hooks/useDragAndDrop';

export default function DragDropControls() {
  const { t, isRTL } = useTranslation();
  const {
    undo,
    redo,
    canUndo,
    canRedo,
    clearSelection,
    selectedCount
  } = useDragAndDrop();

  const shortcuts = [
    {
      key: 'Ctrl+Z',
      action: isRTL ? 'ביטול פעולה' : 'Undo last action',
      enabled: canUndo
    },
    {
      key: 'Ctrl+Y / Ctrl+Shift+Z',
      action: isRTL ? 'חזרה על פעולה' : 'Redo last action',
      enabled: canRedo
    },
    {
      key: 'Ctrl+Click',
      action: isRTL ? 'בחירה מרובה' : 'Multi-select tasks',
      enabled: true
    },
    {
      key: 'Escape',
      action: isRTL ? 'ביטול בחירה' : 'Clear selection',
      enabled: selectedCount > 0
    },
    {
      key: isRTL ? 'לחיצה ארוכה' : 'Long press',
      action: isRTL ? 'גרירה במובייל' : 'Drag on mobile',
      enabled: true
    }
  ];

  return (
    <div className="flex items-center justify-between bg-surface-100/20 border border-surface-200/50 rounded-lg p-4">
      <div className="flex items-center gap-3">
        {/* Undo/Redo buttons */}
        <div className="flex items-center gap-1 border-r border-surface-200/50 pr-3">
          <Button
            onClick={undo}
            disabled={!canUndo}
            variant="ghost"
            size="sm"
            className="text-slate-400 hover:text-slate-200 disabled:opacity-50"
            title={isRTL ? 'בטל (Ctrl+Z)' : 'Undo (Ctrl+Z)'}
          >
            <Undo2 className="w-4 h-4" />
          </Button>
          <Button
            onClick={redo}
            disabled={!canRedo}
            variant="ghost"
            size="sm"
            className="text-slate-400 hover:text-slate-200 disabled:opacity-50"
            title={isRTL ? 'חזור (Ctrl+Y)' : 'Redo (Ctrl+Y)'}
          >
            <Redo2 className="w-4 h-4" />
          </Button>
        </div>

        {/* Selection info */}
        {selectedCount > 0 && (
          <div className="flex items-center gap-2">
            <Badge className="bg-purple-500/20 text-purple-300 border-purple-500/30">
              <CheckSquare className="w-3 h-3 mr-1" />
              {selectedCount} {isRTL ? 'נבחרו' : 'selected'}
            </Badge>
            <Button
              onClick={clearSelection}
              variant="ghost"
              size="sm"
              className="text-slate-400 hover:text-slate-200"
              title={isRTL ? 'נקה בחירה (Esc)' : 'Clear selection (Esc)'}
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        )}

        {/* Keyboard shortcuts help */}
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="text-slate-400 hover:text-slate-200"
              title={isRTL ? 'קיצורי מקלדת' : 'Keyboard shortcuts'}
            >
              <Keyboard className="w-4 h-4" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-80 bg-surface-100 border-surface-200">
            <div className="space-y-3">
              <div className="flex items-center gap-2 mb-3">
                <HelpCircle className="w-4 h-4 text-blue-400" />
                <h4 className="font-medium text-slate-200">
                  {isRTL ? 'קיצורי מקלדת' : 'Keyboard Shortcuts'}
                </h4>
              </div>
              
              <div className="space-y-2">
                {shortcuts.map((shortcut, index) => (
                  <div 
                    key={index}
                    className={`flex items-center justify-between p-2 rounded ${
                      shortcut.enabled ? 'bg-surface-200/50' : 'bg-surface-200/20 opacity-50'
                    }`}
                  >
                    <span className="text-sm text-slate-300">
                      {shortcut.action}
                    </span>
                    <Badge 
                      variant="outline" 
                      className="font-mono text-xs border-slate-600 text-slate-400"
                    >
                      {shortcut.key}
                    </Badge>
                  </div>
                ))}
              </div>

              {/* Mobile instructions */}
              <div className="border-t border-surface-200/50 pt-3 mt-3">
                <p className="text-xs text-slate-400 text-center">
                  {isRTL ? 
                    'לחץ והחזק על משימה לגרירה במובייל' :
                    'Long press on tasks to drag on mobile'
                  }
                </p>
              </div>
            </div>
          </PopoverContent>
        </Popover>
      </div>

      {/* Instructions */}
      <div className="text-sm text-slate-400">
        {isRTL ? 
          'גרור משימות בין חודשים • Ctrl+לחיצה לבחירה מרובה' :
          'Drag tasks between months • Ctrl+click for multi-select'
        }
      </div>
    </div>
  );
}