import { Bell, Settings, Map, LayoutDashboard, Folder, Calendar, Users, Plus, Moon, Sun, Languages, BarChart3, Search, Activity } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useProjects } from '@/hooks/useProjects';
import { useTranslation } from '@/hooks/useTranslation';
import { useModalStore } from '@/store/modalStore';
import ViewModeSelector from '@/components/common/ViewModeSelector';

export default function Header() {
  const { stats, theme, toggleTheme } = useProjects();
  const { t, language, toggleLanguage, isRTL } = useTranslation();
  const { openAddProjectModal } = useModalStore();

  return (
    <header className="bg-surface-100/50 backdrop-blur-sm border-b border-surface-200/50 sticky top-0 z-50" data-testid="main-header">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo and Title */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
              <Map className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-100 font-rubik" data-testid="app-title">
                {language === 'he' ? 'מפת דרכים - פרויקטים 2025' : 'Roadmap - Projects 2025'}
              </h1>
              <p className="text-sm text-slate-400" data-testid="project-count">
                {t('projectManagement')} • {stats.total} {t('activeProjects')}
              </p>
            </div>
          </div>
          
          {/* Mobile Menu Button */}
          <button 
            className="md:hidden p-2 text-slate-300 hover:text-primary transition-colors"
            aria-label="Toggle navigation menu"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          
          {/* Navigation */}
          <nav className="hidden md:flex items-center gap-6" role="navigation" aria-label="Main navigation" data-testid="main-navigation">
            <a href="/" className="text-slate-300 hover:text-primary transition-colors flex items-center gap-2">
              <LayoutDashboard className="w-4 h-4" />
              {t('dashboard')}
            </a>
            <a href="/roadmap" className="text-slate-300 hover:text-primary transition-colors flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              {t('roadmap')}
            </a>
            <a href="/reports" className="text-slate-300 hover:text-primary transition-colors flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              {isRTL ? 'דוחות' : 'Reports'}
            </a>
            <a href="/search" className="text-slate-300 hover:text-primary transition-colors flex items-center gap-2">
              <Search className="w-4 h-4" />
              {isRTL ? 'חיפוש חכם' : 'Smart Search'}
            </a>
            <a href="/collaboration" className="text-slate-300 hover:text-primary transition-colors flex items-center gap-2">
              <Users className="w-4 h-4" />
              {isRTL ? 'שיתוף פעולה' : 'Collaboration'}
            </a>
            <a href="/performance" className="text-slate-300 hover:text-primary transition-colors flex items-center gap-2">
              <Activity className="w-4 h-4" />
              {isRTL ? 'ביצועים' : 'Performance'}
            </a>
            <a href="#" className="text-slate-300 hover:text-primary transition-colors flex items-center gap-2">
              <Users className="w-4 h-4" />
              {t('team')}
            </a>
          </nav>
          
          {/* View Mode Selector */}
          <ViewModeSelector />
          
          {/* User Menu */}
          <div className="flex items-center gap-3">
            <Button 
              onClick={openAddProjectModal}
              className="bg-primary hover:bg-primary/90 text-primary-foreground flex items-center gap-2 min-h-[44px] px-4"
              aria-label={`${t('newProject')} - Create new project`}
              data-testid="add-project-button"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">{t('newProject')}</span>
              <span className="sm:hidden">+</span>
            </Button>
            <Button variant="ghost" size="sm" className="p-2 text-slate-400 hover:text-slate-200">
              <Bell className="w-5 h-5" />
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              className="p-2 text-slate-400 hover:text-slate-200"
              onClick={toggleLanguage}
              title={language === 'he' ? 'Switch to English' : 'החלף לעברית'}
              data-testid="language-toggle"
            >
              <Languages className="w-5 h-5" />
              <span className="text-xs ml-1">{language.toUpperCase()}</span>
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              className="p-2 text-slate-400 hover:text-slate-200"
              onClick={toggleTheme}
              title={theme === 'dark' ? t('switchToLight') : t('switchToDark')}
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </Button>
            <Button variant="ghost" size="sm" className="p-2 text-slate-400 hover:text-slate-200">
              <Settings className="w-5 h-5" />
            </Button>
            <div className="w-8 h-8 bg-secondary rounded-full flex items-center justify-center">
              <span className="text-sm font-medium text-white">ד</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
