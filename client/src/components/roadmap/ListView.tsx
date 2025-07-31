import { useState } from 'react';
import { ChevronDown, ChevronUp, Edit2, Trash2, Eye, Calendar, Clock, Users, Tag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useProjects } from '@/hooks/useProjects';
import { useTranslation } from '@/hooks/useTranslation';
import { useModalStore } from '@/store/modalStore';
import { getStatusConfig } from '@/utils/statusConfig';
import type { IProject } from '@/types';

type SortField = 'reqNumber' | 'title' | 'status' | 'priority' | 'progress' | 'startDate' | 'endDate';
type SortDirection = 'asc' | 'desc';

export default function ListView() {
  const { filteredProjects } = useProjects();
  const { t, formatDate, isRTL } = useTranslation();
  const { openProjectModal, openEditProjectModal, openDeleteModal } = useModalStore();
  
  const [sortField, setSortField] = useState<SortField>('reqNumber');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const getSortedProjects = () => {
    return [...filteredProjects].sort((a, b) => {
      let aValue: any = a[sortField];
      let bValue: any = b[sortField];

      // Special handling for title
      if (sortField === 'title') {
        aValue = isRTL ? a.title.hebrew : a.title.english;
        bValue = isRTL ? b.title.hebrew : b.title.english;
      }

      // Special handling for dates
      if (sortField === 'startDate' || sortField === 'endDate') {
        aValue = aValue ? new Date(aValue).getTime() : 0;
        bValue = bValue ? new Date(bValue).getTime() : 0;
      }

      // Special handling for progress
      if (sortField === 'progress') {
        aValue = aValue || 0;
        bValue = bValue || 0;
      }

      if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  };

  const SortableHeader = ({ field, children }: { field: SortField; children: React.ReactNode }) => (
    <th 
      className={`px-4 py-3 text-left cursor-pointer hover:bg-surface-200/20 transition-colors ${
        isRTL ? 'text-right' : 'text-left'
      }`}
      onClick={() => handleSort(field)}
    >
      <div className="flex items-center gap-2 text-sm font-medium text-slate-300">
        {children}
        {sortField === field && (
          sortDirection === 'asc' ? 
            <ChevronUp className="w-4 h-4" /> : 
            <ChevronDown className="w-4 h-4" />
        )}
      </div>
    </th>
  );

  const getPriorityColor = (priority?: string) => {
    switch (priority) {
      case 'high': return 'text-red-400 bg-red-500/20';
      case 'medium': return 'text-yellow-400 bg-yellow-500/20';
      case 'low': return 'text-green-400 bg-green-500/20';
      default: return 'text-slate-400 bg-slate-500/20';
    }
  };

  const sortedProjects = getSortedProjects();

  if (filteredProjects.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="w-16 h-16 bg-slate-700/50 rounded-full flex items-center justify-center mb-4">
          <Calendar className="w-8 h-8 text-slate-500" />
        </div>
        <h3 className="text-lg font-semibold text-slate-300 mb-2">
          {t('noProjectsFound')}
        </h3>
        <p className="text-slate-400 max-w-md">
          {t('noProjectsFoundDescription')}
        </p>
      </div>
    );
  }

  return (
    <div className="bg-surface-100/50 rounded-lg border border-surface-200/50 overflow-hidden">
      {/* Table Header */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-surface-200/30 border-b border-surface-200/50">
            <tr>
              <SortableHeader field="reqNumber">
                {isRTL ? 'מספר REQ' : 'REQ Number'}
              </SortableHeader>
              <SortableHeader field="title">
                {t('title')}
              </SortableHeader>
              <SortableHeader field="status">
                {t('status')}
              </SortableHeader>
              <SortableHeader field="priority">
                {isRTL ? 'עדיפות' : 'Priority'}
              </SortableHeader>
              <SortableHeader field="progress">
                {t('progress')}
              </SortableHeader>
              <SortableHeader field="startDate">
                {t('startDate')}
              </SortableHeader>
              <SortableHeader field="endDate">
                {t('endDate')}
              </SortableHeader>
              <th className={`px-4 py-3 ${isRTL ? 'text-right' : 'text-left'}`}>
                <span className="text-sm font-medium text-slate-300">
                  {t('actions')}
                </span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-200/30">
            {sortedProjects.map((project, index) => {
              const statusConfig = getStatusConfig(project.status);
              return (
                <tr 
                  key={project.id}
                  className="hover:bg-surface-200/20 transition-colors group"
                >
                  {/* REQ Number */}
                  <td className="px-4 py-4">
                    <span className="font-mono text-sm text-blue-400 font-medium">
                      {project.reqNumber}
                    </span>
                  </td>

                  {/* Title */}
                  <td className="px-4 py-4">
                    <div className="space-y-1">
                      <h3 className="font-medium text-slate-200 line-clamp-1">
                        {isRTL ? project.title.hebrew : project.title.english}
                      </h3>
                      <p className="text-sm text-slate-400 line-clamp-1">
                        {isRTL ? project.description.hebrew : project.description.english}
                      </p>
                    </div>
                  </td>

                  {/* Status */}
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: statusConfig.color }}
                      />
                      <span className="text-sm text-slate-300">
                        {isRTL ? statusConfig.label.hebrew : statusConfig.label.english}
                      </span>
                    </div>
                  </td>

                  {/* Priority */}
                  <td className="px-4 py-4">
                    {project.priority ? (
                      <span className={`px-2 py-1 rounded text-xs font-medium ${getPriorityColor(project.priority)}`}>
                        {t(project.priority)}
                      </span>
                    ) : (
                      <span className="text-slate-500 text-sm">-</span>
                    )}
                  </td>

                  {/* Progress */}
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-surface-200/50 rounded-full h-2 max-w-[80px]">
                        <div 
                          className="h-full bg-primary rounded-full transition-all duration-300"
                          style={{ width: `${project.progress || 0}%` }}
                        />
                      </div>
                      <span className="text-sm text-slate-400 min-w-[35px]">
                        {project.progress || 0}%
                      </span>
                    </div>
                  </td>

                  {/* Start Date */}
                  <td className="px-4 py-4">
                    {project.startDate ? (
                      <div className="flex items-center gap-2 text-sm text-slate-400">
                        <Calendar className="w-4 h-4" />
                        {formatDate(project.startDate)}
                      </div>
                    ) : (
                      <span className="text-slate-500 text-sm">-</span>
                    )}
                  </td>

                  {/* End Date */}
                  <td className="px-4 py-4">
                    {project.endDate ? (
                      <div className="flex items-center gap-2 text-sm text-slate-400">
                        <Clock className="w-4 h-4" />
                        {formatDate(project.endDate)}
                      </div>
                    ) : (
                      <span className="text-slate-500 text-sm">-</span>
                    )}
                  </td>

                  {/* Actions */}
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openProjectModal(project)}
                        className="p-2 text-slate-400 hover:text-slate-200 hover:bg-surface-200/50"
                        title={isRTL ? 'הצג פרטים' : 'View Details'}
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openEditProjectModal(project)}
                        className="p-2 text-slate-400 hover:text-blue-400 hover:bg-blue-500/10"
                        title={isRTL ? 'ערוך' : 'Edit'}
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openDeleteModal(project)}
                        className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-500/10"
                        title={isRTL ? 'מחק' : 'Delete'}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="px-4 py-3 bg-surface-200/20 border-t border-surface-200/30">
        <div className="flex items-center justify-between text-sm text-slate-400">
          <div>
            {isRTL ? 
              `מציג ${sortedProjects.length} פרויקטים` :
              `Showing ${sortedProjects.length} projects`
            }
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1">
              <Users className="w-4 h-4" />
              <span>{sortedProjects.reduce((total, p) => total + (p.teamMembers?.length || 0), 0)}</span>
            </div>
            <div className="flex items-center gap-1">
              <Tag className="w-4 h-4" />
              <span>{sortedProjects.reduce((total, p) => total + (p.tags?.length || 0), 0)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}