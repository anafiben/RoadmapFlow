import { useProjects } from './useProjects';
import { format } from 'date-fns';
import { he } from 'date-fns/locale';

// Translation keys and texts
const translations = {
  he: {
    // Navigation
    dashboard: 'לוח בקרה',
    roadmap: 'מפת דרכים',
    projects: 'פרויקטים',
    team: 'צוות',
    
    // Header
    projectManagement: 'ניהול פרויקטים מתקדם',
    activeProjects: 'פרויקטים פעילים',
    
    // Dashboard
    welcomeTitle: 'ברוכים הבאים למפת הדרכים',
    welcomeSubtitle: 'נהלו את כל הפרויקטים שלכם במקום אחד עם כלים מתקדמים לתכנון ומעקב',
    newProject: 'פרויקט חדש',
    completedProjects: 'פרויקטים הושלמו',
    inPlanning: 'בתכנון',
    totalProjects: 'סה״כ פרויקטים',
    
    // Form Actions
    save: 'שמור',
    cancel: 'ביטול',
    create: 'צור',
    update: 'עדכן',
    delete: 'מחק',
    edit: 'ערוך',
    
    // Import/Export
    import: 'ייבא',
    importProjects: 'ייבא פרויקטים',
    exportProjects: 'ייצא פרויקטים',
    
    // Common Actions
    actions: 'פעולות',
    export: 'ייצוא',
    
    // Roadmap
    yearlyRoadmap: 'מפת דרכים שנתית',
    chronologicalView: 'תצוגה כרונולוגית של כל הפרויקטים לשנת 2025',
    filter: 'סינון',
    legend: 'מקרא',
    
    // Filter
    filterAndSearch: 'סינון וחיפוש',
    clearFilters: 'נקה סינונים',
    noProjectsFound: 'לא נמצאו פרויקטים',
    comments: 'הערות',
    decisions: 'החלטות',
    projectsShown: 'פרויקטים מוצגים',
    searchProjects: 'חיפוש פרויקטים...',
    allStatuses: 'כל הסטטוסים',
    allMonths: 'כל החודשים',
    allYears: 'כל השנים',
    status: 'סטטוס',
    month: 'חודש',
    year: 'שנה',
    active: 'פעילים',
    completed: 'הושלמו',
    
    // Status
    activeStatus: 'פעיל',
    completedStatus: 'הושלם',
    pendingStatus: 'ממתין',
    planningStatus: 'בתכנון',
    holdStatus: 'מושהה',
    delayedStatus: 'מתעכב',
    
    // Priority
    high: 'גבוה',
    medium: 'בינוני',
    low: 'נמוך',
    
    // Modal
    projectDescription: 'תיאור הפרויקט',
    dates: 'תאריכים',
    progress: 'התקדמות',
    teamMembers: 'חברי צוות',
    tasks: 'משימות',
    tags: 'תגיות',
    startDate: 'התחלה',
    endDate: 'סיום',
    
    // Months
    months: [
      'ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני',
      'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר'
    ],
    
    // Theme
    switchToLight: 'החלף למצב בהיר',
    switchToDark: 'החלף למצב כהה',
  },
  
  en: {
    // Navigation
    dashboard: 'Dashboard',
    roadmap: 'Roadmap',
    projects: 'Projects',
    team: 'Team',
    
    // Header
    projectManagement: 'Advanced Project Management',
    activeProjects: 'Active Projects',
    
    // Dashboard
    welcomeTitle: 'Welcome to the Roadmap',
    welcomeSubtitle: 'Manage all your projects in one place with advanced planning and tracking tools',
    newProject: 'New Project',
    completedProjects: 'Completed Projects',
    inPlanning: 'In Planning',
    totalProjects: 'Total Projects',
    
    // Form Actions
    save: 'Save',
    cancel: 'Cancel',
    create: 'Create',
    update: 'Update',
    delete: 'Delete',
    edit: 'Edit',
    
    // Import/Export
    import: 'Import',
    importProjects: 'Import Projects',
    exportProjects: 'Export Projects',
    
    // Common Actions
    actions: 'Actions',
    export: 'Export',
    
    // Roadmap
    yearlyRoadmap: 'Yearly Roadmap',
    chronologicalView: 'Chronological view of all projects for 2025',
    filter: 'Filter',
    legend: 'Legend',
    
    // Filter
    filterAndSearch: 'Filter & Search',
    clearFilters: 'Clear Filters',
    noProjectsFound: 'No projects found',
    comments: 'Comments',
    decisions: 'Decisions',
    projectsShown: 'Projects Shown',
    searchProjects: 'Search projects...',
    allStatuses: 'All Statuses',
    allMonths: 'All Months',
    allYears: 'All Years',
    status: 'Status',
    month: 'Month',
    year: 'Year',
    active: 'Active',
    completed: 'Completed',
    
    // Status
    activeStatus: 'Active',
    completedStatus: 'Completed',
    pendingStatus: 'Pending',
    planningStatus: 'Planning',
    holdStatus: 'On Hold',
    delayedStatus: 'Delayed',
    
    // Priority
    high: 'High',
    medium: 'Medium',
    low: 'Low',
    
    // Modal
    projectDescription: 'Project Description',
    dates: 'Dates',
    progress: 'Progress',
    teamMembers: 'Team Members',
    tasks: 'Tasks',
    tags: 'Tags',
    startDate: 'Start',
    endDate: 'End',
    
    // Months
    months: [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ],
    
    // Theme
    switchToLight: 'Switch to Light Mode',
    switchToDark: 'Switch to Dark Mode',
  }
};

export const useTranslation = () => {
  const { language, setLanguage } = useProjects();
  
  const t = (key: string): string => {
    const keys = key.split('.');
    let value: any = translations[language];
    
    for (const k of keys) {
      value = value?.[k];
    }
    
    return value || key;
  };
  
  const formatDate = (date: Date): string => {
    if (language === 'he') {
      // Hebrew: DD/MM/YYYY (European format)
      return format(date, 'dd/MM/yyyy', { locale: he });
    } else {
      // English: MM/DD/YYYY (American format)
      return format(date, 'MM/dd/yyyy');
    }
  };
  
  const formatShortDate = (date: Date): string => {
    if (language === 'he') {
      // Hebrew: DD/MM
      return format(date, 'dd/MM', { locale: he });
    } else {
      // English: MM/DD
      return format(date, 'MM/dd');
    }
  };

  const formatLongDate = (date: Date): string => {
    if (language === 'he') {
      // Hebrew: יום שבוע, DD בחודש YYYY
      return format(date, 'EEEE, dd MMMM yyyy', { locale: he });
    } else {
      // English: Weekday, Month DD, YYYY
      return format(date, 'EEEE, MMMM dd, yyyy');
    }
  };
  
  const getMonths = (): string[] => {
    return translations[language].months;
  };
  
  const toggleLanguage = () => {
    const newLanguage = language === 'he' ? 'en' : 'he';
    setLanguage(newLanguage);
    
    // Update document direction for RTL/LTR
    document.documentElement.dir = newLanguage === 'he' ? 'rtl' : 'ltr';
    document.body.dir = newLanguage === 'he' ? 'rtl' : 'ltr';
    
    // Persist language preference
    localStorage.setItem('project-language', newLanguage);
    
    // Update HTML lang attribute for accessibility
    document.documentElement.lang = newLanguage === 'he' ? 'he' : 'en';
  };
  
  const isRTL = language === 'he';
  
  return {
    t,
    language,
    setLanguage,
    toggleLanguage,
    formatDate,
    formatShortDate,
    formatLongDate,
    getMonths,
    isRTL,
  };
};