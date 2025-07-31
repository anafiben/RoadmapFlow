import { useState } from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useProjects } from '@/hooks/useProjects';
import { useTranslation } from '@/hooks/useTranslation';
import { useToast } from '@/hooks/use-toast';
import ProjectForm from '@/components/forms/ProjectForm';
import type { IProject } from '@/types';

interface EditProjectModalProps {
  isOpen: boolean;
  project: IProject | null;
  onClose: () => void;
}

export default function EditProjectModal({ isOpen, project, onClose }: EditProjectModalProps) {
  const { updateProject } = useProjects();
  const { t, isRTL } = useTranslation();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (data: any) => {
    if (!project) return;
    
    setIsLoading(true);
    
    try {
      const updates: Partial<IProject> = {
        reqNumber: data.reqNumber,
        title: {
          hebrew: data.titleHebrew,
          english: data.titleEnglish,
        },
        description: {
          hebrew: data.descriptionHebrew,
          english: data.descriptionEnglish,
        },
        status: data.status,
        priority: data.priority,
        startDate: data.startDate,
        endDate: data.endDate,
        tags: data.tags ? data.tags.split(',').map((tag: string) => tag.trim()).filter(Boolean) : [],
        updatedAt: new Date(),
      };

      updateProject(project.id, updates);
      
      toast({
        title: isRTL ? 'פרויקט עודכן בהצלחה' : 'Project updated successfully',
        description: isRTL ? 
          `פרויקט ${data.titleHebrew} עודכן בהצלחה` : 
          `Project ${data.titleEnglish} has been updated successfully`,
      });
      
      onClose();
    } catch (error) {
      toast({
        title: isRTL ? 'שגיאה בעדכון פרויקט' : 'Error updating project',
        description: isRTL ? 'אירעה שגיאה בעת עדכון הפרויקט' : 'An error occurred while updating the project',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen || !project) return null;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      
      {/* Modal */}
      <div 
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-gradient-to-br from-surface-100/95 to-surface-200/95 backdrop-blur-xl rounded-2xl border border-surface-200/50 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        style={{ direction: isRTL ? 'rtl' : 'ltr' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-surface-200/50">
          <h2 className="text-2xl font-bold text-slate-100 font-rubik">
            {isRTL ? 'ערוך פרויקט' : 'Edit Project'}
          </h2>
          <Button
            variant="ghost"
            size="sm"
            className="p-2 rounded-full bg-surface-200/50 hover:bg-surface-200/80 text-slate-400 hover:text-slate-200"
            onClick={onClose}
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Content */}
        <div className="p-6">
          <ProjectForm
            initialData={project}
            onSubmit={handleSubmit}
            onCancel={onClose}
            isLoading={isLoading}
          />
        </div>
      </div>
    </div>
  );
}