import { useState, useRef, useCallback } from 'react';
import { X, Upload, FileText, AlertTriangle, CheckCircle, Database } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { useProjects } from '@/hooks/useProjects';
import { useTranslation } from '@/hooks/useTranslation';
import { useToast } from '@/hooks/use-toast';
import type { IProject } from '@/types';

interface ImportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface ImportPreview {
  validProjects: IProject[];
  duplicates: IProject[];
  errors: string[];
  totalCount: number;
}

export default function ImportModal({ isOpen, onClose }: ImportModalProps) {
  const { addProject, projects } = useProjects();
  const { t, isRTL } = useTranslation();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [isDragOver, setIsDragOver] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const validateProject = (project: any): { isValid: boolean; errors: string[] } => {
    const errors: string[] = [];

    if (!project.reqNumber || typeof project.reqNumber !== 'string') {
      errors.push('Missing or invalid REQ number');
    } else if (!/^REQ\d{4}$/.test(project.reqNumber)) {
      errors.push('REQ number must be in format REQ0000');
    }

    if (!project.title || !project.title.hebrew || !project.title.english) {
      errors.push('Missing title (Hebrew and English required)');
    }

    if (!project.description || !project.description.hebrew || !project.description.english) {
      errors.push('Missing description (Hebrew and English required)');
    }

    if (!project.status || !['active', 'pending', 'planning', 'completed', 'hold', 'delayed'].includes(project.status)) {
      errors.push('Invalid or missing status');
    }

    return { isValid: errors.length === 0, errors };
  };

  const parseCSV = (csvText: string): any[] => {
    const lines = csvText.split('\n').filter(line => line.trim());
    if (lines.length < 2) return [];

    const headers = lines[0].split(',').map(h => h.replace(/"/g, '').trim());
    const projects = [];

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',').map(v => v.replace(/"/g, '').trim());
      if (values.length < headers.length) continue;

      const project = {
        id: crypto.randomUUID(),
        reqNumber: values[0],
        title: {
          hebrew: values[1],
          english: values[2]
        },
        description: {
          hebrew: values[3],
          english: values[4]
        },
        status: values[5],
        priority: values[6] || undefined,
        progress: parseInt(values[7]) || 0,
        startDate: values[8] ? new Date(values[8]) : undefined,
        endDate: values[9] ? new Date(values[9]) : undefined,
        tags: values[10] ? values[10].split(';').filter(Boolean) : [],
        teamMembers: values[11] ? values[11].split(';').filter(Boolean) : [],
        tasks: [],
        createdAt: new Date(),
        updatedAt: new Date()
      };

      projects.push(project);
    }

    return projects;
  };

  const processFile = async (file: File) => {
    setIsProcessing(true);
    setProgress(0);

    try {
      const text = await file.text();
      let importedProjects: any[] = [];

      if (file.name.endsWith('.json')) {
        const data = JSON.parse(text);
        importedProjects = data.projects || data;
        if (!Array.isArray(importedProjects)) {
          throw new Error('Invalid JSON format');
        }
      } else if (file.name.endsWith('.csv')) {
        importedProjects = parseCSV(text);
      } else {
        throw new Error('Unsupported file format');
      }

      // Process projects with progress updates
      const validProjects: IProject[] = [];
      const duplicates: IProject[] = [];
      const errors: string[] = [];
      const existingReqNumbers = new Set(projects.map(p => p.reqNumber));

      for (let i = 0; i < importedProjects.length; i++) {
        setProgress(Math.floor((i / importedProjects.length) * 100));
        
        const project = importedProjects[i];
        const validation = validateProject(project);

        if (!validation.isValid) {
          errors.push(`Row ${i + 1}: ${validation.errors.join(', ')}`);
          continue;
        }

        // Convert dates
        const processedProject: IProject = {
          ...project,
          id: crypto.randomUUID(),
          startDate: project.startDate ? new Date(project.startDate) : undefined,
          endDate: project.endDate ? new Date(project.endDate) : undefined,
          createdAt: project.createdAt ? new Date(project.createdAt) : new Date(),
          updatedAt: new Date(),
          tasks: project.tasks?.map((task: any) => ({
            ...task,
            startDate: task.startDate ? new Date(task.startDate) : undefined,
            endDate: task.endDate ? new Date(task.endDate) : undefined,
          })) || []
        };

        if (existingReqNumbers.has(project.reqNumber)) {
          duplicates.push(processedProject);
        } else {
          validProjects.push(processedProject);
        }
      }

      setProgress(100);
      setPreview({
        validProjects,
        duplicates,
        errors,
        totalCount: importedProjects.length
      });

    } catch (error) {
      toast({
        title: isRTL ? 'שגיאה בעיבוד הקובץ' : 'File processing error',
        description: isRTL ? 'הקובץ פגום או בפורמט לא נתמך' : 'File is corrupted or in unsupported format',
        variant: 'destructive',
      });
    } finally {
      setIsProcessing(false);
      setProgress(0);
    }
  };

  const handleFileSelect = (file: File) => {
    if (!file.name.endsWith('.json') && !file.name.endsWith('.csv')) {
      toast({
        title: isRTL ? 'פורמט קובץ לא נתמך' : 'Unsupported file format',
        description: isRTL ? 'אנא בחר קובץ JSON או CSV' : 'Please select a JSON or CSV file',
        variant: 'destructive',
      });
      return;
    }

    setSelectedFile(file);
    processFile(file);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const file = e.dataTransfer.files[0];
    if (file) {
      handleFileSelect(file);
    }
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleImport = async () => {
    if (!preview || preview.validProjects.length === 0) return;

    setIsImporting(true);
    setProgress(0);

    try {
      for (let i = 0; i < preview.validProjects.length; i++) {
        setProgress(Math.floor(((i + 1) / preview.validProjects.length) * 100));
        addProject(preview.validProjects[i]);
        // Small delay for better UX
        await new Promise(resolve => setTimeout(resolve, 50));
      }

      toast({
        title: isRTL ? 'ייבוא הושלם בהצלחה' : 'Import completed successfully',
        description: isRTL ? 
          `יובאו ${preview.validProjects.length} פרויקטים` :
          `Imported ${preview.validProjects.length} projects`,
      });

      onClose();
    } catch (error) {
      toast({
        title: isRTL ? 'שגיאה בייבוא' : 'Import error',
        description: isRTL ? 'אירעה שגיאה בעת ייבוא הפרויקטים' : 'An error occurred while importing projects',
        variant: 'destructive',
      });
    } finally {
      setIsImporting(false);
      setProgress(0);
    }
  };

  const resetImport = () => {
    setSelectedFile(null);
    setPreview(null);
    setProgress(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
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
        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-gradient-to-br from-surface-100/95 to-surface-200/95 backdrop-blur-xl rounded-2xl border border-surface-200/50 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        style={{ direction: isRTL ? 'rtl' : 'ltr' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-surface-200/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-600/20 rounded-full flex items-center justify-center">
              <Upload className="w-5 h-5 text-green-400" />
            </div>
            <h2 className="text-xl font-bold text-slate-100 font-rubik">
              {isRTL ? 'ייבא פרויקטים' : 'Import Projects'}
            </h2>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="p-2 rounded-full bg-surface-200/50 hover:bg-surface-200/80 text-slate-400 hover:text-slate-200"
            onClick={onClose}
            disabled={isProcessing || isImporting}
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {!selectedFile && (
            <>
              {/* Drag and Drop Zone */}
              <div
                className={`relative border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                  isDragOver 
                    ? 'border-green-400 bg-green-400/10' 
                    : 'border-slate-600 hover:border-slate-500'
                }`}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
              >
                <div className="flex flex-col items-center gap-4">
                  <div className="w-16 h-16 bg-green-600/20 rounded-full flex items-center justify-center">
                    <Upload className="w-8 h-8 text-green-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-slate-200 mb-2">
                      {isRTL ? 'גרור קובץ או לחץ לבחירה' : 'Drag & drop or click to select'}
                    </h3>
                    <p className="text-slate-400 text-sm">
                      {isRTL ? 'נתמכים: JSON, CSV (עד 10MB)' : 'Supports: JSON, CSV (up to 10MB)'}
                    </p>
                  </div>
                  <Button
                    onClick={() => fileInputRef.current?.click()}
                    className="bg-green-600 hover:bg-green-700 text-white"
                  >
                    {isRTL ? 'בחר קובץ' : 'Select File'}
                  </Button>
                </div>
                
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json,.csv"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleFileSelect(file);
                  }}
                />
              </div>

              {/* Format Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4">
                  <div className="flex items-center gap-2 text-blue-400 text-sm font-medium mb-2">
                    <FileText className="w-4 h-4" />
                    JSON
                  </div>
                  <p className="text-slate-300 text-sm">
                    {isRTL ? 
                      'ייבוא מלא עם כל הנתונים, כולל משימות ותאריכים' :
                      'Full import with all data including tasks and dates'
                    }
                  </p>
                </div>

                <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-4">
                  <div className="flex items-center gap-2 text-green-400 text-sm font-medium mb-2">
                    <FileText className="w-4 h-4" />
                    CSV
                  </div>
                  <p className="text-slate-300 text-sm">
                    {isRTL ? 
                      'ייבוא בסיסי של נתוני פרויקט עיקריים' :
                      'Basic import of main project data'
                    }
                  </p>
                </div>
              </div>
            </>
          )}

          {/* Processing */}
          {isProcessing && (
            <div className="space-y-4">
              <div className="flex items-center justify-center gap-3">
                <Database className="w-5 h-5 text-blue-400 animate-pulse" />
                <span className="text-slate-300">
                  {isRTL ? 'מעבד קובץ...' : 'Processing file...'}
                </span>
              </div>
              <Progress value={progress} className="h-2" />
            </div>
          )}

          {/* Preview */}
          {preview && !isProcessing && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-slate-200">
                  {isRTL ? 'תצוגה מקדימה' : 'Import Preview'}
                </h3>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={resetImport}
                  className="border-slate-600 text-slate-300 hover:bg-slate-700"
                >
                  {isRTL ? 'בחר קובץ אחר' : 'Select Different File'}
                </Button>
              </div>

              {/* Statistics */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-4">
                  <div className="flex items-center gap-2 text-green-400 text-sm font-medium mb-1">
                    <CheckCircle className="w-4 h-4" />
                    {isRTL ? 'תקינים' : 'Valid'}
                  </div>
                  <div className="text-2xl font-bold text-slate-200">
                    {preview.validProjects.length}
                  </div>
                </div>

                <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4">
                  <div className="flex items-center gap-2 text-yellow-400 text-sm font-medium mb-1">
                    <AlertTriangle className="w-4 h-4" />
                    {isRTL ? 'כפולים' : 'Duplicates'}
                  </div>
                  <div className="text-2xl font-bold text-slate-200">
                    {preview.duplicates.length}
                  </div>
                </div>

                <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4">
                  <div className="flex items-center gap-2 text-red-400 text-sm font-medium mb-1">
                    <X className="w-4 h-4" />
                    {isRTL ? 'שגיאות' : 'Errors'}
                  </div>
                  <div className="text-2xl font-bold text-slate-200">
                    {preview.errors.length}
                  </div>
                </div>
              </div>

              {/* Errors */}
              {preview.errors.length > 0 && (
                <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4">
                  <div className="flex items-center gap-2 text-red-400 text-sm font-medium mb-2">
                    <AlertTriangle className="w-4 h-4" />
                    {isRTL ? 'שגיאות בנתונים' : 'Data Errors'}
                  </div>
                  <div className="max-h-32 overflow-y-auto space-y-1">
                    {preview.errors.slice(0, 10).map((error, index) => (
                      <div key={index} className="text-red-300 text-xs">{error}</div>
                    ))}
                    {preview.errors.length > 10 && (
                      <div className="text-red-400 text-xs">
                        {isRTL ? `ועוד ${preview.errors.length - 10} שגיאות...` : `And ${preview.errors.length - 10} more errors...`}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Import Progress */}
              {isImporting && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-300">
                      {isRTL ? 'מייבא פרויקטים...' : 'Importing projects...'}
                    </span>
                    <span className="text-slate-400">{progress}%</span>
                  </div>
                  <Progress value={progress} className="h-2" />
                </div>
              )}

              {/* Actions */}
              <div className="flex items-center gap-3 pt-2">
                <Button 
                  onClick={handleImport}
                  disabled={isImporting || preview.validProjects.length === 0}
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white flex items-center gap-2"
                >
                  <Upload className="w-4 h-4" />
                  {isImporting ? 
                    (isRTL ? 'מייבא...' : 'Importing...') :
                    (isRTL ? `ייבא ${preview.validProjects.length} פרויקטים` : `Import ${preview.validProjects.length} Projects`)
                  }
                </Button>
                <Button 
                  variant="outline" 
                  onClick={onClose}
                  disabled={isImporting}
                  className="border-slate-600 text-slate-300 hover:bg-slate-700"
                >
                  {isRTL ? 'ביטול' : 'Cancel'}
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}