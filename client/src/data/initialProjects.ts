import { IProject, ITask } from '@/types';

// Helper function to create a project with proper dates
const createProject = (data: Omit<IProject, 'createdAt' | 'updatedAt' | 'tasks'> & { tasks?: Omit<ITask, 'createdAt' | 'updatedAt'>[] }): IProject => {
  const now = new Date();
  
  return {
    ...data,
    tasks: data.tasks?.map(task => ({
      ...task,
      createdAt: now,
      updatedAt: now
    })) || [],
    createdAt: now,
    updatedAt: now
  };
};

export const initialProjects: IProject[] = [
  createProject({
    id: 'proj-001',
    reqNumber: 'REQ-2025-001',
    title: {
      hebrew: 'פלטפורמת למידה דיגיטלית',
      english: 'Digital Learning Platform'
    },
    description: {
      hebrew: 'פיתוח פלטפורמה מתקדמת לניהול קורסים ולמידה מקוונת עם ממשק משתמש אינטואיטיבי ומערכת ניהול תוכן מתקדמת',
      english: 'Development of an advanced platform for course management and online learning with intuitive user interface and advanced content management system'
    },
    status: 'active',
    priority: 'high',
    startDate: new Date('2025-01-01'),
    endDate: new Date('2025-06-30'),
    tags: ['web', 'education', 'react', 'nodejs'],
    teamMembers: ['team-001', 'team-002', 'team-003'],
    progress: 65,
    tasks: [
      {
        id: 'task-001',
        title: {
          hebrew: 'עיצוב ממשק משתמש',
          english: 'UI Design'
        },
        status: 'completed',
        startDate: new Date('2025-01-01'),
        endDate: new Date('2025-01-15'),
        assignee: 'team-001',
        gridColumn: 1,
        priority: 'high'
      },
      {
        id: 'task-002',
        title: {
          hebrew: 'פיתוח מערכת אימות',
          english: 'Authentication System'
        },
        status: 'active',
        startDate: new Date('2025-01-16'),
        endDate: new Date('2025-02-15'),
        assignee: 'team-002',
        gridColumn: 2,
        priority: 'high'
      },
      {
        id: 'task-003',
        title: {
          hebrew: 'מערכת ניהול תוכן',
          english: 'Content Management System'
        },
        status: 'pending',
        startDate: new Date('2025-02-16'),
        endDate: new Date('2025-04-30'),
        assignee: 'team-003',
        gridColumn: 3,
        priority: 'medium'
      }
    ]
  }),

  createProject({
    id: 'proj-002',
    reqNumber: 'REQ-2025-002',
    title: {
      hebrew: 'אפליקציית ניהול מלאי',
      english: 'Inventory Management App'
    },
    description: {
      hebrew: 'מערכת ניהול מלאי מתקדמת עם מעקב בזמן אמת, דוחות מפורטים וניתוח נתונים לייעול תהליכי הזמנה ואחסון',
      english: 'Advanced inventory management system with real-time tracking, detailed reports and data analysis for optimizing ordering and storage processes'
    },
    status: 'planning',
    priority: 'medium',
    startDate: new Date('2025-03-01'),
    endDate: new Date('2025-08-31'),
    tags: ['mobile', 'inventory', 'flutter', 'firebase'],
    teamMembers: ['team-004', 'team-005'],
    progress: 15,
    tasks: [
      {
        id: 'task-004',
        title: {
          hebrew: 'ניתוח דרישות',
          english: 'Requirements Analysis'
        },
        status: 'completed',
        startDate: new Date('2025-03-01'),
        endDate: new Date('2025-03-15'),
        assignee: 'team-004',
        gridColumn: 1,
        priority: 'high'
      },
      {
        id: 'task-005',
        title: {
          hebrew: 'עיצוב ארכיטקטורה',
          english: 'Architecture Design'
        },
        status: 'active',
        startDate: new Date('2025-03-16'),
        endDate: new Date('2025-04-15'),
        assignee: 'team-005',
        gridColumn: 2,
        priority: 'high'
      }
    ]
  }),

  createProject({
    id: 'proj-003',
    reqNumber: 'REQ-2025-003',
    title: {
      hebrew: 'מערכת CRM מותאמת אישית',
      english: 'Custom CRM System'
    },
    description: {
      hebrew: 'פיתוח מערכת ניהול קשרי לקוחות מתקדמת המותאמת לצרכי החברה, כוללת מעקב מכירות, ניהול לידים ומערכת דיווח מתקדמת',
      english: 'Development of advanced customer relationship management system tailored to company needs, including sales tracking, lead management and advanced reporting system'
    },
    status: 'completed',
    priority: 'high',
    startDate: new Date('2024-09-01'),
    endDate: new Date('2024-12-31'),
    tags: ['web', 'crm', 'vue', 'python'],
    teamMembers: ['team-006', 'team-007', 'team-008'],
    progress: 100,
    tasks: [
      {
        id: 'task-006',
        title: {
          hebrew: 'מודול ניהול לידים',
          english: 'Lead Management Module'
        },
        status: 'completed',
        startDate: new Date('2024-09-01'),
        endDate: new Date('2024-10-15'),
        assignee: 'team-006',
        gridColumn: 1,
        priority: 'high'
      },
      {
        id: 'task-007',
        title: {
          hebrew: 'מערכת דיווח',
          english: 'Reporting System'
        },
        status: 'completed',
        startDate: new Date('2024-10-16'),
        endDate: new Date('2024-11-30'),
        assignee: 'team-007',
        gridColumn: 2,
        priority: 'medium'
      },
      {
        id: 'task-008',
        title: {
          hebrew: 'בדיקות ופריסה',
          english: 'Testing and Deployment'
        },
        status: 'completed',
        startDate: new Date('2024-12-01'),
        endDate: new Date('2024-12-31'),
        assignee: 'team-008',
        gridColumn: 3,
        priority: 'high'
      }
    ]
  }),

  createProject({
    id: 'proj-004',
    reqNumber: 'REQ-2025-004',
    title: {
      hebrew: 'אפליקציית בנקאות דיגיטלית',
      english: 'Digital Banking App'
    },
    description: {
      hebrew: 'פיתוח אפליקציית בנקאות מובילה עם אבטחת סייבר מתקדמת, ממשק משתמש חדשני ופיצ\'רים מתקדמים לניהול כספים אישיים',
      english: 'Development of leading banking application with advanced cybersecurity, innovative user interface and advanced features for personal finance management'
    },
    status: 'delayed',
    priority: 'high',
    startDate: new Date('2025-02-01'),
    endDate: new Date('2025-10-31'),
    tags: ['mobile', 'banking', 'security', 'react-native'],
    teamMembers: ['team-009', 'team-010', 'team-011', 'team-012'],
    progress: 30,
    tasks: [
      {
        id: 'task-009',
        title: {
          hebrew: 'ניתוח אבטחה',
          english: 'Security Analysis'
        },
        status: 'completed',
        startDate: new Date('2025-02-01'),
        endDate: new Date('2025-02-28'),
        assignee: 'team-009',
        gridColumn: 1,
        priority: 'high'
      },
      {
        id: 'task-010',
        title: {
          hebrew: 'פיתוח API מאובטח',
          english: 'Secure API Development'
        },
        status: 'delayed',
        startDate: new Date('2025-03-01'),
        endDate: new Date('2025-05-31'),
        assignee: 'team-010',
        gridColumn: 2,
        priority: 'high'
      }
    ]
  }),

  createProject({
    id: 'proj-005',
    reqNumber: 'REQ-2025-005',
    title: {
      hebrew: 'פלטפורמת מסחר אלקטרוני',
      english: 'E-commerce Platform'
    },
    description: {
      hebrew: 'בניית פלטפורמת מסחר אלקטרוני מתקדמת עם מערכת תשלומים מאובטחת, ניהול מלאי חכם ומערכת המלצות מבוססת AI',
      english: 'Building advanced e-commerce platform with secure payment system, smart inventory management and AI-based recommendation system'
    },
    status: 'hold',
    priority: 'medium',
    startDate: new Date('2025-04-01'),
    endDate: new Date('2025-12-31'),
    tags: ['web', 'ecommerce', 'ai', 'microservices'],
    teamMembers: ['team-013', 'team-014'],
    progress: 10,
    tasks: [
      {
        id: 'task-011',
        title: {
          hebrew: 'מחקר שוק',
          english: 'Market Research'
        },
        status: 'completed',
        startDate: new Date('2025-04-01'),
        endDate: new Date('2025-04-15'),
        assignee: 'team-013',
        gridColumn: 1,
        priority: 'medium'
      },
      {
        id: 'task-012',
        title: {
          hebrew: 'עיצוב מערכת',
          english: 'System Design'
        },
        status: 'hold',
        startDate: new Date('2025-04-16'),
        endDate: new Date('2025-06-30'),
        assignee: 'team-014',
        gridColumn: 2,
        priority: 'medium'
      }
    ]
  }),

  createProject({
    id: 'proj-006',
    reqNumber: 'REQ-2025-006',
    title: {
      hebrew: 'מערכת ניהול משאבי אנוש',
      english: 'HR Management System'
    },
    description: {
      hebrew: 'פיתוח מערכת מקיפה לניהול משאבי אנוש כוללת ניהול עובדים, שכר, חופשות, הערכות ביצועים ותהליכי גיוס מתקדמים',
      english: 'Development of comprehensive HR management system including employee management, payroll, vacation, performance evaluations and advanced recruitment processes'
    },
    status: 'pending',
    priority: 'low',
    startDate: new Date('2025-05-01'),
    endDate: new Date('2026-02-28'),
    tags: ['web', 'hr', 'saas', 'analytics'],
    teamMembers: ['team-015', 'team-016'],
    progress: 5,
    tasks: [
      {
        id: 'task-013',
        title: {
          hebrew: 'גיבוש דרישות',
          english: 'Requirements Gathering'
        },
        status: 'pending',
        startDate: new Date('2025-05-01'),
        endDate: new Date('2025-05-31'),
        assignee: 'team-015',
        gridColumn: 1,
        priority: 'medium'
      }
    ]
  })
];

export default initialProjects;