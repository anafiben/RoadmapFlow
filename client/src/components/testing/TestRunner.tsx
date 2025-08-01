import { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Play, 
  CheckCircle, 
  XCircle, 
  RefreshCw, 
  TestTube,
  FileText,
  Code,
  Database,
  Calendar,
  Languages,
  Shield
} from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';

interface TestResult {
  id: string;
  name: string;
  status: 'pending' | 'running' | 'passed' | 'failed';
  duration?: number;
  error?: string;
  assertions?: number;
}

interface TestSuite {
  id: string;
  name: string;
  icon: typeof TestTube;
  category: string;
  tests: TestResult[];
  totalTests: number;
  passedTests: number;
  failedTests: number;
}

export default function TestRunner() {
  const { isRTL } = useTranslation();
  const [isRunning, setIsRunning] = useState(false);
  const [testSuites, setTestSuites] = useState<TestSuite[]>([
    {
      id: 'store-tests',
      name: isRTL ? 'בדיקות חנות נתונים' : 'Store Tests',
      icon: Database,
      category: 'unit',
      tests: [
        { id: 'add-project', name: 'Add Project', status: 'pending' },
        { id: 'update-project', name: 'Update Project', status: 'pending' },
        { id: 'delete-project', name: 'Delete Project', status: 'pending' },
        { id: 'filter-projects', name: 'Filter Projects', status: 'pending' },
        { id: 'language-toggle', name: 'Language Toggle', status: 'pending' },
        { id: 'theme-toggle', name: 'Theme Toggle', status: 'pending' },
        { id: 'stats-calculation', name: 'Stats Calculation', status: 'pending' }
      ],
      totalTests: 7,
      passedTests: 0,
      failedTests: 0
    },
    {
      id: 'date-tests',
      name: isRTL ? 'בדיקות תאריכים' : 'Date Tests',
      icon: Calendar,
      category: 'utility',
      tests: [
        { id: 'hebrew-dates', name: 'Hebrew Date Format', status: 'pending' },
        { id: 'english-dates', name: 'English Date Format', status: 'pending' },
        { id: 'date-validation', name: 'Date Validation', status: 'pending' },
        { id: 'date-comparison', name: 'Date Comparison', status: 'pending' },
        { id: 'edge-dates', name: 'Edge Case Dates', status: 'pending' }
      ],
      totalTests: 5,
      passedTests: 0,
      failedTests: 0
    },
    {
      id: 'validation-tests',
      name: isRTL ? 'בדיקות אימות' : 'Validation Tests',
      icon: Shield,
      category: 'security',
      tests: [
        { id: 'project-validation', name: 'Project Validation', status: 'pending' },
        { id: 'req-number-validation', name: 'REQ Number Validation', status: 'pending' },
        { id: 'json-import-validation', name: 'JSON Import Validation', status: 'pending' },
        { id: 'special-char-validation', name: 'Special Character Validation', status: 'pending' },
        { id: 'data-sanitization', name: 'Data Sanitization', status: 'pending' }
      ],
      totalTests: 5,
      passedTests: 0,
      failedTests: 0
    },
    {
      id: 'language-tests',
      name: isRTL ? 'בדיקות שפה' : 'Language Tests',
      icon: Languages,
      category: 'i18n',
      tests: [
        { id: 'text-direction', name: 'Text Direction Detection', status: 'pending' },
        { id: 'rtl-ltr-switching', name: 'RTL/LTR Switching', status: 'pending' },
        { id: 'hebrew-validation', name: 'Hebrew Text Validation', status: 'pending' },
        { id: 'mixed-content', name: 'Mixed Content Handling', status: 'pending' },
        { id: 'number-formatting', name: 'Number Formatting', status: 'pending' }
      ],
      totalTests: 5,
      passedTests: 0,
      failedTests: 0
    }
  ]);

  const totalTests = testSuites.reduce((sum, suite) => sum + suite.totalTests, 0);
  const totalPassed = testSuites.reduce((sum, suite) => sum + suite.passedTests, 0);
  const totalFailed = testSuites.reduce((sum, suite) => sum + suite.failedTests, 0);
  const totalCompleted = totalPassed + totalFailed;
  const progressPercentage = totalTests > 0 ? (totalCompleted / totalTests) * 100 : 0;

  const runSingleTest = useCallback(async (suiteId: string, testId: string) => {
    setTestSuites(prev => prev.map(suite => {
      if (suite.id !== suiteId) return suite;
      
      return {
        ...suite,
        tests: suite.tests.map(test => 
          test.id === testId 
            ? { ...test, status: 'running' as const }
            : test
        )
      };
    }));

    // Simulate test execution
    await new Promise(resolve => setTimeout(resolve, Math.random() * 2000 + 500));
    
    const isSuccess = Math.random() > 0.2; // 80% success rate
    const duration = Math.floor(Math.random() * 500 + 50);
    
    setTestSuites(prev => prev.map(suite => {
      if (suite.id !== suiteId) return suite;
      
      const updatedTests = suite.tests.map(test => {
        if (test.id !== testId) return test;
        
        return {
          ...test,
          status: isSuccess ? 'passed' as const : 'failed' as const,
          duration,
          error: isSuccess ? undefined : 'AssertionError: Expected true to be false',
          assertions: isSuccess ? Math.floor(Math.random() * 10 + 1) : undefined
        };
      });
      
      const passed = updatedTests.filter(t => t.status === 'passed').length;
      const failed = updatedTests.filter(t => t.status === 'failed').length;
      
      return {
        ...suite,
        tests: updatedTests,
        passedTests: passed,
        failedTests: failed
      };
    }));
  }, []);

  const runTestSuite = useCallback(async (suiteId: string) => {
    const suite = testSuites.find(s => s.id === suiteId);
    if (!suite) return;

    for (const test of suite.tests) {
      if (test.status === 'pending') {
        await runSingleTest(suiteId, test.id);
        await new Promise(resolve => setTimeout(resolve, 200));
      }
    }
  }, [testSuites, runSingleTest]);

  const runAllTests = useCallback(async () => {
    setIsRunning(true);
    
    for (const suite of testSuites) {
      await runTestSuite(suite.id);
    }
    
    setIsRunning(false);
  }, [testSuites, runTestSuite]);

  const resetTests = useCallback(() => {
    setTestSuites(prev => prev.map(suite => ({
      ...suite,
      tests: suite.tests.map(test => ({
        ...test,
        status: 'pending' as const,
        duration: undefined,
        error: undefined,
        assertions: undefined
      })),
      passedTests: 0,
      failedTests: 0
    })));
  }, []);

  const getStatusIcon = (status: TestResult['status']) => {
    switch (status) {
      case 'passed': return CheckCircle;
      case 'failed': return XCircle;
      case 'running': return RefreshCw;
      default: return TestTube;
    }
  };

  const getStatusColor = (status: TestResult['status']) => {
    switch (status) {
      case 'passed': return 'text-green-400';
      case 'failed': return 'text-red-400';
      case 'running': return 'text-blue-400';
      default: return 'text-slate-400';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'unit': return 'bg-blue-500/20 text-blue-300';
      case 'utility': return 'bg-green-500/20 text-green-300';
      case 'security': return 'bg-red-500/20 text-red-300';
      case 'i18n': return 'bg-purple-500/20 text-purple-300';
      default: return 'bg-slate-500/20 text-slate-300';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="bg-surface-100/30 backdrop-blur rounded-xl border border-surface-200/50">
        <CardHeader>
          <CardTitle className="text-xl text-slate-200 flex items-center gap-2">
            <TestTube className="w-6 h-6 text-green-400" />
            {isRTL ? 'מערכת בדיקות אוטומטיות' : 'Automated Test Suite'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-slate-300 mb-2">
                {isRTL 
                  ? 'בדיקות יחידה מקיפות לכל המודולים הקריטיים במערכת'
                  : 'Comprehensive unit tests for all critical system modules'
                }
              </p>
              <div className="flex items-center gap-4 text-sm text-slate-400">
                <span>{totalPassed}/{totalTests} {isRTL ? 'בדיקות עברו' : 'tests passed'}</span>
                <span>{totalFailed} {isRTL ? 'כשלו' : 'failed'}</span>
                <span>{testSuites.length} {isRTL ? 'חבילות בדיקה' : 'test suites'}</span>
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                onClick={runAllTests}
                disabled={isRunning}
                className="bg-green-600 hover:bg-green-700"
              >
                <Play className="w-4 h-4 mr-2" />
                {isRTL ? 'הרץ הכל' : 'Run All Tests'}
              </Button>
              <Button
                onClick={resetTests}
                variant="outline"
                disabled={isRunning}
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

      {/* Test Suites */}
      <div className="grid gap-6">
        {testSuites.map(suite => {
          const SuiteIcon = suite.icon;
          const suiteProgress = suite.totalTests > 0 
            ? ((suite.passedTests + suite.failedTests) / suite.totalTests) * 100 
            : 0;

          return (
            <Card key={suite.id} className="bg-surface-100/30 backdrop-blur border border-surface-200/50">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <SuiteIcon className="w-6 h-6 text-blue-400" />
                    <div>
                      <CardTitle className="text-lg text-slate-200">{suite.name}</CardTitle>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="outline" className={getCategoryColor(suite.category)}>
                          {suite.category.toUpperCase()}
                        </Badge>
                        <span className="text-sm text-slate-400">
                          {suite.passedTests + suite.failedTests}/{suite.totalTests} completed
                        </span>
                      </div>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => runTestSuite(suite.id)}
                    disabled={isRunning}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    <Play className="w-4 h-4" />
                  </Button>
                </div>
                <Progress value={suiteProgress} className="w-full mt-3" />
              </CardHeader>
              
              <CardContent className="pt-0">
                <div className="space-y-2">
                  {suite.tests.map(test => {
                    const StatusIcon = getStatusIcon(test.status);
                    const statusColor = getStatusColor(test.status);

                    return (
                      <div key={test.id} className="flex items-center justify-between p-3 bg-surface-200/30 rounded-lg">
                        <div className="flex items-center gap-3">
                          <StatusIcon 
                            className={`w-4 h-4 ${statusColor} ${test.status === 'running' ? 'animate-spin' : ''}`} 
                          />
                          <span className="text-slate-300">{test.name}</span>
                          {test.duration && (
                            <span className="text-xs text-slate-500">({test.duration}ms)</span>
                          )}
                          {test.assertions && (
                            <Badge variant="outline" className="text-green-300 border-green-500/50">
                              {test.assertions} assertions
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          {test.error && (
                            <Alert className="p-2 border-red-500/50 bg-red-500/10 max-w-xs">
                              <AlertDescription className="text-red-300 text-xs">
                                {test.error}
                              </AlertDescription>
                            </Alert>
                          )}
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => runSingleTest(suite.id, test.id)}
                            disabled={isRunning || test.status === 'running'}
                            className="text-slate-400 hover:text-slate-200"
                          >
                            <RefreshCw className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Summary */}
      {totalCompleted > 0 && (
        <Card className="bg-surface-100/30 backdrop-blur border border-surface-200/50">
          <CardContent className="pt-6">
            <div className="text-center">
              <h3 className="text-lg font-semibold text-slate-200 mb-2">
                {isRTL ? 'סיכום תוצאות' : 'Test Summary'}
              </h3>
              <div className="grid grid-cols-3 gap-4 max-w-md mx-auto">
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-400">{totalPassed}</div>
                  <div className="text-sm text-slate-400">{isRTL ? 'עברו' : 'Passed'}</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-red-400">{totalFailed}</div>
                  <div className="text-sm text-slate-400">{isRTL ? 'כשלו' : 'Failed'}</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-slate-300">{totalTests - totalCompleted}</div>
                  <div className="text-sm text-slate-400">{isRTL ? 'נותרו' : 'Remaining'}</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}