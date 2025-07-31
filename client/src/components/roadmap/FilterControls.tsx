import { Search, Filter, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card } from '@/components/ui/card';
import { useProjects } from '@/hooks/useProjects';
import { getStatusConfig } from '@/utils/statusConfig';
import type { Status } from '@/types';

const ALL_STATUSES: Status[] = ['completed', 'active', 'pending', 'planning', 'hold', 'delayed'];

const MONTHS_HEBREW = [
  { value: 0, label: 'ינואר' },
  { value: 1, label: 'פברואר' },
  { value: 2, label: 'מרץ' },
  { value: 3, label: 'אפריל' },
  { value: 4, label: 'מאי' },
  { value: 5, label: 'יוני' },
  { value: 6, label: 'יולי' },
  { value: 7, label: 'אוגוסט' },
  { value: 8, label: 'ספטמבר' },
  { value: 9, label: 'אוקטובר' },
  { value: 10, label: 'נובמבר' },
  { value: 11, label: 'דצמבר' }
];

const YEARS = [2024, 2025, 2026];

export default function FilterControls() {
  const { 
    filters, 
    setFilters, 
    clearFilters, 
    filteredProjects 
  } = useProjects();

  const handleStatusFilter = (status: string) => {
    setFilters({
      ...filters,
      status: status === 'all' ? null : status as Status
    });
  };

  const handleMonthFilter = (month: string) => {
    setFilters({
      ...filters,
      month: month === 'all' ? null : parseInt(month)
    });
  };

  const handleYearFilter = (year: string) => {
    setFilters({
      ...filters,
      year: year === 'all' ? null : parseInt(year)
    });
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilters({
      ...filters,
      search: e.target.value
    });
  };

  const hasActiveFilters = filters.status || filters.month !== null || filters.year || filters.search;

  return (
    <Card className="bg-surface-100/30 backdrop-blur rounded-xl p-6 border border-surface-200/50">
      <div className="flex items-center gap-4 mb-4">
        <div className="flex items-center gap-2">
          <Filter className="w-5 h-5 text-primary" />
          <h3 className="text-lg font-semibold text-slate-200 font-rubik">סינון וחיפוש</h3>
        </div>
        
        {hasActiveFilters && (
          <Button 
            variant="outline" 
            size="sm" 
            onClick={clearFilters}
            className="gap-2 text-slate-300 border-slate-600 hover:bg-slate-700"
          >
            <X className="w-4 h-4" />
            נקה סינונים
          </Button>
        )}
        
        <div className="mr-auto text-sm text-slate-400">
          {filteredProjects.length} פרויקטים מוצגים
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Search Input */}
        <div className="relative">
          <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            placeholder="חיפוש פרויקטים..."
            value={filters.search || ''}
            onChange={handleSearchChange}
            className="pr-10 bg-surface-200/50 border-surface-300/50 text-slate-200 placeholder:text-slate-400"
          />
        </div>

        {/* Status Filter */}
        <Select value={filters.status || 'all'} onValueChange={handleStatusFilter}>
          <SelectTrigger className="bg-surface-200/50 border-surface-300/50 text-slate-200">
            <SelectValue placeholder="סטטוס" />
          </SelectTrigger>
          <SelectContent className="bg-surface-200 border-surface-300">
            <SelectItem value="all" className="text-slate-200">כל הסטטוסים</SelectItem>
            {ALL_STATUSES.map((status) => {
              const config = getStatusConfig(status);
              return (
                <SelectItem key={status} value={status} className="text-slate-200">
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: config.color }}
                    />
                    {config.label.hebrew}
                  </div>
                </SelectItem>
              );
            })}
          </SelectContent>
        </Select>

        {/* Month Filter */}
        <Select 
          value={filters.month !== null && filters.month !== undefined ? filters.month.toString() : 'all'} 
          onValueChange={handleMonthFilter}
        >
          <SelectTrigger className="bg-surface-200/50 border-surface-300/50 text-slate-200">
            <SelectValue placeholder="חודש" />
          </SelectTrigger>
          <SelectContent className="bg-surface-200 border-surface-300">
            <SelectItem value="all" className="text-slate-200">כל החודשים</SelectItem>
            {MONTHS_HEBREW.map((month) => (
              <SelectItem key={month.value} value={month.value.toString()} className="text-slate-200">
                {month.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Year Filter */}
        <Select value={filters.year?.toString() || 'all'} onValueChange={handleYearFilter}>
          <SelectTrigger className="bg-surface-200/50 border-surface-300/50 text-slate-200">
            <SelectValue placeholder="שנה" />
          </SelectTrigger>
          <SelectContent className="bg-surface-200 border-surface-300">
            <SelectItem value="all" className="text-slate-200">כל השנים</SelectItem>
            {YEARS.map((year) => (
              <SelectItem key={year} value={year.toString()} className="text-slate-200">
                {year}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Quick Actions */}
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => handleStatusFilter('active')}
            className={`${filters.status === 'active' ? 'bg-primary/20 border-primary' : ''} text-slate-300 border-slate-600 hover:bg-slate-700`}
          >
            פעילים
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => handleStatusFilter('completed')}
            className={`${filters.status === 'completed' ? 'bg-secondary/20 border-secondary' : ''} text-slate-300 border-slate-600 hover:bg-slate-700`}
          >
            הושלמו
          </Button>
        </div>
      </div>
    </Card>
  );
}