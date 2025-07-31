import { useState } from 'react';
import { Clock, Mail, Calendar, X, Settings, Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/hooks/useTranslation';
import { useToast } from '@/hooks/use-toast';
import type { DateRange, ReportFilter, ScheduleOptions } from '@/types/reports';

interface ScheduleReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  filters: ReportFilter;
  dateRange: DateRange;
}

export default function ScheduleReportModal({ 
  isOpen, 
  onClose, 
  filters, 
  dateRange 
}: ScheduleReportModalProps) {
  const { t, isRTL } = useTranslation();
  const { toast } = useToast();
  
  const [scheduleOptions, setScheduleOptions] = useState<ScheduleOptions>({
    frequency: 'weekly',
    recipients: [],
    reportTypes: ['overview', 'status'],
    autoExport: true,
    format: 'pdf'
  });
  
  const [newRecipient, setNewRecipient] = useState('');
  const [isScheduling, setIsScheduling] = useState(false);

  const handleAddRecipient = () => {
    if (newRecipient && newRecipient.includes('@')) {
      setScheduleOptions(prev => ({
        ...prev,
        recipients: [...prev.recipients, newRecipient]
      }));
      setNewRecipient('');
    }
  };

  const handleRemoveRecipient = (email: string) => {
    setScheduleOptions(prev => ({
      ...prev,
      recipients: prev.recipients.filter(r => r !== email)
    }));
  };

  const handleSchedule = async () => {
    setIsScheduling(true);
    
    try {
      // Here you would integrate with your backend scheduling service
      // For demo purposes, we'll simulate the API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      toast({
        title: isRTL ? 'דוח נקבע בהצלחה' : 'Report scheduled successfully',
        description: isRTL ? 
          `דוח ${scheduleOptions.frequency} יישלח ל-${scheduleOptions.recipients.length} נמענים` :
          `${scheduleOptions.frequency} report will be sent to ${scheduleOptions.recipients.length} recipients`,
      });
      
      onClose();
    } catch (error) {
      toast({
        title: isRTL ? 'שגיאה בתזמון הדוח' : 'Error scheduling report',
        description: isRTL ? 
          'אירעה שגיאה בעת תזמון הדוח' :
          'An error occurred while scheduling the report',
        variant: 'destructive',
      });
    } finally {
      setIsScheduling(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" onClick={onClose}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      
      <Card className="relative w-full max-w-2xl bg-gradient-to-br from-surface-100/95 to-surface-200/95 backdrop-blur-xl border-surface-200/50 shadow-2xl m-4 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between p-6 border-b border-surface-200/50">
          <div className="flex items-center gap-3">
            <Clock className="w-6 h-6 text-blue-400" />
            <div>
              <h2 className="text-xl font-bold text-slate-100 font-rubik">
                {isRTL ? 'תזמן דוח אוטומטי' : 'Schedule Automated Report'}
              </h2>
              <p className="text-sm text-slate-400">
                {isRTL ? 
                  'הגדר דוחות תקופתיים שיישלחו אוטומטית' :
                  'Set up periodic reports to be sent automatically'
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
          {/* Schedule Frequency */}
          <div className="space-y-3">
            <label className="text-sm font-medium text-slate-300">
              {isRTL ? 'תדירות הדוח' : 'Report Frequency'}
            </label>
            <div className="grid grid-cols-3 gap-3">
              {[
                { value: 'daily', label: isRTL ? 'יומי' : 'Daily', icon: Calendar },
                { value: 'weekly', label: isRTL ? 'שבועי' : 'Weekly', icon: Calendar },
                { value: 'monthly', label: isRTL ? 'חודשי' : 'Monthly', icon: Calendar }
              ].map(freq => (
                <div 
                  key={freq.value}
                  className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                    scheduleOptions.frequency === freq.value 
                      ? 'border-blue-500 bg-blue-500/20' 
                      : 'border-surface-300/50 bg-surface-200/30 hover:bg-surface-200/40'
                  }`}
                  onClick={() => setScheduleOptions(prev => ({ ...prev, frequency: freq.value as any }))}
                >
                  <freq.icon className="w-6 h-6 text-blue-400 mx-auto mb-2" />
                  <p className="text-sm font-medium text-slate-200 text-center">
                    {freq.label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Recipients */}
          <div className="space-y-3">
            <label className="text-sm font-medium text-slate-300">
              {isRTL ? 'נמעני הדוח' : 'Report Recipients'}
            </label>
            
            <div className="flex gap-2">
              <Input
                type="email"
                placeholder={isRTL ? 'הכנס כתובת אימייל...' : 'Enter email address...'}
                value={newRecipient}
                onChange={(e) => setNewRecipient(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleAddRecipient()}
                className="bg-surface-200/50 border-surface-300/50 text-slate-200"
              />
              <Button
                onClick={handleAddRecipient}
                disabled={!newRecipient || !newRecipient.includes('@')}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                <Mail className="w-4 h-4 mr-2" />
                {isRTL ? 'הוסף' : 'Add'}
              </Button>
            </div>

            {scheduleOptions.recipients.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {scheduleOptions.recipients.map((email, index) => (
                  <Badge 
                    key={index}
                    className="bg-blue-500/20 text-blue-300 border-blue-500/30 hover:bg-blue-500/30 cursor-pointer"
                    onClick={() => handleRemoveRecipient(email)}
                  >
                    {email}
                    <X className="w-3 h-3 ml-1" />
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Report Types */}
          <div className="space-y-3">
            <label className="text-sm font-medium text-slate-300">
              {isRTL ? 'סוגי דוח' : 'Report Types'}
            </label>
            
            <div className="grid grid-cols-2 gap-3">
              {[
                { id: 'overview', label: isRTL ? 'סקירה כללית' : 'Overview' },
                { id: 'status', label: isRTL ? 'התפלגות סטטוס' : 'Status Distribution' },
                { id: 'progress', label: isRTL ? 'התקדמות חודשית' : 'Monthly Progress' },
                { id: 'resources', label: isRTL ? 'ניתוח משאבים' : 'Resource Analysis' },
                { id: 'timeline', label: isRTL ? 'לוח זמנים' : 'Timeline Overview' },
                { id: 'delayed', label: isRTL ? 'פרויקטים מתעכבים' : 'Delayed Projects' }
              ].map(reportType => (
                <div key={reportType.id} className="flex items-center space-x-2">
                  <Checkbox 
                    id={reportType.id}
                    checked={scheduleOptions.reportTypes.includes(reportType.id)}
                    onCheckedChange={(checked) => {
                      if (checked) {
                        setScheduleOptions(prev => ({ 
                          ...prev, 
                          reportTypes: [...prev.reportTypes, reportType.id]
                        }));
                      } else {
                        setScheduleOptions(prev => ({ 
                          ...prev, 
                          reportTypes: prev.reportTypes.filter(t => t !== reportType.id)
                        }));
                      }
                    }}
                  />
                  <label htmlFor={reportType.id} className="text-sm text-slate-300">
                    {reportType.label}
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* Export Settings */}
          <div className="space-y-4">
            <label className="text-sm font-medium text-slate-300">
              {isRTL ? 'הגדרות ייצוא' : 'Export Settings'}
            </label>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm text-slate-400">
                  {isRTL ? 'פורמט קובץ' : 'File Format'}
                </label>
                <Select 
                  value={scheduleOptions.format} 
                  onValueChange={(value: 'pdf' | 'excel') => 
                    setScheduleOptions(prev => ({ ...prev, format: value }))
                  }
                >
                  <SelectTrigger className="bg-surface-200/50 border-surface-300/50 text-slate-200">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-surface-200 border-surface-300">
                    <SelectItem value="pdf" className="text-slate-200">PDF</SelectItem>
                    <SelectItem value="excel" className="text-slate-200">Excel</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm text-slate-400">
                  {isRTL ? 'ייצוא אוטומטי' : 'Auto Export'}
                </label>
                <div className="flex items-center space-x-2 pt-2">
                  <Checkbox 
                    id="autoExport"
                    checked={scheduleOptions.autoExport}
                    onCheckedChange={(checked) => 
                      setScheduleOptions(prev => ({ ...prev, autoExport: Boolean(checked) }))
                    }
                  />
                  <label htmlFor="autoExport" className="text-sm text-slate-300">
                    {isRTL ? 'ייצא וישלח אוטומטית' : 'Auto export and send'}
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Current Filters Preview */}
          <div className="space-y-3 p-4 bg-surface-200/20 rounded-lg border border-surface-300/30">
            <div className="flex items-center gap-2 mb-3">
              <Settings className="w-4 h-4 text-slate-400" />
              <span className="text-sm font-medium text-slate-300">
                {isRTL ? 'מסננים נוכחיים' : 'Current Filters'}
              </span>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
              <div>
                <span className="text-slate-400">{isRTL ? 'סטטוס:' : 'Status:'}</span>
                <span className="text-slate-200 ml-1">
                  {filters.status === 'all' ? (isRTL ? 'הכל' : 'All') : filters.status}
                </span>
              </div>
              <div>
                <span className="text-slate-400">{isRTL ? 'צוות:' : 'Team:'}</span>
                <span className="text-slate-200 ml-1">
                  {filters.team === 'all' ? (isRTL ? 'הכל' : 'All') : filters.team}
                </span>
              </div>
              <div>
                <span className="text-slate-400">{isRTL ? 'עדיפות:' : 'Priority:'}</span>
                <span className="text-slate-200 ml-1">
                  {filters.priority === 'all' ? (isRTL ? 'הכל' : 'All') : filters.priority}
                </span>
              </div>
            </div>
          </div>

          {/* Next Send Preview */}
          {scheduleOptions.recipients.length > 0 && (
            <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Bell className="w-4 h-4 text-blue-400" />
                <span className="text-sm font-medium text-blue-300">
                  {isRTL ? 'דוח הבא יישלח' : 'Next Report Will Be Sent'}
                </span>
              </div>
              <p className="text-sm text-slate-300">
                {isRTL ? 
                  `דוח ${scheduleOptions.frequency} ב-${scheduleOptions.format.toUpperCase()} ל-${scheduleOptions.recipients.length} נמענים` :
                  `${scheduleOptions.frequency} report in ${scheduleOptions.format.toUpperCase()} to ${scheduleOptions.recipients.length} recipients`
                }
              </p>
            </div>
          )}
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
            onClick={handleSchedule}
            disabled={isScheduling || scheduleOptions.recipients.length === 0 || scheduleOptions.reportTypes.length === 0}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            {isScheduling ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                {isRTL ? 'מתזמן...' : 'Scheduling...'}
              </>
            ) : (
              <>
                <Clock className="w-4 h-4 mr-2" />
                {isRTL ? 'תזמן דוח' : 'Schedule Report'}
              </>
            )}
          </Button>
        </div>
      </Card>
    </div>
  );
}