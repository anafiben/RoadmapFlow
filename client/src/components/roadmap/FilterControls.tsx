import { useState } from 'react';
import { Search, Filter, X, Download, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card } from '@/components/ui/card';
import { useProjects } from '@/hooks/useProjects';
import { useTranslation } from '@/hooks/useTranslation';
import { useModalStore } from '@/store/modalStore';
import { useDebounceCallback } from '@/hooks/useDebounce';
import { getStatusConfig } from '@/utils/statusConfig';
import SmartSearch from '@/components/search/SmartSearch';
import SearchResults from '@/components/search/SearchResults';
import type { Status, IProject } from '@/types';

const ALL_STATUSES: Status[] = ['completed', 'active', 'pending', 'planning', 'hold', 'delayed'];
const YEARS = [2024, 2025, 2026];

export default function FilterControls() {
  const { 
    filters, 
    setFilters, 
    clearFilters, 
    filteredProjects 
  } = useProjects();
  
  const { t, getMonths, isRTL } = useTranslation();
  const { openExportModal, openImportModal } = useModalStore();
  const months = getMonths().map((label, index) => ({ value: index, label }));
  
  // Smart search state
  const [searchResults, setSearchResults] = useState<IProject[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchHighlights, setSearchHighlights] = useState<Record<string, string[]>>({});
  const [showSearchResults, setShowSearchResults] = useState(false);

  // Debounced search to improve performance
  const debouncedSearch = useDebounceCallback((value: string) => {
    setFilters({ ...filters, search: value || null });
  }, 300);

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

  // Smart search handlers
  const handleSearchResults = (results: IProject[], query: string, highlights: Record<string, string[]>) => {
    setSearchResults(results);
    setSearchQuery(query);
    setSearchHighlights(highlights);
    setShowSearchResults(!!query && results.length > 0);
  };

  const handleQuickFilter = (filterType: string, value: any) => {
    switch (filterType) {
      case 'status':
        setFilters({ ...filters, status: value });
        break;
      case 'priority':
        // Add priority filter if needed
        break;
      case 'teamMember':
        // Add team member filter if needed
        break;
      default:
        break;
    }
    setShowSearchResults(false);
  };

  const handleProjectClick = (project: IProject) => {
    // Handle project click - could open project modal
    console.log('Project clicked:', project);
  };

  const hasActiveFilters = filters.status || filters.month !== null || filters.year || filters.search;

  return (
    <Card className="bg-surface-100/30 backdrop-blur rounded-xl p-6 border border-surface-200/50">
      <div className="flex items-center gap-4 mb-4">
        <div className="flex items-center gap-2">
          <Filter className="w-5 h-5 text-primary" />
          <h3 className="text-lg font-semibold text-slate-200 font-rubik">{t('filterAndSearch')}</h3>
        </div>
        
        {hasActiveFilters && (
          <Button 
            variant="outline" 
            size="sm" 
            onClick={clearFilters}
            className="gap-2 text-slate-300 border-slate-600 hover:bg-slate-700"
          >
            <X className="w-4 h-4" />
            {t('clearFilters')}
          </Button>
        )}
        
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={openExportModal}
            className="gap-2 text-slate-300 border-slate-600 hover:bg-slate-700"
          >
            <Download className="w-4 h-4" />
            {t('export')}
          </Button>
          
          <Button
            variant="outline"
            size="sm"
            onClick={openImportModal}
            className="gap-2 text-slate-300 border-slate-600 hover:bg-slate-700"
          >
            <Upload className="w-4 h-4" />
            {isRTL ? 'ייבא' : 'Import'}
          </Button>
        </div>
        
        <div className={`${isRTL ? 'mr-auto' : 'ml-auto'} text-sm text-slate-400`}>
          {filteredProjects.length} {t('projectsShown')}
        </div>
      </div>

      {/* Smart Search - Full width for better UX */}
      <div className="mb-6">
        <SmartSearch
          onSearchResults={handleSearchResults}
          onQuickFilter={handleQuickFilter}
          className="w-full"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">

        {/* Status Filter */}
        <Select value={filters.status || 'all'} onValueChange={handleStatusFilter}>
          <SelectTrigger className="bg-surface-200/50 border-surface-300/50 text-slate-200">
            <SelectValue placeholder={t('status')} />
          </SelectTrigger>
          <SelectContent className="bg-surface-200 border-surface-300">
            <SelectItem value="all" className="text-slate-200">{t('allStatuses')}</SelectItem>
            {ALL_STATUSES.map((status) => {
              const config = getStatusConfig(status);
              return (
                <SelectItem key={status} value={status} className="text-slate-200">
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: config.color }}
                    />
                    {isRTL ? config.label.hebrew : config.label.english}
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
            <SelectValue placeholder={t('month')} />
          </SelectTrigger>
          <SelectContent className="bg-surface-200 border-surface-300">
            <SelectItem value="all" className="text-slate-200">{t('allMonths')}</SelectItem>
            {months.map((month) => (
              <SelectItem key={month.value} value={month.value.toString()} className="text-slate-200">
                {month.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Year Filter */}
        <Select value={filters.year?.toString() || 'all'} onValueChange={handleYearFilter}>
          <SelectTrigger className="bg-surface-200/50 border-surface-300/50 text-slate-200">
            <SelectValue placeholder={t('year')} />
          </SelectTrigger>
          <SelectContent className="bg-surface-200 border-surface-300">
            <SelectItem value="all" className="text-slate-200">{t('allYears')}</SelectItem>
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
            {t('active')}
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => handleStatusFilter('completed')}
            className={`${filters.status === 'completed' ? 'bg-secondary/20 border-secondary' : ''} text-slate-300 border-slate-600 hover:bg-slate-700`}
          >
            {t('completed')}
          </Button>
        </div>
      </div>

      {/* Search Results Overlay */}
      {showSearchResults && (
        <div className="mt-6">
          <SearchResults
            results={searchResults}
            query={searchQuery}
            highlights={searchHighlights}
            onProjectClick={handleProjectClick}
            onQuickFilter={handleQuickFilter}
          />
        </div>
      )}
    </Card>
  );
}