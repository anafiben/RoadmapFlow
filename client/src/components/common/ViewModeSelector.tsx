import { Calendar, Grid, List, Maximize2, Minimize2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useProjects } from '@/hooks/useProjects';
import { useTranslation } from '@/hooks/useTranslation';

export type ViewMode = 'year' | 'quarter' | 'multi-year' | 'list';

interface ViewModeOption {
  value: ViewMode;
  label: { hebrew: string; english: string };
  icon: React.ReactNode;
  description: { hebrew: string; english: string };
}

const viewModeOptions: ViewModeOption[] = [
  {
    value: 'year',
    label: { hebrew: 'תצוגת שנה', english: 'Year View' },
    icon: <Calendar className="w-4 h-4" />,
    description: { hebrew: '12 חודשים בתצוגה אחת', english: '12 months in one view' }
  },
  {
    value: 'quarter',
    label: { hebrew: 'תצוגת רבעון', english: 'Quarter View' },
    icon: <Grid className="w-4 h-4" />,
    description: { hebrew: '3 חודשים בתצוגה מפורטת', english: '3 months in detailed view' }
  },
  {
    value: 'multi-year',
    label: { hebrew: 'תצוגת רב-שנתית', english: 'Multi-Year View' },
    icon: <Maximize2 className="w-4 h-4" />,
    description: { hebrew: '3 שנים בתצוגה כללית', english: '3 years in overview' }
  },
  {
    value: 'list',
    label: { hebrew: 'תצוגת רשימה', english: 'List View' },
    icon: <List className="w-4 h-4" />,
    description: { hebrew: 'טבלה מפורטת של פרויקטים', english: 'Detailed project table' }
  }
];

export default function ViewModeSelector() {
  const { viewMode, setViewMode, zoomLevel, setZoomLevel } = useProjects();
  const { t, isRTL } = useTranslation();

  const currentOption = viewModeOptions.find(option => option.value === viewMode);

  const handleZoomIn = () => {
    if (zoomLevel < 150) {
      setZoomLevel(zoomLevel + 25);
    }
  };

  const handleZoomOut = () => {
    if (zoomLevel > 50) {
      setZoomLevel(zoomLevel - 25);
    }
  };

  const resetZoom = () => {
    setZoomLevel(100);
  };

  return (
    <div className="flex items-center gap-3">
      {/* View Mode Selector */}
      <div className="flex items-center gap-2">
        <span className="text-sm text-slate-400 hidden sm:block">
          {isRTL ? 'תצוגה:' : 'View:'}
        </span>
        
        <Select value={viewMode} onValueChange={(value: ViewMode) => setViewMode(value)}>
          <SelectTrigger className="w-40 bg-surface-200/50 border-surface-300/50 text-slate-200">
            <div className="flex items-center gap-2">
              {currentOption?.icon}
              <SelectValue />
            </div>
          </SelectTrigger>
          <SelectContent className="bg-surface-200 border-surface-300">
            {viewModeOptions.map((option) => (
              <SelectItem key={option.value} value={option.value} className="text-slate-200">
                <div className="flex items-center gap-3">
                  {option.icon}
                  <div>
                    <div className="font-medium">
                      {isRTL ? option.label.hebrew : option.label.english}
                    </div>
                    <div className="text-xs text-slate-400">
                      {isRTL ? option.description.hebrew : option.description.english}
                    </div>
                  </div>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Zoom Controls - Only show for multi-year view */}
      {viewMode === 'multi-year' && (
        <div className="flex items-center gap-1 px-3 py-1 bg-surface-200/30 rounded-lg border border-surface-300/30">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleZoomOut}
            disabled={zoomLevel <= 50}
            className="p-1 h-auto text-slate-400 hover:text-slate-200 disabled:opacity-30"
            title={isRTL ? 'הקטן' : 'Zoom Out'}
          >
            <Minimize2 className="w-3 h-3" />
          </Button>
          
          <button
            onClick={resetZoom}
            className="px-2 py-1 text-xs text-slate-300 hover:text-slate-100 transition-colors min-w-[40px]"
            title={isRTL ? 'איפוס זום' : 'Reset Zoom'}
          >
            {zoomLevel}%
          </button>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={handleZoomIn}
            disabled={zoomLevel >= 150}
            className="p-1 h-auto text-slate-400 hover:text-slate-200 disabled:opacity-30"
            title={isRTL ? 'הגדל' : 'Zoom In'}
          >
            <Maximize2 className="w-3 h-3" />
          </Button>
        </div>
      )}

      {/* View Info */}
      <div className="hidden lg:flex items-center gap-2 px-3 py-1 bg-blue-500/10 border border-blue-500/20 rounded-lg">
        <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" />
        <span className="text-xs text-blue-300">
          {isRTL ? currentOption?.description.hebrew : currentOption?.description.english}
        </span>
      </div>
    </div>
  );
}