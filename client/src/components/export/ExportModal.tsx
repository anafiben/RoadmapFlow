import { useState } from 'react';
import { X, Download, FileText, Database } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { useProjects } from '@/hooks/useProjects';
import { useTranslation } from '@/hooks/useTranslation';
import { useToast } from '@/hooks/use-toast';
import type { IProject } from '@/types';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type ExportFormat = 'json' | 'csv';

export default function ExportModal({ isOpen, onClose }: ExportModalProps) {
  const { filteredProjects } = useProjects();
  const { t, isRTL } = useTranslation();
  const { toast } = useToast();
  const [format, setFormat] = useState<ExportFormat>('json');
  const [isExporting, setIsExporting] = useState(false);
  const [progress, setProgress] = useState(0);

  const generateTimestamp = () => {
    const now = new Date();
    return now.toISOString().slice(0, 19).replace(/:/g, '-');
  };

  const exportToJSON = (projects: IProject[]) => {
    const exportData = {
      exportedAt: new Date().toISOString(),
      version: '1.0',
      projectCount: projects.length,
      projects: projects.map(project => ({
        ...project,
        createdAt: project.createdAt?.toISOString(),
        updatedAt: project.updatedAt?.toISOString(),
        startDate: project.startDate?.toISOString(),
        endDate: project.endDate?.toISOString(),
        tasks: project.tasks?.map(task => ({
          ...task,
          startDate: task.startDate?.toISOString(),
          endDate: task.endDate?.toISOString(),
        }))
      }))
    };
    
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { 
      type: 'application/json' 
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `roadmap-projects-${generateTimestamp()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const exportToCSV = (projects: IProject[]) => {
    const headers = [
      'REQ Number',
      'Title (Hebrew)',
      'Title (English)', 
      'Description (Hebrew)',
      'Description (English)',
      'Status',
      'Priority',
      'Progress',
      'Start Date',
      'End Date',
      'Tags',
      'Team Members',
      'Task Count',
      'Created At',
      'Updated At'
    ];

    const rows = projects.map(project => [
      project.reqNumber,
      project.title.hebrew,
      project.title.english,
      project.description.hebrew.replace(/\n/g, ' '),
      project.description.english.replace(/\n/g, ' '),
      project.status,
      project.priority || '',
      project.progress || 0,
      project.startDate?.toISOString().split('T')[0] || '',
      project.endDate?.toISOString().split('T')[0] || '',
      project.tags?.join(';') || '',
      project.teamMembers?.join(';') || '',
      project.tasks?.length || 0,
      project.createdAt?.toISOString() || '',
      project.updatedAt?.toISOString() || ''
    ]);

    const csvContent = [headers, ...rows]
      .map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `roadmap-projects-${generateTimestamp()}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExport = async () => {
    if (filteredProjects.length === 0) {
      toast({
        title: isRTL ? 'אין פרויקטים לייצוא' : 'No projects to export',
        description: isRTL ? 'לא נמצאו פרויקטים לפי הסינון הנוכחי' : 'No projects found with current filters',
        variant: 'destructive',
      });
      return;
    }

    setIsExporting(true);
    setProgress(0);

    try {
      // Simulate progress for better UX
      const progressInterval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return prev;
          }
          return prev + 10;
        });
      }, 100);

      // Small delay to show progress
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      if (format === 'json') {
        exportToJSON(filteredProjects);
      } else {
        exportToCSV(filteredProjects);
      }

      clearInterval(progressInterval);
      setProgress(100);

      toast({
        title: isRTL ? 'ייצוא הושלם בהצלחה' : 'Export completed successfully',
        description: isRTL ? 
          `יוצאו ${filteredProjects.length} פרויקטים בפורמט ${format.toUpperCase()}` :
          `Exported ${filteredProjects.length} projects in ${format.toUpperCase()} format`,
      });

      setTimeout(() => {
        onClose();
      }, 1500);

    } catch (error) {
      toast({
        title: isRTL ? 'שגיאה בייצוא' : 'Export error',
        description: isRTL ? 'אירעה שגיאה בעת ייצוא הפרויקטים' : 'An error occurred while exporting projects',
        variant: 'destructive',
      });
    } finally {
      setIsExporting(false);
      setProgress(0);
    }
  };

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={onClose}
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
            <div className="w-10 h-10 bg-blue-600/20 rounded-full flex items-center justify-center">
              <Download className="w-5 h-5 text-blue-400" />
            </div>
            <h2 className="text-xl font-bold text-slate-100 font-rubik">
              {isRTL ? 'ייצא פרויקטים' : 'Export Projects'}
            </h2>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="p-2 rounded-full bg-surface-200/50 hover:bg-surface-200/80 text-slate-400 hover:text-slate-200"
            onClick={onClose}
            disabled={isExporting}
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Export Info */}
          <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4">
            <div className="flex items-center gap-2 text-blue-400 text-sm font-medium mb-2">
              <Database className="w-4 h-4" />
              {isRTL ? 'מידע על הייצוא' : 'Export Info'}
            </div>
            <p className="text-slate-300 text-sm">
              {isRTL ? 
                `${filteredProjects.length} פרויקטים יוצאו (לפי הסינון הנוכחי)` :
                `${filteredProjects.length} projects will be exported (based on current filters)`
              }
            </p>
          </div>

          {/* Format Selection */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-200">
              {isRTL ? 'פורמט הייצוא' : 'Export Format'}
            </label>
            <Select value={format} onValueChange={(value: ExportFormat) => setFormat(value)} disabled={isExporting}>
              <SelectTrigger className="bg-surface-200/50 border-surface-300/50 text-slate-200">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-surface-200 border-surface-300">
                <SelectItem value="json" className="text-slate-200">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4" />
                    <div>
                      <div>JSON</div>
                      <div className="text-xs text-slate-400">
                        {isRTL ? 'מתאים לגיבוי מלא ויבוא' : 'Full backup and import compatible'}
                      </div>
                    </div>
                  </div>
                </SelectItem>
                <SelectItem value="csv" className="text-slate-200">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4" />
                    <div>
                      <div>CSV</div>
                      <div className="text-xs text-slate-400">
                        {isRTL ? 'מתאים לאקסל וגיליונות' : 'Excel and spreadsheet compatible'}
                      </div>
                    </div>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Progress */}
          {isExporting && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-300">
                  {isRTL ? 'מייצא...' : 'Exporting...'}
                </span>
                <span className="text-slate-400">{progress}%</span>
              </div>
              <Progress value={progress} className="h-2" />
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center gap-3 pt-2">
            <Button 
              onClick={handleExport}
              disabled={isExporting || filteredProjects.length === 0}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              {isExporting ? 
                (isRTL ? 'מייצא...' : 'Exporting...') : 
                (isRTL ? 'ייצא' : 'Export')
              }
            </Button>
            <Button 
              variant="outline" 
              onClick={onClose}
              disabled={isExporting}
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