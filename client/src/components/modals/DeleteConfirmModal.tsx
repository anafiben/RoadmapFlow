import { AlertTriangle, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/useTranslation';
import type { IProject } from '@/types';

interface DeleteConfirmModalProps {
  isOpen: boolean;
  project: IProject | null;
  onConfirm: () => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export default function DeleteConfirmModal({ 
  isOpen, 
  project, 
  onConfirm, 
  onCancel, 
  isLoading 
}: DeleteConfirmModalProps) {
  const { t, isRTL } = useTranslation();

  if (!isOpen || !project) return null;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={onCancel}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      
      {/* Modal */}
      <div 
        className="relative w-full max-w-md bg-gradient-to-br from-surface-100/95 to-surface-200/95 backdrop-blur-xl rounded-2xl border border-surface-200/50 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        style={{ direction: isRTL ? 'rtl' : 'ltr' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-surface-200/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-500/20 rounded-full flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-red-400" />
            </div>
            <h2 className="text-xl font-bold text-slate-100 font-rubik">
              {isRTL ? 'אישור מחיקה' : 'Confirm Delete'}
            </h2>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="p-2 rounded-full bg-surface-200/50 hover:bg-surface-200/80 text-slate-400 hover:text-slate-200"
            onClick={onCancel}
            disabled={isLoading}
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          <div className={`text-slate-300 ${isRTL ? 'text-right' : 'text-left'}`}>
            {isRTL ? (
              <>
                האם אתה בטוח שברצונך למחוק את הפרויקט <strong className="text-slate-100">{project.title.hebrew}</strong>?
                <br />
                <span className="text-sm text-slate-400 mt-2 block">
                  פעולה זו אינها ניתנת לביטול ותמחק את כל הנתונים הקשורים לפרויקט.
                </span>
              </>
            ) : (
              <>
                Are you sure you want to delete the project <strong className="text-slate-100">{project.title.english}</strong>?
                <br />
                <span className="text-sm text-slate-400 mt-2 block">
                  This action cannot be undone and will permanently delete all project data.
                </span>
              </>
            )}
          </div>

          <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3">
            <div className="flex items-center gap-2 text-red-400 text-sm">
              <AlertTriangle className="w-4 h-4" />
              <span className="font-medium">
                {isRTL ? 'אזהרה' : 'Warning'}
              </span>
            </div>
            <p className="text-red-300 text-sm mt-1">
              {isRTL ? 
                'כל המשימות, התגובות והנתונים הקשורים לפרויקט יימחקו לצמיתות.' :
                'All tasks, comments, and related data will be permanently deleted.'
              }
            </p>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3 pt-2">
            <Button 
              onClick={onConfirm}
              disabled={isLoading}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {isLoading ? 
                (isRTL ? 'מוחק...' : 'Deleting...') : 
                (isRTL ? 'מחק פרויקט' : 'Delete Project')
              }
            </Button>
            <Button 
              variant="outline" 
              onClick={onCancel}
              disabled={isLoading}
              className="border-slate-600 text-slate-300 hover:bg-slate-700"
            >
              {isRTL ? 'ביטול' : 'Cancel'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}