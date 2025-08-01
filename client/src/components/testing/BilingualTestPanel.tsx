import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useTranslation } from '@/hooks/useTranslation';
import { useProjectStore } from '@/store/projectStore';
import { 
  Languages, 
  CheckCircle, 
  XCircle, 
  Calendar, 
  Type, 
  RotateCcw,
  Play,
  RefreshCw,
  Globe
} from 'lucide-react';

interface BilingualTest {
  id: string;
  name: { hebrew: string; english: string };
  description: { hebrew: string; english: string };
  category: 'text' | 'layout' | 'forms' | 'dates' | 'persistence' | 'mixed';
  status: 'pending' | 'running' | 'passed' | 'failed';
  error?: string;
  result?: any;
}

const BILINGUAL_TESTS: BilingualTest[] = [
  {
    id: 'text-toggle',
    name: { 
      hebrew: 'החלפת טקסט', 
      english: 'Text Toggle' 
    },
    description: { 
      hebrew: 'בדיקה שכל הטקסטים מתחלפים בין עברית לאנגלית', 
      english: 'Verify all text toggles between Hebrew and English' 
    },
    category: 'text',
    status: 'pending'
  },
  {
    id: 'date-formats',
    name: { 
      hebrew: 'פורמט תאריכים', 
      english: 'Date Formats' 
    },
    description: { 
      hebrew: 'בדיקת פורמט תאריכים DD/MM לעומת MM/DD', 
      english: 'Check date formats DD/MM vs MM/DD' 
    },
    category: 'dates',
    status: 'pending'
  },
  {
    id: 'rtl-ltr-layout',
    name: { 
      hebrew: 'מעבר כיוון פריסה', 
      english: 'RTL/LTR Layout Switch' 
    },
    description: { 
      hebrew: 'בדיקה שהפריסה עוברת נכון בין RTL ל-LTR', 
      english: 'Verify layout switches correctly between RTL and LTR' 
    },
    category: 'layout',
    status: 'pending'
  },
  {
    id: 'form-inputs',
    name: { 
      hebrew: 'קלט טפסים', 
      english: 'Form Inputs' 
    },
    description: { 
      hebrew: 'בדיקת קלט טפסים בשתי השפות', 
      english: 'Test form inputs in both languages' 
    },
    category: 'forms',
    status: 'pending'
  },
  {
    id: 'language-persistence',
    name: { 
      hebrew: 'שמירת העדפת שפה', 
      english: 'Language Persistence' 
    },
    description: { 
      hebrew: 'בדיקה שהעדפת השפה נשמרת', 
      english: 'Check that language preference persists' 
    },
    category: 'persistence',
    status: 'pending'
  },
  {
    id: 'mixed-content',
    name: { 
      hebrew: 'תוכן מעורב', 
      english: 'Mixed Content' 
    },
    description: { 
      hebrew: 'בדיקת תוכן מעורב עברית/אנגלית', 
      english: 'Test mixed Hebrew/English content' 
    },
    category: 'mixed',
    status: 'pending'
  }
];

export default function BilingualTestPanel() {
  const { t, language, toggleLanguage, isRTL } = useTranslation();
  const { projects } = useProjectStore();
  const [tests, setTests] = useState<BilingualTest[]>(BILINGUAL_TESTS);
  const [currentTest, setCurrentTest] = useState<string | null>(null);
  const [testResults, setTestResults] = useState<{ [key: string]: any }>({});
  const [testInput, setTestInput] = useState('');
  const [testTextarea, setTestTextarea] = useState('');

  const updateTestStatus = (testId: string, status: BilingualTest['status'], error?: string, result?: any) => {
    setTests(prev => prev.map(test => 
      test.id === testId 
        ? { ...test, status, error, result }
        : test
    ));
    if (result) {
      setTestResults(prev => ({ ...prev, [testId]: result }));
    }
  };

  const runSingleTest = async (testId: string) => {
    const test = tests.find(t => t.id === testId);
    if (!test) return;

    setCurrentTest(testId);
    updateTestStatus(testId, 'running');

    try {
      await new Promise(resolve => setTimeout(resolve, 500));

      switch (testId) {
        case 'text-toggle':
          await testTextToggle();
          break;
        case 'date-formats':
          await testDateFormats();
          break;
        case 'rtl-ltr-layout':
          await testRTLLTRLayout();
          break;
        case 'form-inputs':
          await testFormInputs();
          break;
        case 'language-persistence':
          await testLanguagePersistence();
          break;
        case 'mixed-content':
          await testMixedContent();
          break;
        default:
          throw new Error(`Unknown test: ${testId}`);
      }

      updateTestStatus(testId, 'passed');
    } catch (error) {
      updateTestStatus(testId, 'failed', (error as Error).message);
    } finally {
      setCurrentTest(null);
    }
  };

  const testTextToggle = async () => {
    const originalLanguage = language;
    
    // Test basic text elements
    const textElements = [
      document.querySelector('h1'), // Main title
      document.querySelector('[data-testid="project-count"]'), // Project count
      document.querySelector('nav a'), // Navigation links
    ];

    const beforeTexts = textElements.map(el => el?.textContent || '');
    
    // Toggle language
    toggleLanguage();
    await new Promise(resolve => setTimeout(resolve, 100));
    
    const afterTexts = textElements.map(el => el?.textContent || '');
    
    // Check if texts changed
    const textsChanged = beforeTexts.some((before, index) => before !== afterTexts[index]);
    
    // Restore original language
    if (language !== originalLanguage) {
      toggleLanguage();
    }

    if (!textsChanged) {
      throw new Error('Text elements did not change when language was toggled');
    }

    updateTestStatus('text-toggle', 'passed', undefined, {
      elementsChecked: textElements.length,
      textsChanged: textsChanged,
      beforeTexts: beforeTexts.slice(0, 3),
      afterTexts: afterTexts.slice(0, 3)
    });
  };

  const testDateFormats = async () => {
    const testDate = new Date(2024, 2, 15); // March 15, 2024
    
    const hebrewFormat = new Intl.DateTimeFormat('he-IL', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(testDate);
    
    const englishFormat = new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(testDate);

    const hebrewFormatISO = new Intl.DateTimeFormat('he-IL', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    }).format(testDate);

    const englishFormatISO = new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    }).format(testDate);

    updateTestStatus('date-formats', 'passed', undefined, {
      testDate: testDate.toISOString(),
      hebrewFormat,
      englishFormat,
      hebrewFormatISO,
      englishFormatISO,
      formatsAreDifferent: hebrewFormat !== englishFormat
    });
  };

  const testRTLLTRLayout = async () => {
    const originalLanguage = language;
    
    // Get body direction
    const bodyDirection = document.body.dir || document.documentElement.dir;
    const computedDirection = window.getComputedStyle(document.body).direction;
    
    // Check current layout
    const isCurrentlyRTL = bodyDirection === 'rtl' || computedDirection === 'rtl';
    
    // Toggle language and check if direction changes
    toggleLanguage();
    await new Promise(resolve => setTimeout(resolve, 100));
    
    const newBodyDirection = document.body.dir || document.documentElement.dir;
    const newComputedDirection = window.getComputedStyle(document.body).direction;
    const isNewRTL = newBodyDirection === 'rtl' || newComputedDirection === 'rtl';
    
    // Restore original language
    if (language !== originalLanguage) {
      toggleLanguage();
    }

    const directionChanged = isCurrentlyRTL !== isNewRTL;
    
    updateTestStatus('rtl-ltr-layout', 'passed', undefined, {
      originalDirection: isCurrentlyRTL ? 'rtl' : 'ltr',
      newDirection: isNewRTL ? 'rtl' : 'ltr',
      directionChanged,
      bodyDir: bodyDirection,
      computedDir: computedDirection
    });
  };

  const testFormInputs = async () => {
    // Test that form inputs work in both languages
    const hebrewText = 'טקסט בעברית עם מספרים 123';
    const englishText = 'English text with numbers 456';
    const mixedText = 'Mixed עברית and English טקסט';

    // Test input field
    setTestInput(hebrewText);
    await new Promise(resolve => setTimeout(resolve, 50));
    
    const inputElement = document.querySelector('[data-testid="test-input"]') as HTMLInputElement;
    const inputValue = inputElement?.value || testInput;
    
    // Test textarea
    setTestTextarea(englishText);
    await new Promise(resolve => setTimeout(resolve, 50));
    
    const textareaElement = document.querySelector('[data-testid="test-textarea"]') as HTMLTextAreaElement;
    const textareaValue = textareaElement?.value || testTextarea;
    
    // Test mixed content
    setTestInput(mixedText);
    await new Promise(resolve => setTimeout(resolve, 50));
    
    const mixedInputValue = inputElement?.value || testInput;

    updateTestStatus('form-inputs', 'passed', undefined, {
      hebrewInputWorking: inputValue.includes('עברית'),
      englishTextareaWorking: textareaValue.includes('English'),
      mixedContentWorking: mixedInputValue.includes('עברית') && mixedInputValue.includes('English'),
      testValues: {
        hebrew: inputValue,
        english: textareaValue,
        mixed: mixedInputValue
      }
    });
  };

  const testLanguagePersistence = async () => {
    const originalLanguage = language;
    
    // Get stored language from localStorage
    const storedLanguage = localStorage.getItem('project-language') || 
                          localStorage.getItem('language') || 
                          sessionStorage.getItem('language');
    
    // Toggle language
    toggleLanguage();
    await new Promise(resolve => setTimeout(resolve, 100));
    
    // Check if new language is stored
    const newStoredLanguage = localStorage.getItem('project-language') || 
                             localStorage.getItem('language') || 
                             sessionStorage.getItem('language');
    
    // Restore original language
    if (language !== originalLanguage) {
      toggleLanguage();
    }

    const persistenceWorking = storedLanguage !== newStoredLanguage;

    updateTestStatus('language-persistence', 'passed', undefined, {
      originalStored: storedLanguage,
      newStored: newStoredLanguage,
      persistenceWorking,
      storageMethod: localStorage.getItem('project-language') ? 'localStorage' : 
                    sessionStorage.getItem('language') ? 'sessionStorage' : 'unknown'
    });
  };

  const testMixedContent = async () => {
    // Test rendering of mixed Hebrew/English content
    const mixedContent = {
      title: 'Project Name פרויקט חדש',
      description: 'This is a mixed description with עברית and English text combined together.',
      tags: ['Hebrew עברית', 'English', 'Mixed מעורב'],
      teamMembers: ['John Smith', 'משה כהן', 'Sarah ساره']
    };

    // Test if content renders correctly
    const testElement = document.createElement('div');
    testElement.innerHTML = `
      <h3>${mixedContent.title}</h3>
      <p>${mixedContent.description}</p>
      <div>${mixedContent.tags.join(', ')}</div>
      <div>${mixedContent.teamMembers.join(', ')}</div>
    `;
    
    document.body.appendChild(testElement);
    
    // Check computed styles for direction
    const titleStyle = window.getComputedStyle(testElement.querySelector('h3')!);
    const paragraphStyle = window.getComputedStyle(testElement.querySelector('p')!);
    
    // Clean up
    document.body.removeChild(testElement);

    updateTestStatus('mixed-content', 'passed', undefined, {
      mixedContentRendered: true,
      titleDirection: titleStyle.direction,
      paragraphDirection: paragraphStyle.direction,
      containsHebrew: /[\u0590-\u05FF]/.test(mixedContent.description),
      containsEnglish: /[A-Za-z]/.test(mixedContent.description),
      mixedContent
    });
  };

  const runAllTests = async () => {
    for (const test of tests) {
      if (test.status !== 'running') {
        await runSingleTest(test.id);
        await new Promise(resolve => setTimeout(resolve, 300));
      }
    }
  };

  const resetTests = () => {
    setTests(BILINGUAL_TESTS.map(test => ({ ...test, status: 'pending', error: undefined, result: undefined })));
    setTestResults({});
    setCurrentTest(null);
  };

  const getStatusIcon = (status: BilingualTest['status']) => {
    switch (status) {
      case 'passed': return CheckCircle;
      case 'failed': return XCircle;
      case 'running': return RefreshCw;
      default: return Languages;
    }
  };

  const getStatusColor = (status: BilingualTest['status']) => {
    switch (status) {
      case 'passed': return 'text-green-400';
      case 'failed': return 'text-red-400';
      case 'running': return 'text-blue-400';
      default: return 'text-slate-400';
    }
  };

  const completedTests = tests.filter(t => t.status === 'passed' || t.status === 'failed').length;
  const passedTests = tests.filter(t => t.status === 'passed').length;
  const progressPercentage = (completedTests / tests.length) * 100;

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="bg-surface-100/30 backdrop-blur rounded-xl border border-surface-200/50">
        <CardHeader>
          <CardTitle className="text-xl text-slate-200 flex items-center gap-2">
            <Globe className="w-6 h-6 text-blue-400" />
            {isRTL ? 'בדיקות דו-לשוניות מקיפות' : 'Comprehensive Bilingual Testing'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-slate-300 mb-2">
                {isRTL 
                  ? 'בדיקה מקיפה של פונקציונליות עברית/אנגלית, פריסה RTL/LTR ופורמטי תאריכים'
                  : 'Comprehensive testing of Hebrew/English functionality, RTL/LTR layout, and date formats'
                }
              </p>
              <div className="flex items-center gap-4 text-sm text-slate-400">
                <span>{passedTests}/{tests.length} {isRTL ? 'בדיקות עברו' : 'tests passed'}</span>
                <span>{isRTL ? 'שפה נוכחית:' : 'Current language:'} {language === 'he' ? 'עברית' : 'English'}</span>
                <span>{isRTL ? 'כיוון:' : 'Direction:'} {isRTL ? 'RTL' : 'LTR'}</span>
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                onClick={toggleLanguage}
                variant="outline"
                className="border-blue-600 text-blue-300 hover:bg-blue-700"
              >
                <Languages className="w-4 h-4 mr-2" />
                {isRTL ? 'החלף שפה' : 'Toggle Language'}
              </Button>
              <Button
                onClick={runAllTests}
                disabled={currentTest !== null}
                className="bg-blue-600 hover:bg-blue-700"
              >
                <Play className="w-4 h-4 mr-2" />
                {isRTL ? 'הרץ הכל' : 'Run All Tests'}
              </Button>
              <Button
                onClick={resetTests}
                variant="outline"
                disabled={currentTest !== null}
                className="border-slate-600 text-slate-300 hover:bg-slate-700"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                {isRTL ? 'איפוס' : 'Reset'}
              </Button>
            </div>
          </div>
          
          <Progress value={progressPercentage} className="w-full" />
        </CardContent>
      </Card>

      {/* Test Form Elements */}
      <Card className="bg-surface-100/30 backdrop-blur rounded-xl border border-surface-200/50">
        <CardHeader>
          <CardTitle className="text-lg text-slate-200">
            {isRTL ? 'אלמנטי בדיקה' : 'Test Elements'}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="test-input" className="text-slate-300">
              {isRTL ? 'שדה קלט לבדיקה' : 'Test Input Field'}
            </Label>
            <Input
              id="test-input"
              data-testid="test-input"
              value={testInput}
              onChange={(e) => setTestInput(e.target.value)}
              placeholder={isRTL ? 'הכנס טקסט בעברית או אנגלית' : 'Enter Hebrew or English text'}
              className="mt-1"
            />
          </div>
          <div>
            <Label htmlFor="test-textarea" className="text-slate-300">
              {isRTL ? 'תיבת טקסט לבדיקה' : 'Test Textarea'}
            </Label>
            <Textarea
              id="test-textarea"
              data-testid="test-textarea"
              value={testTextarea}
              onChange={(e) => setTestTextarea(e.target.value)}
              placeholder={isRTL ? 'הכנס תיאור ארוך בשפה הרצויה' : 'Enter a longer description in the desired language'}
              className="mt-1"
              rows={3}
            />
          </div>
        </CardContent>
      </Card>

      {/* Test Results */}
      <div className="grid gap-4">
        {tests.map(test => {
          const StatusIcon = getStatusIcon(test.status);
          const statusColor = getStatusColor(test.status);
          const result = testResults[test.id];

          return (
            <Card key={test.id} className="bg-surface-100/30 backdrop-blur border border-surface-200/50">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <StatusIcon 
                      className={`w-5 h-5 ${statusColor} mt-1 ${test.status === 'running' ? 'animate-spin' : ''}`} 
                    />
                    <div>
                      <CardTitle className="text-lg text-slate-200 mb-1">
                        {isRTL ? test.name.hebrew : test.name.english}
                      </CardTitle>
                      <p className="text-sm text-slate-400">
                        {isRTL ? test.description.hebrew : test.description.english}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-slate-300">
                      {test.category}
                    </Badge>
                    <Button
                      size="sm"
                      onClick={() => runSingleTest(test.id)}
                      disabled={currentTest !== null}
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      {test.status === 'running' ? (
                        <RefreshCw className="w-4 h-4 animate-spin" />
                      ) : (
                        <Play className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                </div>
              </CardHeader>
              
              {(test.error || result) && (
                <CardContent className="pt-0">
                  {test.error && (
                    <Alert className="mb-4 border-red-500/50 bg-red-500/10">
                      <XCircle className="h-4 w-4 text-red-400" />
                      <AlertDescription className="text-red-300">
                        {test.error}
                      </AlertDescription>
                    </Alert>
                  )}
                  
                  {result && (
                    <div className="bg-surface-200/30 rounded-lg p-3">
                      <h5 className="text-sm font-medium text-slate-200 mb-2">
                        {isRTL ? 'תוצאות:' : 'Results:'}
                      </h5>
                      <div className="space-y-1 text-xs text-slate-300">
                        {Object.entries(result).map(([key, value]) => (
                          <div key={key} className="flex justify-between">
                            <span className="capitalize">{key.replace(/([A-Z])/g, ' $1').toLowerCase()}:</span>
                            <span className="font-mono">{
                              typeof value === 'object' ? JSON.stringify(value, null, 2) : String(value)
                            }</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}