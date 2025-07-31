import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Folder, CheckCircle, Clock, Users } from 'lucide-react';
import Header from '@/components/common/Header';
import StatsCard from '@/components/roadmap/StatsCard';
import ProjectCard from '@/components/roadmap/ProjectCard';
import DeadlinesList from '@/components/roadmap/DeadlinesList';
import TeamActivity from '@/components/roadmap/TeamActivity';
import QuickActions from '@/components/roadmap/QuickActions';
import { useProjects } from '@/hooks/useProjects';
import { useProjectStore } from '@/store/projectStore';

export default function Dashboard() {
  const { data: projects, isLoading } = useProjects();
  const { stats, deadlines, activities } = useProjectStore();

  const handleCreateProject = () => {
    console.log('Create project');
  };

  const handleAddTask = () => {
    console.log('Add task');
  };

  const handleInviteUser = () => {
    console.log('Invite user');
  };

  const handleGenerateReport = () => {
    console.log('Generate report');
  };

  const mockProjects = [
    {
      id: '1',
      title: 'פלטפורמת למידה דיגיטלית',
      description: 'פיתוח פלטפורמה לניהול קורסים ומשתמשים עם ממשק מודרני',
      status: 'development' as const,
      progress: 75,
      ownerId: '1',
      teamMembers: ['1', '2', '3'],
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: '2',
      title: 'אפליקציית ניהול מלאי',
      description: 'מערכת ניהול מלאי מתקדמת עם דוחות וניתוח נתונים',
      status: 'planning' as const,
      progress: 25,
      ownerId: '1',
      teamMembers: ['1', '2'],
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: '3',
      title: 'מערכת CRM מותאמת אישית',
      description: 'פיתוח מערכת ניהול לקוחות מותאמת לצרכי החברה',
      status: 'testing' as const,
      progress: 90,
      ownerId: '1',
      teamMembers: ['1', '2', '3', '4'],
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  const mockDeadlines = [
    {
      id: '1',
      task: 'סיום פיתוח דף הבית',
      date: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
      priority: 'urgent' as const,
    },
    {
      id: '2',
      task: 'בדיקות QA',
      date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // Day after tomorrow
      priority: 'medium' as const,
    },
    {
      id: '3',
      task: 'הצגת דמו ללקוח',
      date: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000), // 4 days from now
      priority: 'high' as const,
    },
  ];

  const mockActivities = [
    {
      id: '1',
      user: { id: '1', username: 'danny', firstName: 'דני', lastName: 'כהן' },
      action: 'השלים משימה',
      target: 'עיצוב ממשק משתמש חדש',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    },
    {
      id: '2',
      user: { id: '2', username: 'sara', firstName: 'שרה', lastName: 'לוי' },
      action: 'הוסיפה תגובה',
      target: 'בדיקת באגים במערכת',
      timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4 hours ago
    },
    {
      id: '3',
      user: { id: '3', username: 'michal', firstName: 'מיכל', lastName: 'רוזן' },
      action: 'יצרה משימה חדשה',
      target: 'אינטגרציה עם מערכת התשלומים',
      timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000), // Yesterday
    },
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-dark">
        <Header />
        <main className="flex-1 container mx-auto px-4 py-8">
          <div className="text-center">
            <p className="text-slate-400">טוען נתונים...</p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-dark">
      <Header />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <Card className="bg-surface-100/30 backdrop-blur rounded-xl p-6 border border-surface-200/50">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-2xl font-bold text-slate-100 mb-2 font-rubik">ברוכים הבאים למפת הדרכים</h2>
                <p className="text-slate-400">נהלו את כל הפרויקטים שלכם במקום אחד עם כלים מתקדמים לתכנון ומעקב</p>
              </div>
              <Button 
                className="bg-primary hover:bg-primary/80 text-white px-6 py-3 gap-2"
                onClick={handleCreateProject}
              >
                <Plus className="w-5 h-5" />
                פרויקט חדש
              </Button>
            </div>
            
            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6">
              <StatsCard 
                title="פרויקטים פעילים"
                value={12}
                icon={Folder}
                iconColor="text-primary"
                iconBgColor="bg-primary/20"
              />
              <StatsCard 
                title="משימות הושלמו"
                value={47}
                icon={CheckCircle}
                iconColor="text-secondary"
                iconBgColor="bg-secondary/20"
              />
              <StatsCard 
                title="משימות ממתינות"
                value={23}
                icon={Clock}
                iconColor="text-accent"
                iconBgColor="bg-accent/20"
              />
              <StatsCard 
                title="חברי צוות"
                value={8}
                icon={Users}
                iconColor="text-red-400"
                iconBgColor="bg-red-500/20"
              />
            </div>
          </Card>
        </div>
        
        {/* Main Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recent Projects */}
          <div className="lg:col-span-2">
            <Card className="bg-surface-100/30 backdrop-blur rounded-xl p-6 border border-surface-200/50">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-slate-100">פרויקטים אחרונים</h3>
                <Button variant="link" className="text-primary hover:text-primary/80 text-sm">
                  הצג הכל
                </Button>
              </div>
              
              <div className="space-y-4">
                {mockProjects.map((project) => (
                  <ProjectCard 
                    key={project.id} 
                    project={project} 
                    onClick={() => console.log('Open project:', project.id)}
                  />
                ))}
              </div>
            </Card>
          </div>
          
          {/* Sidebar */}
          <div className="space-y-6">
            <DeadlinesList deadlines={mockDeadlines} />
            <TeamActivity activities={mockActivities} />
            <QuickActions 
              onCreateProject={handleCreateProject}
              onAddTask={handleAddTask}
              onInviteUser={handleInviteUser}
              onGenerateReport={handleGenerateReport}
            />
          </div>
        </div>
      </main>
      
      {/* Footer */}
      <footer className="bg-surface-100/30 backdrop-blur border-t border-surface-200/50 py-6">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">© 2025 מפת דרכים - כל הזכויות שמורות</p>
            <div className="flex items-center gap-4">
              <a href="#" className="text-slate-400 hover:text-slate-200 text-sm">עזרה</a>
              <a href="#" className="text-slate-400 hover:text-slate-200 text-sm">מדיניות פרטיות</a>
              <a href="#" className="text-slate-400 hover:text-slate-200 text-sm">תנאי שימוש</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
