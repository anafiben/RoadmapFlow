import { useEffect } from "react";
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import ProjectModal from "@/components/roadmap/ProjectModal";
import AddProjectModal from "@/components/modals/AddProjectModal";
import EditProjectModal from "@/components/modals/EditProjectModal";
import DeleteConfirmModal from "@/components/modals/DeleteConfirmModal";
import ExportModal from "@/components/export/ExportModal";
import ImportModal from "@/components/import/ImportModal";
import ErrorBoundary from "@/components/common/ErrorBoundary";
import { useTranslation } from "@/hooks/useTranslation";
import { useModalStore } from "@/store/modalStore";
import { useProjects } from "@/hooks/useProjects";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import { useToast } from "@/hooks/use-toast";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/Dashboard";
import Roadmap from "@/pages/Roadmap";
import Reports from "@/pages/Reports";
import SmartSearchDemo from "@/pages/SmartSearchDemo";
import PerformanceDashboard from "@/pages/PerformanceDashboard";
import "@/styles/rtl.css";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/roadmap" component={Roadmap} />
      <Route path="/reports" component={Reports} />
      <Route path="/search" component={SmartSearchDemo} />
      <Route path="/performance" component={PerformanceDashboard} />
      <Route component={NotFound} />
    </Switch>
  );
}

function AppContent() {
  const { isRTL, t } = useTranslation();
  const { 
    isAddProjectModalOpen,
    closeAddProjectModal,
    isEditProjectModalOpen,
    editingProject,
    closeEditProjectModal,
    isDeleteModalOpen,
    deletingProject,
    closeDeleteModal,
    isExportModalOpen,
    closeExportModal,
    isImportModalOpen,
    closeImportModal
  } = useModalStore();
  
  // Initialize keyboard shortcuts
  useKeyboardShortcuts();
  const { deleteProject } = useProjects();
  const { toast } = useToast();
  
  useEffect(() => {
    document.documentElement.dir = isRTL ? 'rtl' : 'ltr';
    document.documentElement.lang = isRTL ? 'he' : 'en';
  }, [isRTL]);

  const handleConfirmDelete = async () => {
    if (!deletingProject) return;
    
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
    }
  };

  return (
    <div className={`min-h-screen bg-gradient-dark custom-scrollbar ${isRTL ? 'text-right' : 'text-left'}`} dir={isRTL ? 'rtl' : 'ltr'}>
      <Toaster />
      <Router />
      <ProjectModal />
      
      {/* CRUD Modals */}
      <AddProjectModal 
        isOpen={isAddProjectModalOpen}
        onClose={closeAddProjectModal}
      />
      
      <EditProjectModal
        isOpen={isEditProjectModalOpen}
        project={editingProject}
        onClose={closeEditProjectModal}
      />
      
      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        project={deletingProject}
        onConfirm={handleConfirmDelete}
        onCancel={closeDeleteModal}
      />
      
      <ExportModal
        isOpen={isExportModalOpen}
        onClose={closeExportModal}
      />
      
      <ImportModal
        isOpen={isImportModalOpen}
        onClose={closeImportModal}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <AppContent />
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
