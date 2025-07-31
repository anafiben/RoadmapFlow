import { useState } from 'react';
import { Download, FileText, FileSpreadsheet, Image, X, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useTranslation } from '@/hooks/useTranslation';
import { useToast } from '@/hooks/use-toast';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import * as XLSX from 'xlsx';
import { format } from 'date-fns';
import type { IProject } from '@/types';
import type { DateRange, ExportOptions } from '@/types/reports';

interface ExportReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  projects: IProject[];
  reportType: string;
  dateRange: DateRange;
}

export default function ExportReportModal({ 
  isOpen, 
  onClose, 
  projects, 
  reportType, 
  dateRange 
}: ExportReportModalProps) {
  const { t, isRTL } = useTranslation();
  const { toast } = useToast();
  
  const [exportOptions, setExportOptions] = useState<ExportOptions>({
    format: 'pdf',
    includeCharts: true,
    includeData: true,
    reportSections: ['overview', 'status', 'progress']
  });
  
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    setIsExporting(true);
    
    try {
      switch (exportOptions.format) {
        case 'pdf':
          await exportToPDF();
          break;
        case 'excel':
          await exportToExcel();
          break;
        case 'csv':
          await exportToCSV();
          break;
      }
      
      toast({
        title: isRTL ? 'הדוח יוצא בהצלחה' : 'Report exported successfully',
        description: isRTL ? 
          `הדוח נשמר בפורמט ${exportOptions.format.toUpperCase()}` :
          `Report saved in ${exportOptions.format.toUpperCase()} format`,
      });
      
      onClose();
    } catch (error) {
      toast({
        title: isRTL ? 'שגיאה בייצוא הדוח' : 'Error exporting report',
        description: isRTL ? 
          'אירעה שגיאה בעת ייצוא הדוח' :
          'An error occurred while exporting the report',
        variant: 'destructive',
      });
    } finally {
      setIsExporting(false);
    }
  };

  const exportToPDF = async () => {
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    
    // Header
    pdf.setFontSize(20);
    pdf.text(isRTL ? 'דוח ניהול פרויקטים' : 'Project Management Report', pageWidth / 2, 20, { align: 'center' });
    
    pdf.setFontSize(12);
    pdf.text(
      `${format(dateRange.from, 'MMM dd, yyyy')} - ${format(dateRange.to, 'MMM dd, yyyy')}`,
      pageWidth / 2, 30, { align: 'center' }
    );

    let yPosition = 50;

    // Summary Statistics
    if (exportOptions.reportSections.includes('overview')) {
      pdf.setFontSize(16);
      pdf.text(isRTL ? 'סקירה כללית' : 'Overview', 20, yPosition);
      yPosition += 20;

      const stats = {
        total: projects.length,
        completed: projects.filter(p => p.status === 'completed').length,
        active: projects.filter(p => p.status === 'active').length,
        delayed: projects.filter(p => {
          if (!p.endDate || p.status === 'completed') return false;
          return new Date(p.endDate) < new Date();
        }).length
      };

      pdf.setFontSize(12);
      pdf.text(`${isRTL ? 'סה״כ פרויקטים:' : 'Total Projects:'} ${stats.total}`, 20, yPosition);
      yPosition += 10;
      pdf.text(`${isRTL ? 'הושלמו:' : 'Completed:'} ${stats.completed}`, 20, yPosition);
      yPosition += 10;
      pdf.text(`${isRTL ? 'פעילים:' : 'Active:'} ${stats.active}`, 20, yPosition);
      yPosition += 10;
      pdf.text(`${isRTL ? 'מתעכבים:' : 'Delayed:'} ${stats.delayed}`, 20, yPosition);
      yPosition += 20;
    }

    // Project Details
    if (exportOptions.includeData && exportOptions.reportSections.includes('status')) {
      pdf.setFontSize(16);
      pdf.text(isRTL ? 'פירוט פרויקטים' : 'Project Details', 20, yPosition);
      yPosition += 20;

      projects.slice(0, 10).forEach(project => {
        if (yPosition > pageHeight - 30) {
          pdf.addPage();
          yPosition = 20;
        }

        pdf.setFontSize(12);
        pdf.text(
          `${project.reqNumber}: ${isRTL ? project.title.hebrew : project.title.english}`,
          20, yPosition
        );
        yPosition += 10;
        
        pdf.setFontSize(10);
        pdf.text(`${isRTL ? 'סטטוס:' : 'Status:'} ${project.status}`, 25, yPosition);
        yPosition += 7;
        pdf.text(`${isRTL ? 'התקדמות:' : 'Progress:'} ${project.progress || 0}%`, 25, yPosition);
        yPosition += 7;
        
        if (project.startDate) {
          pdf.text(
            `${isRTL ? 'תאריך התחלה:' : 'Start Date:'} ${format(new Date(project.startDate), 'MMM dd, yyyy')}`,
            25, yPosition
          );
          yPosition += 7;
        }
        
        if (project.endDate) {
          pdf.text(
            `${isRTL ? 'תאריך סיום:' : 'End Date:'} ${format(new Date(project.endDate), 'MMM dd, yyyy')}`,
            25, yPosition
          );
          yPosition += 7;
        }
        
        yPosition += 10;
      });
    }

    // Charts (if enabled)
    if (exportOptions.includeCharts) {
      // This would require capturing chart elements as images
      // For now, we'll add a placeholder
      pdf.addPage();
      pdf.setFontSize(16);
      pdf.text(isRTL ? 'תרשימים וגרפים' : 'Charts and Graphs', 20, 20);
      pdf.setFontSize(12);
      pdf.text(isRTL ? 'התרשימים יתווספו בגרסה עתידית' : 'Charts will be added in future version', 20, 40);
    }

    // Save the PDF
    const fileName = `project-report-${format(new Date(), 'yyyy-MM-dd')}.pdf`;
    pdf.save(fileName);
  };

  const exportToExcel = async () => {
    const workbook = XLSX.utils.book_new();

    // Overview Sheet
    if (exportOptions.reportSections.includes('overview')) {
      const overviewData = [
        [isRTL ? 'מדד' : 'Metric', isRTL ? 'ערך' : 'Value'],
        [isRTL ? 'סה״כ פרויקטים' : 'Total Projects', projects.length],
        [isRTL ? 'הושלמו' : 'Completed', projects.filter(p => p.status === 'completed').length],
        [isRTL ? 'פעילים' : 'Active', projects.filter(p => p.status === 'active').length],
        [isRTL ? 'מתעכבים' : 'Delayed', projects.filter(p => {
          if (!p.endDate || p.status === 'completed') return false;
          return new Date(p.endDate) < new Date();
        }).length]
      ];

      const overviewSheet = XLSX.utils.aoa_to_sheet(overviewData);
      XLSX.utils.book_append_sheet(workbook, overviewSheet, isRTL ? 'סקירה' : 'Overview');
    }

    // Project Details Sheet
    if (exportOptions.includeData) {
      const projectData = [
        [
          isRTL ? 'מספר בקשה' : 'Request Number',
          isRTL ? 'שם הפרויקט' : 'Project Name',
          isRTL ? 'סטטוס' : 'Status',
          isRTL ? 'התקדמות' : 'Progress',
          isRTL ? 'עדיפות' : 'Priority',
          isRTL ? 'תאריך התחלה' : 'Start Date',
          isRTL ? 'תאריך סיום' : 'End Date',
          isRTL ? 'צוות' : 'Team Members'
        ],
        ...projects.map(project => [
          project.reqNumber,
          isRTL ? project.title.hebrew : project.title.english,
          project.status,
          project.progress || 0,
          project.priority || '',
          project.startDate ? format(new Date(project.startDate), 'yyyy-MM-dd') : '',
          project.endDate ? format(new Date(project.endDate), 'yyyy-MM-dd') : '',
          project.teamMembers?.join(', ') || ''
        ])
      ];

      const projectSheet = XLSX.utils.aoa_to_sheet(projectData);
      XLSX.utils.book_append_sheet(workbook, projectSheet, isRTL ? 'פרויקטים' : 'Projects');
    }

    // Status Summary Sheet
    if (exportOptions.reportSections.includes('status')) {
      const statusCounts = projects.reduce((acc, project) => {
        const status = project.status || 'planning';
        acc[status] = (acc[status] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      const statusData = [
        [isRTL ? 'סטטוס' : 'Status', isRTL ? 'כמות' : 'Count'],
        ...Object.entries(statusCounts).map(([status, count]) => [status, count])
      ];

      const statusSheet = XLSX.utils.aoa_to_sheet(statusData);
      XLSX.utils.book_append_sheet(workbook, statusSheet, isRTL ? 'סטטוס' : 'Status');
    }

    // Save the Excel file
    const fileName = `project-report-${format(new Date(), 'yyyy-MM-dd')}.xlsx`;
    XLSX.writeFile(workbook, fileName);
  };

  const exportToCSV = async () => {
    const csvData = [
      [
        'Request Number',
        'Project Name (Hebrew)',
        'Project Name (English)',
        'Status',
        'Progress',
        'Priority',
        'Start Date',
        'End Date',
        'Team Members'
      ],
      ...projects.map(project => [
        project.reqNumber,
        project.title.hebrew,
        project.title.english,
        project.status,
        project.progress || 0,
        project.priority || '',
        project.startDate ? format(new Date(project.startDate), 'yyyy-MM-dd') : '',
        project.endDate ? format(new Date(project.endDate), 'yyyy-MM-dd') : '',
        project.teamMembers?.join('; ') || ''
      ])
    ];

    const csv = csvData.map(row => 
      row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')
    ).join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `project-report-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" onClick={onClose}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      
      <Card className="relative w-full max-w-2xl bg-gradient-to-br from-surface-100/95 to-surface-200/95 backdrop-blur-xl border-surface-200/50 shadow-2xl m-4 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between p-6 border-b border-surface-200/50">
          <div className="flex items-center gap-3">
            <Download className="w-6 h-6 text-green-400" />
            <div>
              <h2 className="text-xl font-bold text-slate-100 font-rubik">
                {isRTL ? 'ייצא דוח' : 'Export Report'}
              </h2>
              <p className="text-sm text-slate-400">
                {isRTL ? 
                  `ייצא נתונים עבור ${projects.length} פרויקטים` :
                  `Export data for ${projects.length} projects`
                }
              </p>
            </div>
          </div>
          
          <Button
            variant="ghost"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200"
            size="sm"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        <div className="p-6 space-y-6">
          {/* Export Format */}
          <div className="space-y-3">
            <label className="text-sm font-medium text-slate-300">
              {isRTL ? 'פורמט ייצוא' : 'Export Format'}
            </label>
            <div className="grid grid-cols-3 gap-3">
              <div 
                className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                  exportOptions.format === 'pdf' 
                    ? 'border-green-500 bg-green-500/20' 
                    : 'border-surface-300/50 bg-surface-200/30 hover:bg-surface-200/40'
                }`}
                onClick={() => setExportOptions(prev => ({ ...prev, format: 'pdf' }))}
              >
                <FileText className="w-8 h-8 text-red-400 mx-auto mb-2" />
                <p className="text-sm font-medium text-slate-200 text-center">PDF</p>
                <p className="text-xs text-slate-400 text-center">
                  {isRTL ? 'עם תרשימים' : 'With charts'}
                </p>
              </div>

              <div 
                className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                  exportOptions.format === 'excel' 
                    ? 'border-green-500 bg-green-500/20' 
                    : 'border-surface-300/50 bg-surface-200/30 hover:bg-surface-200/40'
                }`}
                onClick={() => setExportOptions(prev => ({ ...prev, format: 'excel' }))}
              >
                <FileSpreadsheet className="w-8 h-8 text-green-400 mx-auto mb-2" />
                <p className="text-sm font-medium text-slate-200 text-center">Excel</p>
                <p className="text-xs text-slate-400 text-center">
                  {isRTL ? 'גיליונות מרובים' : 'Multiple sheets'}
                </p>
              </div>

              <div 
                className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                  exportOptions.format === 'csv' 
                    ? 'border-green-500 bg-green-500/20' 
                    : 'border-surface-300/50 bg-surface-200/30 hover:bg-surface-200/40'
                }`}
                onClick={() => setExportOptions(prev => ({ ...prev, format: 'csv' }))}
              >
                <FileText className="w-8 h-8 text-blue-400 mx-auto mb-2" />
                <p className="text-sm font-medium text-slate-200 text-center">CSV</p>
                <p className="text-xs text-slate-400 text-center">
                  {isRTL ? 'נתונים גולמיים' : 'Raw data'}
                </p>
              </div>
            </div>
          </div>

          {/* Export Options */}
          <div className="space-y-4">
            <label className="text-sm font-medium text-slate-300">
              {isRTL ? 'אפשרויות ייצוא' : 'Export Options'}
            </label>
            
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="includeCharts"
                  checked={exportOptions.includeCharts}
                  onCheckedChange={(checked) => 
                    setExportOptions(prev => ({ ...prev, includeCharts: Boolean(checked) }))
                  }
                  disabled={exportOptions.format === 'csv'}
                />
                <label htmlFor="includeCharts" className="text-sm text-slate-300">
                  {isRTL ? 'כלול תרשימים וגרפים' : 'Include charts and graphs'}
                </label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="includeData"
                  checked={exportOptions.includeData}
                  onCheckedChange={(checked) => 
                    setExportOptions(prev => ({ ...prev, includeData: Boolean(checked) }))
                  }
                />
                <label htmlFor="includeData" className="text-sm text-slate-300">
                  {isRTL ? 'כלול נתוני פרויקטים מפורטים' : 'Include detailed project data'}
                </label>
              </div>
            </div>
          </div>

          {/* Report Sections */}
          <div className="space-y-3">
            <label className="text-sm font-medium text-slate-300">
              {isRTL ? 'חלקי דוח' : 'Report Sections'}
            </label>
            
            <div className="grid grid-cols-2 gap-3">
              {[
                { id: 'overview', label: isRTL ? 'סקירה כללית' : 'Overview' },
                { id: 'status', label: isRTL ? 'התפלגות סטטוס' : 'Status Distribution' },
                { id: 'progress', label: isRTL ? 'התקדמות חודשית' : 'Monthly Progress' },
                { id: 'resources', label: isRTL ? 'ניתוח משאבים' : 'Resource Analysis' },
                { id: 'timeline', label: isRTL ? 'לוח זמנים' : 'Timeline' },
                { id: 'delayed', label: isRTL ? 'פרויקטים מתעכבים' : 'Delayed Projects' }
              ].map(section => (
                <div key={section.id} className="flex items-center space-x-2">
                  <Checkbox 
                    id={section.id}
                    checked={exportOptions.reportSections.includes(section.id)}
                    onCheckedChange={(checked) => {
                      if (checked) {
                        setExportOptions(prev => ({ 
                          ...prev, 
                          reportSections: [...prev.reportSections, section.id]
                        }));
                      } else {
                        setExportOptions(prev => ({ 
                          ...prev, 
                          reportSections: prev.reportSections.filter(s => s !== section.id)
                        }));
                      }
                    }}
                  />
                  <label htmlFor={section.id} className="text-sm text-slate-300">
                    {section.label}
                  </label>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 p-6 border-t border-surface-200/50">
          <Button
            variant="outline"
            onClick={onClose}
            className="border-slate-600 text-slate-300 hover:bg-slate-700"
          >
            {isRTL ? 'ביטול' : 'Cancel'}
          </Button>
          <Button
            onClick={handleExport}
            disabled={isExporting || exportOptions.reportSections.length === 0}
            className="bg-green-600 hover:bg-green-700 text-white"
          >
            {isExporting ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                {isRTL ? 'מייצא...' : 'Exporting...'}
              </>
            ) : (
              <>
                <Download className="w-4 h-4 mr-2" />
                {isRTL ? 'ייצא דוח' : 'Export Report'}
              </>
            )}
          </Button>
        </div>
      </Card>
    </div>
  );
}