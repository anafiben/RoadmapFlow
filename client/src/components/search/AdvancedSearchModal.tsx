import { useState, useEffect } from 'react';
import { Search, Calendar, Filter, Save, X, Plus, Minus, Star, Trash2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useTranslation } from '@/hooks/useTranslation';
import { Status, Priority } from '@/types';

interface SearchCriteria {
  field: string;
  operator: string;
  value: string;
}

interface AdvancedSearchConfig {
  criteria: SearchCriteria[];
  textQuery: string;
  regexEnabled: boolean;
  caseSensitive: boolean;
  wholeWord: boolean;
  dateRange: {
    startDate?: string;
    endDate?: string;
    field: 'startDate' | 'endDate' | 'updatedAt' | 'createdAt';
  };
  status?: Status[];
  priority?: Priority[];
  teamMembers?: string[];
  tags?: string[];
}

interface SavedSearch {
  name: string;
  query: string;
  date: Date;
}

interface AdvancedSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSearch: (config: AdvancedSearchConfig) => void;
  savedSearches: SavedSearch[];
  onSaveSearch: (name: string, config: AdvancedSearchConfig) => void;
}

const SEARCH_FIELDS = [
  { value: 'title.hebrew', label: { hebrew: 'כותרת עברית', english: 'Hebrew Title' } },
  { value: 'title.english', label: { hebrew: 'כותרת אנגלית', english: 'English Title' } },
  { value: 'description.hebrew', label: { hebrew: 'תיאור עברית', english: 'Hebrew Description' } },
  { value: 'description.english', label: { hebrew: 'תיאור אנגלית', english: 'English Description' } },
  { value: 'reqNumber', label: { hebrew: 'מספר דרישה', english: 'Requirement Number' } },
  { value: 'status', label: { hebrew: 'סטטוס', english: 'Status' } },
  { value: 'priority', label: { hebrew: 'עדיפות', english: 'Priority' } },
  { value: 'teamMembers', label: { hebrew: 'חברי צוות', english: 'Team Members' } },
  { value: 'tags', label: { hebrew: 'תגיות', english: 'Tags' } }
];

const OPERATORS = [
  { value: 'contains', label: { hebrew: 'מכיל', english: 'Contains' } },
  { value: 'equals', label: { hebrew: 'שווה ל', english: 'Equals' } },
  { value: 'startsWith', label: { hebrew: 'מתחיל ב', english: 'Starts with' } },
  { value: 'endsWith', label: { hebrew: 'נגמר ב', english: 'Ends with' } },
  { value: 'regex', label: { hebrew: 'ביטוי רגולרי', english: 'Regex' } },
  { value: 'not', label: { hebrew: 'לא מכיל', english: 'Does not contain' } }
];

const STATUS_OPTIONS: Status[] = ['planning', 'active', 'pending', 'completed', 'hold', 'delayed'];
const PRIORITY_OPTIONS: Priority[] = ['low', 'medium', 'high'];

export default function AdvancedSearchModal({ 
  isOpen, 
  onClose, 
  onSearch, 
  savedSearches, 
  onSaveSearch 
}: AdvancedSearchModalProps) {
  const { t, isRTL } = useTranslation();
  
  const [config, setConfig] = useState<AdvancedSearchConfig>({
    criteria: [{ field: 'title.hebrew', operator: 'contains', value: '' }],
    textQuery: '',
    regexEnabled: false,
    caseSensitive: false,
    wholeWord: false,
    dateRange: {
      field: 'startDate'
    },
    status: [],
    priority: [],
    teamMembers: [],
    tags: []
  });

  const [activeTab, setActiveTab] = useState('criteria');
  const [saveName, setSaveName] = useState('');

  const addCriteria = () => {
    setConfig(prev => ({
      ...prev,
      criteria: [...prev.criteria, { field: 'title.hebrew', operator: 'contains', value: '' }]
    }));
  };

  const removeCriteria = (index: number) => {
    setConfig(prev => ({
      ...prev,
      criteria: prev.criteria.filter((_, i) => i !== index)
    }));
  };

  const updateCriteria = (index: number, updates: Partial<SearchCriteria>) => {
    setConfig(prev => ({
      ...prev,
      criteria: prev.criteria.map((criteria, i) => 
        i === index ? { ...criteria, ...updates } : criteria
      )
    }));
  };

  const updateConfig = (updates: Partial<AdvancedSearchConfig>) => {
    setConfig(prev => ({ ...prev, ...updates }));
  };

  const handleSearch = () => {
    onSearch(config);
  };

  const handleSaveSearch = () => {
    if (saveName.trim()) {
      onSaveSearch(saveName, config);
      setSaveName('');
    }
  };

  const loadSavedSearch = (savedSearch: SavedSearch) => {
    try {
      const loadedConfig = JSON.parse(savedSearch.query) as AdvancedSearchConfig;
      setConfig(loadedConfig);
    } catch (e) {
      // Handle legacy saved searches that might just be text queries
      setConfig(prev => ({ ...prev, textQuery: savedSearch.query }));
    }
  };

  const resetForm = () => {
    setConfig({
      criteria: [{ field: 'title.hebrew', operator: 'contains', value: '' }],
      textQuery: '',
      regexEnabled: false,
      caseSensitive: false,
      wholeWord: false,
      dateRange: {
        field: 'startDate'
      },
      status: [],
      priority: [],
      teamMembers: [],
      tags: []
    });
    setSaveName('');
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-surface-100 border-surface-200 max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl text-slate-200 flex items-center gap-2">
            <Search className="w-5 h-5" />
            {isRTL ? 'חיפוש מתקדם' : 'Advanced Search'}
          </DialogTitle>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3 bg-surface-200/30">
            <TabsTrigger value="criteria" className="data-[state=active]:bg-surface-300">
              {isRTL ? 'קריטריונים' : 'Criteria'}
            </TabsTrigger>
            <TabsTrigger value="filters" className="data-[state=active]:bg-surface-300">
              {isRTL ? 'מסננים' : 'Filters'}
            </TabsTrigger>
            <TabsTrigger value="saved" className="data-[state=active]:bg-surface-300">
              {isRTL ? 'חיפושים שמורים' : 'Saved Searches'}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="criteria" className="space-y-6 mt-4">
            {/* Text Query */}
            <div className="space-y-2">
              <Label className="text-slate-300">{isRTL ? 'חיפוש טקסט חופשי' : 'Free Text Search'}</Label>
              <Textarea
                value={config.textQuery}
                onChange={(e) => updateConfig({ textQuery: e.target.value })}
                placeholder={isRTL ? 'הזן טקסט לחיפוש...' : 'Enter text to search...'}
                className="bg-surface-200 border-surface-300 text-slate-200"
                rows={3}
              />
              
              <div className="flex flex-wrap gap-4 mt-2">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="regex"
                    checked={config.regexEnabled}
                    onCheckedChange={(checked) => updateConfig({ regexEnabled: !!checked })}
                  />
                  <Label htmlFor="regex" className="text-sm text-slate-300">
                    {isRTL ? 'ביטוי רגולרי' : 'Regex'}
                  </Label>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="caseSensitive"
                    checked={config.caseSensitive}
                    onCheckedChange={(checked) => updateConfig({ caseSensitive: !!checked })}
                  />
                  <Label htmlFor="caseSensitive" className="text-sm text-slate-300">
                    {isRTL ? 'רגיש לאותיות גדולות/קטנות' : 'Case Sensitive'}
                  </Label>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="wholeWord"
                    checked={config.wholeWord}
                    onCheckedChange={(checked) => updateConfig({ wholeWord: !!checked })}
                  />
                  <Label htmlFor="wholeWord" className="text-sm text-slate-300">
                    {isRTL ? 'מילה שלמה בלבד' : 'Whole Word Only'}
                  </Label>
                </div>
              </div>
            </div>

            {/* Field-based Criteria */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="text-slate-300">{isRTL ? 'קריטריוני חיפוש' : 'Search Criteria'}</Label>
                <Button variant="outline" size="sm" onClick={addCriteria}>
                  <Plus className="w-4 h-4 mr-1" />
                  {isRTL ? 'הוסף קריטריון' : 'Add Criteria'}
                </Button>
              </div>

              {config.criteria.map((criteria, index) => (
                <Card key={index} className="bg-surface-200/30 border-surface-300/50">
                  <CardContent className="pt-4">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                      <div>
                        <Label className="text-xs text-slate-400">{isRTL ? 'שדה' : 'Field'}</Label>
                        <Select
                          value={criteria.field}
                          onValueChange={(value) => updateCriteria(index, { field: value })}
                        >
                          <SelectTrigger className="bg-surface-200 border-surface-300 text-slate-200">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="bg-surface-200 border-surface-300">
                            {SEARCH_FIELDS.map(field => (
                              <SelectItem key={field.value} value={field.value} className="text-slate-200">
                                {isRTL ? field.label.hebrew : field.label.english}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label className="text-xs text-slate-400">{isRTL ? 'אופרטור' : 'Operator'}</Label>
                        <Select
                          value={criteria.operator}
                          onValueChange={(value) => updateCriteria(index, { operator: value })}
                        >
                          <SelectTrigger className="bg-surface-200 border-surface-300 text-slate-200">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="bg-surface-200 border-surface-300">
                            {OPERATORS.map(op => (
                              <SelectItem key={op.value} value={op.value} className="text-slate-200">
                                {isRTL ? op.label.hebrew : op.label.english}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label className="text-xs text-slate-400">{isRTL ? 'ערך' : 'Value'}</Label>
                        <Input
                          value={criteria.value}
                          onChange={(e) => updateCriteria(index, { value: e.target.value })}
                          className="bg-surface-200 border-surface-300 text-slate-200"
                          placeholder={isRTL ? 'הזן ערך...' : 'Enter value...'}
                        />
                      </div>

                      <div className="flex items-end">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => removeCriteria(index)}
                          disabled={config.criteria.length === 1}
                        >
                          <Minus className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="filters" className="space-y-6 mt-4">
            {/* Date Range */}
            <Card className="bg-surface-200/30 border-surface-300/50">
              <CardHeader>
                <CardTitle className="text-lg text-slate-200 flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  {isRTL ? 'טווח תאריכים' : 'Date Range'}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label className="text-slate-300">{isRTL ? 'שדה תאריך' : 'Date Field'}</Label>
                  <Select
                    value={config.dateRange.field}
                    onValueChange={(value: any) => updateConfig({ 
                      dateRange: { ...config.dateRange, field: value }
                    })}
                  >
                    <SelectTrigger className="bg-surface-200 border-surface-300 text-slate-200">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-surface-200 border-surface-300">
                      <SelectItem value="startDate" className="text-slate-200">
                        {isRTL ? 'תאריך התחלה' : 'Start Date'}
                      </SelectItem>
                      <SelectItem value="endDate" className="text-slate-200">
                        {isRTL ? 'תאריך סיום' : 'End Date'}
                      </SelectItem>
                      <SelectItem value="createdAt" className="text-slate-200">
                        {isRTL ? 'תאריך יצירה' : 'Created Date'}
                      </SelectItem>
                      <SelectItem value="updatedAt" className="text-slate-200">
                        {isRTL ? 'תאריך עדכון' : 'Updated Date'}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-slate-300">{isRTL ? 'מתאריך' : 'From Date'}</Label>
                    <Input
                      type="date"
                      value={config.dateRange.startDate || ''}
                      onChange={(e) => updateConfig({
                        dateRange: { ...config.dateRange, startDate: e.target.value }
                      })}
                      className="bg-surface-200 border-surface-300 text-slate-200"
                    />
                  </div>
                  <div>
                    <Label className="text-slate-300">{isRTL ? 'עד תאריך' : 'To Date'}</Label>
                    <Input
                      type="date"
                      value={config.dateRange.endDate || ''}
                      onChange={(e) => updateConfig({
                        dateRange: { ...config.dateRange, endDate: e.target.value }
                      })}
                      className="bg-surface-200 border-surface-300 text-slate-200"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Status Filter */}
            <Card className="bg-surface-200/30 border-surface-300/50">
              <CardHeader>
                <CardTitle className="text-lg text-slate-200">
                  {isRTL ? 'סטטוס פרויקט' : 'Project Status'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {STATUS_OPTIONS.map(status => (
                    <div key={status} className="flex items-center space-x-2">
                      <Checkbox
                        id={`status-${status}`}
                        checked={config.status?.includes(status)}
                        onCheckedChange={(checked) => {
                          const newStatus = checked
                            ? [...(config.status || []), status]
                            : (config.status || []).filter(s => s !== status);
                          updateConfig({ status: newStatus });
                        }}
                      />
                      <Label htmlFor={`status-${status}`} className="text-sm text-slate-300 capitalize">
                        {status}
                      </Label>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Priority Filter */}
            <Card className="bg-surface-200/30 border-surface-300/50">
              <CardHeader>
                <CardTitle className="text-lg text-slate-200">
                  {isRTL ? 'עדיפות פרויקט' : 'Project Priority'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {PRIORITY_OPTIONS.map(priority => (
                    <div key={priority} className="flex items-center space-x-2">
                      <Checkbox
                        id={`priority-${priority}`}
                        checked={config.priority?.includes(priority)}
                        onCheckedChange={(checked) => {
                          const newPriority = checked
                            ? [...(config.priority || []), priority]
                            : (config.priority || []).filter(p => p !== priority);
                          updateConfig({ priority: newPriority });
                        }}
                      />
                      <Label htmlFor={`priority-${priority}`} className="text-sm text-slate-300 capitalize">
                        {priority}
                      </Label>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="saved" className="space-y-4 mt-4">
            {/* Save Current Search */}
            <Card className="bg-surface-200/30 border-surface-300/50">
              <CardHeader>
                <CardTitle className="text-lg text-slate-200 flex items-center gap-2">
                  <Save className="w-5 h-5" />
                  {isRTL ? 'שמור חיפוש נוכחי' : 'Save Current Search'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex gap-2">
                  <Input
                    value={saveName}
                    onChange={(e) => setSaveName(e.target.value)}
                    placeholder={isRTL ? 'שם החיפוש השמור' : 'Saved search name'}
                    className="bg-surface-200 border-surface-300 text-slate-200"
                  />
                  <Button onClick={handleSaveSearch} disabled={!saveName.trim()}>
                    <Save className="w-4 h-4 mr-1" />
                    {isRTL ? 'שמור' : 'Save'}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Saved Searches List */}
            <Card className="bg-surface-200/30 border-surface-300/50">
              <CardHeader>
                <CardTitle className="text-lg text-slate-200">
                  {isRTL ? 'חיפושים שמורים' : 'Saved Searches'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {savedSearches.length === 0 ? (
                  <p className="text-slate-400 text-center py-4">
                    {isRTL ? 'אין חיפושים שמורים' : 'No saved searches'}
                  </p>
                ) : (
                  <div className="space-y-2">
                    {savedSearches.map((saved, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-3 bg-surface-300/20 rounded hover:bg-surface-300/30 transition-colors"
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <Star className="w-4 h-4 text-yellow-400" />
                            <span className="font-medium text-slate-200">{saved.name}</span>
                          </div>
                          <p className="text-sm text-slate-400 truncate">{saved.query}</p>
                          <p className="text-xs text-slate-500">
                            {saved.date.toLocaleDateString()}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => loadSavedSearch(saved)}
                          >
                            {isRTL ? 'טען' : 'Load'}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-red-400 hover:text-red-300"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Action Buttons */}
        <div className="flex justify-between pt-4 border-t border-surface-200/50">
          <Button variant="outline" onClick={resetForm}>
            {isRTL ? 'איפוס' : 'Reset'}
          </Button>
          
          <div className="flex gap-3">
            <Button variant="outline" onClick={onClose}>
              {isRTL ? 'ביטול' : 'Cancel'}
            </Button>
            <Button onClick={handleSearch} className="gap-2">
              <Search className="w-4 h-4" />
              {isRTL ? 'חפש' : 'Search'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}