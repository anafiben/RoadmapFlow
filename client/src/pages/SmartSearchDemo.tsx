import { useState } from 'react';
import { Search, Sparkles, Filter, BookOpen, Zap } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import Header from '@/components/common/Header';
import SmartSearch from '@/components/search/SmartSearch';
import SearchResults from '@/components/search/SearchResults';
import { useTranslation } from '@/hooks/useTranslation';
import { IProject } from '@/types';

export default function SmartSearchDemo() {
  const { isRTL } = useTranslation();
  const [searchResults, setSearchResults] = useState<IProject[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchHighlights, setSearchHighlights] = useState<Record<string, string[]>>({});
  const [showResults, setShowResults] = useState(false);

  const handleSearchResults = (results: IProject[], query: string, highlights: Record<string, string[]>) => {
    setSearchResults(results);
    setSearchQuery(query);
    setSearchHighlights(highlights);
    setShowResults(!!query);
  };

  const handleQuickFilter = (filterType: string, value: any) => {
    console.log('Quick filter:', filterType, value);
  };

  const handleProjectClick = (project: IProject) => {
    console.log('Project clicked:', project);
  };

  const searchExamples = [
    {
      category: isRTL ? 'דפוסי חיפוש באנגלית' : 'English Search Patterns',
      patterns: [
        'delayed projects',
        'due this week', 
        'high priority active',
        'completed this month',
        'overdue',
        'planning phase'
      ]
    },
    {
      category: isRTL ? 'דפוסי חיפוש בעברית' : 'Hebrew Search Patterns',
      patterns: [
        'פרויקטים דחופים',
        'פרויקטים מתעכבים',
        'השבוע',
        'הושלמו החודש',
        'בתכנון',
        'פעילים'
      ]
    }
  ];

  const features = [
    {
      icon: <Search className="w-6 h-6 text-blue-400" />,
      title: isRTL ? 'זיהוי דפוסים חכם' : 'Smart Pattern Recognition',
      description: isRTL 
        ? 'מזהה דפוסי חיפוש מתקדמים בעברית ובאנגלית כמו "פרויקטים דחופים" או "due this week"'
        : 'Recognizes advanced search patterns in Hebrew and English like "urgent projects" or "פרויקטים דחופים"'
    },
    {
      icon: <Sparkles className="w-6 h-6 text-purple-400" />,
      title: isRTL ? 'הצעות חיפוש אוטומטיות' : 'Auto-suggestions',
      description: isRTL
        ? 'מציע השלמות חיפוש מבוססות על היסטוריה, פרויקטים קיימים וחיפושים שמורים'
        : 'Suggests completions based on history, existing projects, and saved searches'
    },
    {
      icon: <Filter className="w-6 h-6 text-green-400" />,
      title: isRTL ? 'סינון מתקדם' : 'Advanced Filtering',
      description: isRTL
        ? 'חיפוש מתקדם עם קריטריונים מרובים, טווחי תאריכים ותמיכה בביטויים רגולריים'
        : 'Advanced search with multiple criteria, date ranges, and regex support'
    },
    {
      icon: <Zap className="w-6 h-6 text-yellow-400" />,
      title: isRTL ? 'סינון מהיר' : 'Quick Filters',
      description: isRTL
        ? 'יצירת מסננים מהירים ישירות מתוצאות החיפוש'
        : 'Create quick filters directly from search results'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-dark">
      <Header />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <Card className="bg-surface-100/30 backdrop-blur rounded-xl p-6 border border-surface-200/50">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                <Search className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-slate-100 mb-2 font-rubik">
                  {isRTL ? 'חיפוש חכם מתקדם' : 'Advanced Smart Search'}
                </h1>
                <p className="text-slate-400 text-lg">
                  {isRTL 
                    ? 'חיפוש מתקדם עם זיהוי דפוסים, הצעות אוטומטיות והדגשת תוצאות'
                    : 'Advanced search with pattern recognition, auto-suggestions, and result highlighting'
                  }
                </p>
              </div>
            </div>
          </Card>
        </div>

        {/* Features Overview */}
        <div className="mb-8">
          <Card className="bg-surface-100/30 backdrop-blur rounded-xl border border-surface-200/50">
            <CardHeader>
              <CardTitle className="text-xl text-slate-200 flex items-center gap-2">
                <BookOpen className="w-6 h-6" />
                {isRTL ? 'תכונות מתקדמות' : 'Advanced Features'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {features.map((feature, index) => (
                  <div key={index} className="flex gap-4 p-4 bg-surface-200/20 rounded-lg">
                    <div className="flex-shrink-0">
                      {feature.icon}
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-200 mb-2">{feature.title}</h3>
                      <p className="text-sm text-slate-400">{feature.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search Examples */}
        <div className="mb-8">
          <Card className="bg-surface-100/30 backdrop-blur rounded-xl border border-surface-200/50">
            <CardHeader>
              <CardTitle className="text-xl text-slate-200">
                {isRTL ? 'דוגמאות חיפוש' : 'Search Examples'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {searchExamples.map((group, groupIndex) => (
                  <div key={groupIndex}>
                    <h3 className="text-lg font-semibold text-slate-300 mb-3">{group.category}</h3>
                    <div className="flex flex-wrap gap-2">
                      {group.patterns.map((pattern, index) => (
                        <Button
                          key={index}
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            // Simulate search with this pattern
                            const mockResults: IProject[] = []; // Would be populated with actual search
                            handleSearchResults(mockResults, pattern, {});
                          }}
                          className="text-xs px-3 py-1 h-auto bg-surface-200/30 border-surface-300/50 text-slate-300 hover:bg-surface-300/30"
                        >
                          {pattern}
                        </Button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Smart Search Component */}
        <div className="mb-8">
          <Card className="bg-surface-100/30 backdrop-blur rounded-xl border border-surface-200/50">
            <CardHeader>
              <CardTitle className="text-xl text-slate-200 flex items-center gap-2">
                <Sparkles className="w-6 h-6 text-purple-400" />
                {isRTL ? 'נסה את החיפוש החכם' : 'Try Smart Search'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <SmartSearch
                onSearchResults={handleSearchResults}
                onQuickFilter={handleQuickFilter}
                className="w-full"
              />
              
              {showResults && (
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
            </CardContent>
          </Card>
        </div>

        {/* Usage Instructions */}
        <div className="mb-8">
          <Card className="bg-surface-100/30 backdrop-blur rounded-xl border border-surface-200/50">
            <CardHeader>
              <CardTitle className="text-xl text-slate-200">
                {isRTL ? 'הוראות שימוש' : 'Usage Instructions'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4 text-slate-300">
                <div className="flex items-start gap-3">
                  <Badge className="bg-blue-500/20 text-blue-300 border-blue-500/30 mt-1">1</Badge>
                  <div>
                    <h4 className="font-semibold mb-1">
                      {isRTL ? 'חיפוש בסיסי' : 'Basic Search'}
                    </h4>
                    <p className="text-slate-400 text-sm">
                      {isRTL 
                        ? 'הקלד כל טקסט לחיפוש בכותרות, תיאורים או מספרי דרישות'
                        : 'Type any text to search in titles, descriptions, or requirement numbers'
                      }
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Badge className="bg-purple-500/20 text-purple-300 border-purple-500/30 mt-1">2</Badge>
                  <div>
                    <h4 className="font-semibold mb-1">
                      {isRTL ? 'דפוסי חיפוש' : 'Search Patterns'}
                    </h4>
                    <p className="text-slate-400 text-sm">
                      {isRTL 
                        ? 'השתמש בדפוסים כמו "פרויקטים דחופים" או "delayed projects" לחיפוש מתקדם'
                        : 'Use patterns like "urgent projects" or "פרויקטים דחופים" for advanced search'
                      }
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Badge className="bg-green-500/20 text-green-300 border-green-500/30 mt-1">3</Badge>
                  <div>
                    <h4 className="font-semibold mb-1">
                      {isRTL ? 'הצעות אוטומטיות' : 'Auto-suggestions'}
                    </h4>
                    <p className="text-slate-400 text-sm">
                      {isRTL 
                        ? 'צפה בהצעות חיפוש בזמן ההקלדה המבוססות על פרויקטים וחיפושים קודמים'
                        : 'View search suggestions while typing based on projects and previous searches'
                      }
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Badge className="bg-yellow-500/20 text-yellow-300 border-yellow-500/30 mt-1">4</Badge>
                  <div>
                    <h4 className="font-semibold mb-1">
                      {isRTL ? 'חיפוש מתקדם' : 'Advanced Search'}
                    </h4>
                    <p className="text-slate-400 text-sm">
                      {isRTL 
                        ? 'לחץ על כפתור המסנן לפתיחת החיפוש המתקדם עם קריטריונים מרובים'
                        : 'Click the filter button to open advanced search with multiple criteria'
                      }
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}