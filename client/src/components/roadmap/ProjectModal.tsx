import { useEffect, useState } from 'react';
import { X, Calendar, Clock, User, CheckCircle, Edit2, Trash2, MessageSquare, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useModalStore } from '@/store/modalStore';
import { useTranslation } from '@/hooks/useTranslation';
import { useToast } from '@/hooks/use-toast';
import { useProjects } from '@/hooks/useProjects';
import { useComments } from '@/hooks/useComments';
import { getStatusConfig } from '@/utils/statusConfig';
import CommentsSection from '@/components/comments/CommentsSection';
import DecisionLog from '@/components/decisions/DecisionLog';
import type { IProject } from '@/types';

interface ProjectModalProps {
  project: IProject;
}

const ProjectModalContent = ({ project }: ProjectModalProps) => {
  const statusConfig = getStatusConfig(project.status);
  const { t, formatDate, formatShortDate, isRTL } = useTranslation();
  const { openEditProjectModal, openDeleteModal, closeProjectModal } = useModalStore();
  const { getUnreadCount, getDecisionsByProject } = useComments();
  const [showComments, setShowComments] = useState(false);
  const [showDecisions, setShowDecisions] = useState(false);
  
  const unreadCommentsCount = getUnreadCount(project.id);
  const decisionsCount = getDecisionsByProject(project.id).length;

  const handleEdit = () => {
    closeProjectModal();
    openEditProjectModal(project);
  };

  const handleDelete = () => {
    closeProjectModal();
    openDeleteModal(project);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-3">
        {/* Action Buttons */}
        <div className={`flex items-center gap-2 ${isRTL ? 'justify-start' : 'justify-end'}`}>
          <Button
            onClick={handleEdit}
            size="sm"
            className="bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2"
          >
            <Edit2 className="w-4 h-4" />
            {isRTL ? 'ערוך' : 'Edit'}
          </Button>
          <Button
            onClick={() => setShowComments(true)}
            size="sm"
            className="bg-green-600 hover:bg-green-700 text-white flex items-center gap-2 relative"
          >
            <MessageSquare className="w-4 h-4" />
            {isRTL ? 'הערות' : 'Comments'}
            {unreadCommentsCount > 0 && (
              <span className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center text-xs text-white font-bold">
                {unreadCommentsCount}
              </span>
            )}
          </Button>
          <Button
            onClick={() => setShowDecisions(true)}
            size="sm"
            className="bg-purple-600 hover:bg-purple-700 text-white flex items-center gap-2"
          >
            <Settings className="w-4 h-4" />
            {isRTL ? 'החלטות' : 'Decisions'}
            {decisionsCount > 0 && (
              <span className="bg-purple-800/50 text-purple-200 text-xs px-1.5 py-0.5 rounded-full ml-1">
                {decisionsCount}
              </span>
            )}
          </Button>
          <Button
            onClick={handleDelete}
            size="sm"
            variant="destructive"
            className="flex items-center gap-2"
          >
            <Trash2 className="w-4 h-4" />
            {isRTL ? 'מחק' : 'Delete'}
          </Button>
        </div>
        <div className="flex items-center gap-3">
          <div 
            className="w-4 h-4 rounded-full"
            style={{ backgroundColor: statusConfig.color }}
          />
          <span className="text-sm font-medium text-slate-300">
            {project.reqNumber}
          </span>
          <span className="text-xs px-2 py-1 rounded-full text-slate-200"
                style={{ backgroundColor: `${statusConfig.color}20` }}>
            {isRTL ? statusConfig.label.hebrew : statusConfig.label.english}
          </span>
        </div>
        
        <h2 className={`text-2xl font-bold text-slate-100 font-rubik leading-tight ${isRTL ? 'text-right' : 'text-left'}`}>
          {isRTL ? project.title.hebrew : project.title.english}
        </h2>
        
        {isRTL && project.title.english && (
          <p className="text-lg text-slate-300 font-medium text-left">
            {project.title.english}
          </p>
        )}
        
        {!isRTL && project.title.hebrew && (
          <p className="text-lg text-slate-300 font-medium text-right">
            {project.title.hebrew}
          </p>
        )}
      </div>

      {/* Project Details */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-surface-200/30 border-surface-300/50 p-4">
          <div className="flex items-center gap-2 mb-2">
            <Calendar className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium text-slate-300">{t('dates')}</span>
          </div>
          <div className={`space-y-1 text-sm text-slate-400 ${isRTL ? 'text-right' : 'text-left'}`}>
            {project.startDate && (
              <div>{t('startDate')}: {formatDate(project.startDate)}</div>
            )}
            {project.endDate && (
              <div>{t('endDate')}: {formatDate(project.endDate)}</div>
            )}
          </div>
        </Card>

        <Card className="bg-surface-200/30 border-surface-300/50 p-4">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle className="w-4 h-4 text-secondary" />
            <span className="text-sm font-medium text-slate-300">{t('progress')}</span>
          </div>
          <div className="space-y-2">
            <div className="text-2xl font-bold text-slate-200">
              {project.progress || 0}%
            </div>
            <div className="w-full bg-surface-300/50 rounded-full h-2">
              <div 
                className="h-2 rounded-full transition-all duration-300"
                style={{ 
                  width: `${project.progress || 0}%`,
                  background: statusConfig.gradient 
                }}
              />
            </div>
          </div>
        </Card>

        <Card className="bg-surface-200/30 border-surface-300/50 p-4">
          <div className="flex items-center gap-2 mb-2">
            <User className="w-4 h-4 text-accent" />
            <span className="text-sm font-medium text-slate-300">{t('team')}</span>
          </div>
          <div className="text-sm text-slate-400">
            {project.teamMembers?.length || 0} {t('teamMembers')}
          </div>
        </Card>
      </div>

      {/* Description */}
      <Card className="bg-surface-200/30 border-surface-300/50 p-6">
        <h3 className="text-lg font-semibold text-slate-200 mb-3 font-rubik">{t('projectDescription')}</h3>
        <p className={`text-slate-300 leading-relaxed ${isRTL ? 'text-right' : 'text-left'}`}>
          {isRTL ? project.description.hebrew : project.description.english}
        </p>
        {isRTL && project.description.english && (
          <p className="text-slate-400 leading-relaxed mt-3 text-left text-sm">
            {project.description.english}
          </p>
        )}
        {!isRTL && project.description.hebrew && (
          <p className="text-slate-400 leading-relaxed mt-3 text-right text-sm">
            {project.description.hebrew}
          </p>
        )}
      </Card>

      {/* Tasks */}
      {project.tasks && project.tasks.length > 0 && (
        <Card className="bg-surface-200/30 border-surface-300/50 p-6">
          <h3 className="text-lg font-semibold text-slate-200 mb-4 font-rubik">
            {t('tasks')} ({project.tasks.length})
          </h3>
          <div className="space-y-3 max-h-60 overflow-y-auto">
            {project.tasks.map((task) => {
              const taskStatusConfig = getStatusConfig(task.status);
              return (
                <div 
                  key={task.id}
                  className="flex items-center gap-3 p-3 rounded-lg bg-surface-100/20 hover:bg-surface-100/30 transition-colors"
                >
                  <div 
                    className="w-3 h-3 rounded-full flex-shrink-0"
                    style={{ backgroundColor: taskStatusConfig.color }}
                  />
                  <div className="flex-1 min-w-0">
                    <div className={`font-medium text-slate-200 ${isRTL ? 'text-right' : 'text-left'}`}>
                      {isRTL ? task.title.hebrew : task.title.english}
                    </div>
                    <div className="flex items-center gap-4 mt-1 text-xs text-slate-400">
                      <span>{isRTL ? taskStatusConfig.label.hebrew : taskStatusConfig.label.english}</span>
                      {task.startDate && (
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {formatShortDate(task.startDate)}
                        </span>
                      )}
                      {task.priority && (
                        <span className={`px-2 py-0.5 rounded text-xs ${
                          task.priority === 'high' ? 'bg-red-500/20 text-red-300' :
                          task.priority === 'medium' ? 'bg-yellow-500/20 text-yellow-300' :
                          'bg-green-500/20 text-green-300'
                        }`}>
                          {t(task.priority)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* Tags */}
      {project.tags && project.tags.length > 0 && (
        <div>
          <h4 className="text-sm font-medium text-slate-300 mb-2">{t('tags')}</h4>
          <div className="flex flex-wrap gap-2">
            {project.tags.map((tag) => (
              <span 
                key={tag}
                className="px-2 py-1 text-xs bg-primary/20 text-primary-foreground rounded-full"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      )}
      
      {/* Comments Section */}
      <CommentsSection
        project={project}
        isOpen={showComments}
        onClose={() => setShowComments(false)}
      />
      
      {/* Decision Log */}
      <DecisionLog
        project={project}
        isOpen={showDecisions}
        onClose={() => setShowDecisions(false)}
      />
    </div>
  );
};

export default function ProjectModal() {
  const { 
    isProjectModalOpen: isOpen, 
    selectedProject, 
    closeProjectModal: closeModal,
    isDeleteModalOpen,
    deletingProject,
    closeDeleteModal,
    openDeleteModal,
    isEditProjectModalOpen,
    editingProject,
    closeEditProjectModal,
    isAddProjectModalOpen,
    closeAddProjectModal
  } = useModalStore();
  const { deleteProject } = useProjects();
  const { t, isRTL } = useTranslation();
  const { toast } = useToast();
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        closeModal();
      }
    };

    const handleTab = (e: KeyboardEvent) => {
      if (e.key === 'Tab' && isOpen) {
        // Keep focus within modal
        const modal = document.querySelector('[data-modal]');
        if (!modal) return;
        
        const focusableElements = modal.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        const firstElement = focusableElements[0] as HTMLElement;
        const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;

        if (e.shiftKey) {
          if (document.activeElement === firstElement) {
            lastElement?.focus();
            e.preventDefault();
          }
        } else {
          if (document.activeElement === lastElement) {
            firstElement?.focus();
            e.preventDefault();
          }
        }
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.addEventListener('keydown', handleTab);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.removeEventListener('keydown', handleTab);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, closeModal]);

  const handleConfirmDelete = async () => {
    if (!deletingProject) return;
    
    setIsDeleting(true);
    try {
      deleteProject(deletingProject.id);
      
      toast({
        title: isRTL ? 'פרויקט נמחק בהצלחה' : 'Project deleted successfully',
        description: isRTL ? 
          `פרויקט ${deletingProject.title.hebrew} נמחק בהצלחה` : 
          `Project ${deletingProject.title.english} has been deleted successfully`,
      });
      
      closeDeleteModal();
    } catch (error) {
      toast({
        title: isRTL ? 'שגיאה במחיקת פרויקט' : 'Error deleting project',
        description: isRTL ? 'אירעה שגיאה בעת מחיקת הפרויקט' : 'An error occurred while deleting the project',
        variant: 'destructive',
      });
    } finally {
      setIsDeleting(false);
    }
  };

  if (!isOpen || !selectedProject) return null;

  return (
    <>
      {/* Project Details Modal */}
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={closeModal}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      
      {/* Modal */}
      <div 
        data-modal
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-gradient-to-br from-surface-100/95 to-surface-200/95 backdrop-blur-xl rounded-2xl border border-surface-200/50 shadow-2xl transform transition-all duration-300 animate-in fade-in-0 zoom-in-95"
        onClick={(e) => e.stopPropagation()}
        style={{ direction: isRTL ? 'rtl' : 'ltr' }}
      >
        {/* Close Button */}
        <Button
          variant="ghost"
          size="sm"
          className="absolute top-4 left-4 z-10 p-2 rounded-full bg-surface-200/50 hover:bg-surface-200/80 text-slate-400 hover:text-slate-200"
          onClick={closeModal}
        >
          <X className="w-5 h-5" />
        </Button>

        {/* Content */}
        <div className="p-8">
          <ProjectModalContent project={selectedProject} />
        </div>
      </div>
    </div>
    
    {/* Modals */}
    </>
  );
}