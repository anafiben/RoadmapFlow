import { useState, useMemo, useCallback } from 'react';
import { DndContext, DragEndEvent, DragStartEvent, DragOverlay, PointerSensor, TouchSensor, useSensor, useSensors, closestCorners } from '@dnd-kit/core';
import { useTranslation } from '@/hooks/useTranslation';
import { useDragAndDrop } from '@/hooks/useDragAndDrop';
import { useModalStore } from '@/store/modalStore';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import DragDropControls from './DragDropControls';
import DroppableMonthCell from './DroppableMonthCell';
import DraggableTaskCard from './DraggableTaskCard';
import type { IProject } from '@/types';
import { eachMonthOfInterval, startOfMonth, endOfMonth } from 'date-fns';

interface DragDropRoadmapGridProps {
  projects: IProject[];
  startDate: Date;
  endDate: Date;
  selectedStatuses?: string[];
  searchQuery?: string;
}

export default function DragDropRoadmapGrid({
  projects,
  startDate,
  endDate,
  selectedStatuses = [],
  searchQuery = ''
}: DragDropRoadmapGridProps) {
  const { t, isRTL } = useTranslation();
  const { openProjectModal } = useModalStore();
  const { dragState, handleDragStart, handleDragEnd } = useDragAndDrop();
  
  // Enable keyboard shortcuts
  useKeyboardShortcuts();

  const [activeTask, setActiveTask] = useState<IProject | null>(null);

  // Configure sensors for better touch support and accessibility
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8, // 8px movement required to start drag (prevents accidental drags)
      },
    }),
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 250, // 250ms delay for touch devices (allows for scrolling)
        tolerance: 5, // 5px tolerance for movement during delay
      },
    })
  );

  // Generate months for the roadmap
  const months = useMemo(() => {
    return eachMonthOfInterval({
      start: startOfMonth(startDate),
      end: endOfMonth(endDate)
    }).map(date => ({
      month: date.getMonth(),
      year: date.getFullYear(),
      date
    }));
  }, [startDate, endDate]);

  // Filter and organize projects by month
  const projectsByMonth = useMemo(() => {
    const filtered = projects.filter(project => {
      // Status filter
      if (selectedStatuses.length > 0 && !selectedStatuses.includes(project.status)) {
        return false;
      }

      // Search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const title = isRTL ? project.title.hebrew : project.title.english;
        return title.toLowerCase().includes(query) ||
               project.reqNumber.toLowerCase().includes(query) ||
               project.teamMembers?.some(member => member.toLowerCase().includes(query));
      }

      return true;
    });

    const monthMap = new Map<string, IProject[]>();

    months.forEach(({ month, year }) => {
      const key = `${year}-${month}`;
      monthMap.set(key, []);
    });

    filtered.forEach(project => {
      if (project.startDate) {
        const projectDate = new Date(project.startDate);
        const projectMonth = projectDate.getMonth();
        const projectYear = projectDate.getFullYear();
        const key = `${projectYear}-${projectMonth}`;
        
        if (monthMap.has(key)) {
          monthMap.get(key)!.push(project);
        }
      }
    });

    return monthMap;
  }, [projects, months, selectedStatuses, searchQuery, isRTL]);

  const handleDragStartEvent = useCallback((event: DragStartEvent) => {
    const { active } = event;
    const task = active.data.current?.task;
    
    if (task) {
      setActiveTask(task);
      handleDragStart(task);
    }
  }, [handleDragStart]);

  const handleDragEndEvent = useCallback(async (event: DragEndEvent) => {
    const { active, over } = event;
    
    setActiveTask(null);

    if (!over || !active.data.current?.task) {
      return;
    }

    const overData = over.data.current;
    
    if (overData?.type === 'month') {
      const targetMonth = overData.month;
      const targetYear = overData.year;
      
      await handleDragEnd(targetMonth, targetYear);
    }
  }, [handleDragEnd]);



  // Multi-select with Ctrl+Click
  const handleTaskClick = useCallback((task: IProject, event?: React.MouseEvent) => {
    if (!dragState.isDragging) {
      if (event?.ctrlKey || event?.metaKey) {
        // Multi-select mode - this will be handled by the DraggableTaskCard
        return;
      }
      openProjectModal(task);
    }
  }, [dragState.isDragging, openProjectModal]);

  return (
    <div className="space-y-6">
      {/* Drag and Drop Controls */}
      <DragDropControls />

      {/* Drag and Drop Context */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStartEvent}
        onDragEnd={handleDragEndEvent}
      >
        {/* Roadmap Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {months.map(({ month, year, date }) => {
            const monthKey = `${year}-${month}`;
            const monthTasks = projectsByMonth.get(monthKey) || [];
            
            return (
              <DroppableMonthCell
                key={monthKey}
                month={month}
                year={year}
                tasks={monthTasks}
                onTaskClick={handleTaskClick}
                className={`min-h-48 ${
                  dragState.isDragging ? 'transition-all duration-200' : ''
                }`}
              />
            );
          })}
        </div>

        {/* Drag Overlay */}
        <DragOverlay>
          {activeTask ? (
            <div className="rotate-3 scale-105">
              <DraggableTaskCard
                task={activeTask}
                className="shadow-2xl border-2 border-blue-500/50 bg-surface-200/90 backdrop-blur-md"
              />
              {selectedCount > 1 && (
                <div className="absolute -top-2 -right-2 bg-purple-500 text-white text-xs px-2 py-1 rounded-full font-bold shadow-lg">
                  {selectedCount}
                </div>
              )}
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      {/* Mobile drag instructions */}
      <div className="md:hidden bg-blue-500/10 border border-blue-500/30 rounded-lg p-3">
        <p className="text-sm text-blue-300 text-center">
          {isRTL ? 
            'לחץ והחזק על משימה כדי לגרור אותה לחודש אחר' :
            'Long press on a task to drag it to another month'
          }
        </p>
      </div>

      {/* Empty state */}
      {projects.length === 0 && (
        <div className="text-center py-12">
          <div className="text-slate-400 mb-4">
            {isRTL ? 'אין פרויקטים להצגה' : 'No projects to display'}
          </div>
        </div>
      )}
    </div>
  );
}