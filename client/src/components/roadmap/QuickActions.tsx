import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FolderPlus, PlusCircle, UserPlus, FileText } from 'lucide-react';

interface QuickActionsProps {
  onCreateProject: () => void;
  onAddTask: () => void;
  onInviteUser: () => void;
  onGenerateReport: () => void;
}

export default function QuickActions({ 
  onCreateProject, 
  onAddTask, 
  onInviteUser, 
  onGenerateReport 
}: QuickActionsProps) {
  return (
    <Card className="bg-surface-100/30 backdrop-blur rounded-xl p-6 border border-surface-200/50">
      <h3 className="text-lg font-semibold text-slate-100 mb-4">פעולות מהירות</h3>
      
      <div className="space-y-2">
        <Button 
          variant="ghost"
          className="w-full justify-start gap-3 text-right bg-surface-200/50 hover:bg-surface-200/70"
          onClick={onCreateProject}
        >
          <FolderPlus className="w-5 h-5 text-primary" />
          <span className="text-slate-100">צור פרויקט חדש</span>
        </Button>
        
        <Button 
          variant="ghost"
          className="w-full justify-start gap-3 text-right bg-surface-200/50 hover:bg-surface-200/70"
          onClick={onAddTask}
        >
          <PlusCircle className="w-5 h-5 text-secondary" />
          <span className="text-slate-100">הוסף משימה</span>
        </Button>
        
        <Button 
          variant="ghost"
          className="w-full justify-start gap-3 text-right bg-surface-200/50 hover:bg-surface-200/70"
          onClick={onInviteUser}
        >
          <UserPlus className="w-5 h-5 text-accent" />
          <span className="text-slate-100">הזמן חבר צוות</span>
        </Button>
        
        <Button 
          variant="ghost"
          className="w-full justify-start gap-3 text-right bg-surface-200/50 hover:bg-surface-200/70"
          onClick={onGenerateReport}
        >
          <FileText className="w-5 h-5 text-red-400" />
          <span className="text-slate-100">צור דוח</span>
        </Button>
      </div>
    </Card>
  );
}
