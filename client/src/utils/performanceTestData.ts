import { IProject, Status, Priority } from '@/types';

const STATUSES: Status[] = ['active', 'completed', 'pending', 'planning', 'hold', 'delayed'];
const PRIORITIES: Priority[] = ['high', 'medium', 'low'];

const HEBREW_PROJECT_NAMES = [
  'פיתוח מערכת ניהול',
  'שדרוג תשתית',
  'יישום בינה מלאכותית',
  'אבטחת מידע',
  'ממשק משתמש חדש',
  'אופטימיזציה של ביצועים',
  'הגירת נתונים',
  'פיתוח אפליקציה',
  'מערכת דיווחים',
  'אוטומציה של תהליכים',
  'שילוב מערכות',
  'מחקר ופיתוח',
  'בדיקות איכות',
  'תחזוקה שוטפת',
  'הכשרת צוות',
  'תכנון אסטרטגי',
  'ניתוח נתונים',
  'מערכת CRM',
  'פלטפורמת ענן',
  'מערכת תשלומים'
];

const ENGLISH_PROJECT_NAMES = [
  'System Management Development',
  'Infrastructure Upgrade',
  'AI Implementation',
  'Information Security',
  'New User Interface',
  'Performance Optimization',
  'Data Migration',
  'Application Development',
  'Reporting System',
  'Process Automation',
  'System Integration',
  'Research and Development',
  'Quality Testing',
  'Ongoing Maintenance',
  'Team Training',
  'Strategic Planning',
  'Data Analysis',
  'CRM System',
  'Cloud Platform',
  'Payment System'
];

const HEBREW_DESCRIPTIONS = [
  'פרויקט אסטרטגי לשיפור התהליכים הארגוניים והעלאת היעילות התפעולית',
  'יישום טכנולוגיות חדשניות לשדרוג המערכות הקיימות',
  'פיתוח פתרונות חכמים באמצעות בינה מלאכותית ולמידת מכונה',
  'חיזוק מערכות האבטחה והגנה על מידע רגיש',
  'עיצוב וביצוע ממשק משתמש מתקדם וידידותי',
  'שיפור ביצועי המערכת והקטנת זמני תגובה',
  'העברת נתונים בין מערכות באופן בטוח ויעיל',
  'פיתוח אפליקציה מתקדמת לשירות הלקוחות',
  'בניית מערכת דיווחים מקיפה לניהול ובקרה',
  'אוטומציה של תהליכי עבודה ידניים'
];

const ENGLISH_DESCRIPTIONS = [
  'Strategic project to improve organizational processes and increase operational efficiency',
  'Implementation of innovative technologies to upgrade existing systems',
  'Development of smart solutions using artificial intelligence and machine learning',
  'Strengthening security systems and protecting sensitive information',
  'Design and implementation of advanced and user-friendly interface',
  'Improving system performance and reducing response times',
  'Secure and efficient data transfer between systems',
  'Development of advanced application for customer service',
  'Building comprehensive reporting system for management and control',
  'Automation of manual work processes'
];

export function generateTestProjects(count: number = 100): IProject[] {
  const projects: IProject[] = [];
  
  for (let i = 1; i <= count; i++) {
    const status = STATUSES[Math.floor(Math.random() * STATUSES.length)];
    const priority = PRIORITIES[Math.floor(Math.random() * PRIORITIES.length)] as Priority;
    const hebrewNameIndex = Math.floor(Math.random() * HEBREW_PROJECT_NAMES.length);
    const englishNameIndex = Math.floor(Math.random() * ENGLISH_PROJECT_NAMES.length);
    const descIndex = Math.floor(Math.random() * HEBREW_DESCRIPTIONS.length);
    
    const startDate = new Date(2025, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1);
    const endDate = new Date(startDate.getTime() + Math.random() * 180 * 24 * 60 * 60 * 1000); // 0-180 days later
    
    const project: IProject = {
      id: `test-project-${i}`,
      reqNumber: `REQ-2025-${String(i).padStart(3, '0')}`,
      title: {
        hebrew: `${HEBREW_PROJECT_NAMES[hebrewNameIndex]} ${i}`,
        english: `${ENGLISH_PROJECT_NAMES[englishNameIndex]} ${i}`
      },
      description: {
        hebrew: HEBREW_DESCRIPTIONS[descIndex],
        english: ENGLISH_DESCRIPTIONS[descIndex]
      },
      status,
      priority,
      progress: Math.floor(Math.random() * 101),
      startDate,
      endDate,
      teamMembers: [`Team Member ${i}`],
      tags: [`tag-${Math.floor(Math.random() * 10)}`, `category-${Math.floor(Math.random() * 5)}`],
      tasks: [],
      risks: [],
      milestones: [],
      createdAt: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000),
      updatedAt: new Date()
    };
    
    projects.push(project);
  }
  
  return projects;
}

export function measurePerformance<T>(fn: () => T, label: string): { result: T; duration: number } {
  const start = performance.now();
  const result = fn();
  const duration = performance.now() - start;
  console.log(`[Performance] ${label}: ${duration.toFixed(2)}ms`);
  return { result, duration };
}

export function getMemoryUsage(): { used: number; total: number; percentage: number } {
  if ('memory' in performance) {
    const memory = (performance as any).memory;
    return {
      used: Math.round(memory.usedJSHeapSize / 1024 / 1024),
      total: Math.round(memory.totalJSHeapSize / 1024 / 1024),
      percentage: Math.round((memory.usedJSHeapSize / memory.totalJSHeapSize) * 100)
    };
  }
  return { used: 0, total: 0, percentage: 0 };
}

export class PerformanceMonitor {
  private metrics: { [key: string]: number[] } = {};
  
  startMeasure(label: string): () => number {
    const start = performance.now();
    return () => {
      const duration = performance.now() - start;
      if (!this.metrics[label]) {
        this.metrics[label] = [];
      }
      this.metrics[label].push(duration);
      return duration;
    };
  }
  
  getMetrics(label: string) {
    const times = this.metrics[label] || [];
    if (times.length === 0) return null;
    
    const avg = times.reduce((a, b) => a + b, 0) / times.length;
    const min = Math.min(...times);
    const max = Math.max(...times);
    
    return { avg, min, max, count: times.length };
  }
  
  clearMetrics() {
    this.metrics = {};
  }
  
  getAllMetrics() {
    const results: { [key: string]: any } = {};
    Object.keys(this.metrics).forEach(label => {
      results[label] = this.getMetrics(label);
    });
    return results;
  }
}