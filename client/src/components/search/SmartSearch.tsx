import { useState, useRef, useEffect, useMemo } from 'react';
import { Search, Clock, Filter, Save, X, ChevronDown, Star } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { useTranslation } from '@/hooks/useTranslation';
import { useProjectStore } from '@/store/projectStore';
import { IProject } from '@/types';
import { cn } from '@/lib/utils';
import AdvancedSearchModal from './AdvancedSearchModal';
import { parseSearchQuery, SearchPattern, SearchSuggestion } from '@/utils/searchPatterns';

interface SmartSearchProps {
  onSearchResults: (results: IProject[], query: string, highlights: Record<string, string[]>) => void;
  onQuickFilter: (filterType: string, value: any) => void;
  className?: string;
}

const SEARCH_PATTERNS: SearchPattern[] = [
  // English patterns
  { pattern: 'delayed projects', type: 'status', value: 'delayed', description: 'Projects behind schedule' },
  { pattern: 'due this week', type: 'date', value: 'thisWeek', description: 'Projects due within 7 days' },
  { pattern: 'high priority active', type: 'combined', value: { priority: 'high', status: 'active' }, description: 'High priority active projects' },
  { pattern: 'completed this month', type: 'combined', value: { status: 'completed', date: 'thisMonth' }, description: 'Projects completed this month' },
  { pattern: 'overdue', type: 'date', value: 'overdue', description: 'Projects past their due date' },
  { pattern: 'planning phase', type: 'status', value: 'planning', description: 'Projects in planning phase' },
  
  // Hebrew patterns
  { pattern: 'פרויקטים דחופים', type: 'priority', value: 'high', description: 'פרויקטים בעדיפות גבוהה' },
  { pattern: 'פרויקטים מתעכבים', type: 'status', value: 'delayed', description: 'פרויקטים שמתעכבים מהלוח זמנים' },
  { pattern: 'השבוע', type: 'date', value: 'thisWeek', description: 'פרויקטים שמסתיימים השבוע' },
  { pattern: 'הושלמו החודש', type: 'combined', value: { status: 'completed', date: 'thisMonth' }, description: 'פרויקטים שהושלמו החודש' },
  { pattern: 'בתכנון', type: 'status', value: 'planning', description: 'פרויקטים בשלב התכנון' },
  { pattern: 'פעילים', type: 'status', value: 'active', description: 'פרויקטים פעילים' },
];

export default function SmartSearch({ onSearchResults, onQuickFilter, className }: SmartSearchProps) {
  const { t, isRTL } = useTranslation();
  const { projects } = useProjectStore();
  
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const [savedSearches, setSavedSearches] = useState<{ name: string; query: string; date: Date }[]>([]);
  const [showAdvancedSearch, setShowAdvancedSearch] = useState(false);
  const [isRegexMode, setIsRegexMode] = useState(false);
  
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  // Load search history and saved searches from localStorage
  useEffect(() => {
    const history = localStorage.getItem('search-history');
    const saved = localStorage.getItem('saved-searches');
    
    if (history) {
      setSearchHistory(JSON.parse(history));
    }
    if (saved) {
      setSavedSearches(JSON.parse(saved).map((s: any) => ({ ...s, date: new Date(s.date) })));
    }
  }, []);

  // Generate search suggestions based on current query
  const generateSuggestions = useMemo(() => {
    if (!query.trim()) return [];
    
    const queryLower = query.toLowerCase();
    const suggestions: SearchSuggestion[] = [];
    
    // Pattern-based suggestions
    SEARCH_PATTERNS.forEach(pattern => {
      if (pattern.pattern.toLowerCase().includes(queryLower) || 
          pattern.description.toLowerCase().includes(queryLower)) {
        suggestions.push({
          type: 'pattern',
          text: pattern.pattern,
          description: pattern.description,
          icon: '🔍',
          pattern
        });
      }
    });
    
    // Project-based suggestions
    projects.forEach(project => {
      const titleHe = project.title.hebrew.toLowerCase();
      const titleEn = project.title.english.toLowerCase();
      const reqNumber = project.reqNumber.toLowerCase();
      
      if (titleHe.includes(queryLower) || titleEn.includes(queryLower) || reqNumber.includes(queryLower)) {
        suggestions.push({
          type: 'project',
          text: isRTL ? project.title.hebrew : project.title.english,
          description: `${project.reqNumber} • ${project.status}`,
          icon: '📋',
          project
        });
      }
    });
    
    // History-based suggestions
    searchHistory.forEach(historyItem => {
      if (historyItem.toLowerCase().includes(queryLower) && historyItem !== query) {
        suggestions.push({
          type: 'history',
          text: historyItem,
          description: isRTL ? 'חיפוש קודם' : 'Previous search',
          icon: '🕒'
        });
      }
    });
    
    // Saved search suggestions
    savedSearches.forEach(saved => {
      if (saved.query.toLowerCase().includes(queryLower) || saved.name.toLowerCase().includes(queryLower)) {
        suggestions.push({
          type: 'saved',
          text: saved.name,
          description: saved.query,
          icon: '⭐'
        });
      }
    });
    
    return suggestions.slice(0, 8); // Limit to 8 suggestions
  }, [query, projects, searchHistory, savedSearches, isRTL]);

  useEffect(() => {
    setSuggestions(generateSuggestions);
    setShowSuggestions(generateSuggestions.length > 0 && query.length > 0);
  }, [generateSuggestions, query]);

  // Perform search with highlighting
  const performSearch = (searchQuery: string) => {
    if (!searchQuery.trim()) {
      onSearchResults([], '', {});
      return;
    }

    // Parse search query for patterns
    const parsedQuery = parseSearchQuery(searchQuery, SEARCH_PATTERNS);
    let results = [...projects];
    const highlights: Record<string, string[]> = {};

    // Apply pattern-based filters
    if (parsedQuery.patterns.length > 0) {
      parsedQuery.patterns.forEach(({ pattern }) => {
        results = applyPatternFilter(results, pattern);
      });
    }

    // Apply text search with highlighting
    if (parsedQuery.textQuery) {
      const searchTerms = parsedQuery.textQuery.split(' ').filter(term => term.length > 0);
      
      if (isRegexMode) {
        try {
          const regex = new RegExp(parsedQuery.textQuery, 'gi');
          results = results.filter(project => {
            const searchableText = [
              project.title.hebrew,
              project.title.english,
              project.description.hebrew,
              project.description.english,
              project.reqNumber
            ].join(' ');
            
            const matches = searchableText.match(regex);
            if (matches) {
              highlights[project.id] = matches;
              return true;
            }
            return false;
          });
        } catch (e) {
          // Invalid regex, fall back to normal search
          results = performTextSearch(results, searchTerms, highlights);
        }
      } else {
        results = performTextSearch(results, searchTerms, highlights);
      }
    }

    // Add to search history
    addToSearchHistory(searchQuery);
    
    onSearchResults(results, searchQuery, highlights);
  };

  const performTextSearch = (projects: IProject[], searchTerms: string[], highlights: Record<string, string[]>) => {
    return projects.filter(project => {
      const searchableFields = [
        project.title.hebrew,
        project.title.english,
        project.description.hebrew,
        project.description.english,
        project.reqNumber
      ];
      
      const projectHighlights: string[] = [];
      
      const matches = searchTerms.every(term => {
        const termLower = term.toLowerCase();
        return searchableFields.some(field => {
          if (field.toLowerCase().includes(termLower)) {
            // Add highlighted terms
            const regex = new RegExp(`(${term})`, 'gi');
            const fieldMatches = field.match(regex);
            if (fieldMatches) {
              projectHighlights.push(...fieldMatches);
            }
            return true;
          }
          return false;
        });
      });
      
      if (matches && projectHighlights.length > 0) {
        highlights[project.id] = projectHighlights;
      }
      
      return matches;
    });
  };

  const applyPatternFilter = (projects: IProject[], pattern: SearchPattern) => {
    const now = new Date();
    const thisWeekEnd = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const thisMonthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    switch (pattern.type) {
      case 'status':
        return projects.filter(p => p.status === pattern.value);
      
      case 'priority':
        return projects.filter(p => p.priority === pattern.value);
      
      case 'date':
        return projects.filter(p => {
          if (!p.endDate) return false;
          const endDate = new Date(p.endDate);
          
          switch (pattern.value) {
            case 'thisWeek':
              return endDate >= now && endDate <= thisWeekEnd;
            case 'thisMonth':
              return endDate >= thisMonthStart && endDate <= thisMonthEnd;
            case 'overdue':
              return endDate < now && p.status !== 'completed';
            default:
              return false;
          }
        });
      
      case 'combined':
        return projects.filter(p => {
          const conditions = pattern.value as Record<string, any>;
          return Object.entries(conditions).every(([key, value]) => {
            if (key === 'date') {
              if (!p.endDate) return false;
              const endDate = new Date(p.endDate);
              
              switch (value) {
                case 'thisMonth':
                  return endDate >= thisMonthStart && endDate <= thisMonthEnd;
                default:
                  return false;
              }
            }
            return (p as any)[key] === value;
          });
        });
      
      default:
        return projects;
    }
  };

  const addToSearchHistory = (searchQuery: string) => {
    const newHistory = [searchQuery, ...searchHistory.filter(h => h !== searchQuery)].slice(0, 10);
    setSearchHistory(newHistory);
    localStorage.setItem('search-history', JSON.stringify(newHistory));
  };

  const handleSuggestionClick = (suggestion: SearchSuggestion) => {
    let newQuery = '';
    
    switch (suggestion.type) {
      case 'pattern':
        newQuery = suggestion.pattern?.pattern || suggestion.text;
        break;
      case 'project':
        newQuery = suggestion.text;
        break;
      case 'history':
      case 'saved':
        newQuery = suggestion.type === 'saved' ? suggestion.description : suggestion.text;
        break;
    }
    
    setQuery(newQuery);
    setShowSuggestions(false);
    performSearch(newQuery);
  };

  const saveCurrentSearch = () => {
    if (!query.trim()) return;
    
    const name = prompt(isRTL ? 'שם החיפוש השמור:' : 'Save search as:');
    if (name) {
      const newSavedSearch = {
        name,
        query,
        date: new Date()
      };
      
      const newSavedSearches = [newSavedSearch, ...savedSearches].slice(0, 20);
      setSavedSearches(newSavedSearches);
      localStorage.setItem('saved-searches', JSON.stringify(newSavedSearches));
    }
  };

  const clearSearch = () => {
    setQuery('');
    setShowSuggestions(false);
    onSearchResults([], '', {});
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      performSearch(query);
      setShowSuggestions(false);
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
    }
  };

  // Quick filter buttons from common search patterns
  const quickFilters = [
    { label: isRTL ? 'דחופים' : 'Urgent', pattern: 'high priority active' },
    { label: isRTL ? 'השבוע' : 'This Week', pattern: 'due this week' },
    { label: isRTL ? 'מתעכבים' : 'Delayed', pattern: 'delayed projects' },
    { label: isRTL ? 'בתכנון' : 'Planning', pattern: 'planning phase' }
  ];

  return (
    <div className={cn('relative', className)}>
      {/* Search Input */}
      <div className="relative">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              onFocus={() => setShowSuggestions(generateSuggestions.length > 0)}
              placeholder={isRTL ? 'חיפוש חכם בפרויקטים...' : 'Smart search projects...'}
              className="pl-10 pr-10 bg-surface-200/50 border-surface-300/50 text-slate-200 placeholder:text-slate-400"
            />
            {query && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearSearch}
                className="absolute right-2 top-1/2 transform -translate-y-1/2 w-6 h-6 p-0 text-slate-400 hover:text-slate-200"
              >
                <X className="w-3 h-3" />
              </Button>
            )}
          </div>
          
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsRegexMode(!isRegexMode)}
              className={cn(
                'px-2 py-1 text-xs',
                isRegexMode ? 'bg-primary/20 text-primary border-primary/30' : ''
              )}
            >
              .*
            </Button>
            
            <Button
              variant="outline"
              size="sm"
              onClick={saveCurrentSearch}
              disabled={!query.trim()}
              className="px-2 py-1"
            >
              <Save className="w-3 h-3" />
            </Button>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowAdvancedSearch(true)}
            >
              <Filter className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Search Suggestions */}
        {showSuggestions && suggestions.length > 0 && (
          <Card className="absolute top-full left-0 right-0 mt-1 z-50 bg-surface-100 border-surface-200 shadow-xl">
            <CardContent className="p-2">
              <div className="space-y-1">
                {suggestions.map((suggestion, index) => (
                  <button
                    key={index}
                    onClick={() => handleSuggestionClick(suggestion)}
                    className="w-full flex items-center gap-3 p-2 text-left hover:bg-surface-200/50 rounded text-sm transition-colors"
                  >
                    <span className="text-lg">{suggestion.icon}</span>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-slate-200 truncate">
                        {suggestion.text}
                      </div>
                      <div className="text-xs text-slate-400 truncate">
                        {suggestion.description}
                      </div>
                    </div>
                    {suggestion.type === 'saved' && (
                      <Star className="w-3 h-3 text-yellow-400" />
                    )}
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Quick Filters */}
      <div className="flex flex-wrap gap-2 mt-3">
        {quickFilters.map((filter, index) => (
          <Button
            key={index}
            variant="outline"
            size="sm"
            onClick={() => {
              setQuery(filter.pattern);
              performSearch(filter.pattern);
            }}
            className="text-xs px-2 py-1 h-auto"
          >
            {filter.label}
          </Button>
        ))}
      </div>

      {/* Advanced Search Modal */}
      <AdvancedSearchModal
        isOpen={showAdvancedSearch}
        onClose={() => setShowAdvancedSearch(false)}
        onSearch={(searchConfig) => {
          // Handle advanced search
          console.log('Advanced search:', searchConfig);
          setShowAdvancedSearch(false);
        }}
        savedSearches={savedSearches}
        onSaveSearch={(name, config) => {
          const newSavedSearch = {
            name,
            query: JSON.stringify(config),
            date: new Date()
          };
          
          const newSavedSearches = [newSavedSearch, ...savedSearches].slice(0, 20);
          setSavedSearches(newSavedSearches);
          localStorage.setItem('saved-searches', JSON.stringify(newSavedSearches));
        }}
      />
    </div>
  );
}