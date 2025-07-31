import { Card } from '@/components/ui/card';
import { Clock } from 'lucide-react';
import { Deadline } from '@/types/project';
import { formatRelativeTime } from '@/utils/date';
import { getPriorityColor } from '@/utils/rtl';

interface DeadlinesListProps {
  deadlines: Deadline[];
}

export default function DeadlinesList({ deadlines }: DeadlinesListProps) {
  return (
    <Card className="bg-surface-100/30 backdrop-blur rounded-xl p-6 border border-surface-200/50">
      <div className="flex items-center gap-2 mb-4">
        <Clock className="w-5 h-5 text-accent" />
        <h3 className="text-lg font-semibold text-slate-100">דדליינים קרובים</h3>
      </div>
      
      <div className="space-y-3">
        {deadlines.map((deadline) => (
          <div key={deadline.id} className="flex items-center gap-3 p-3 bg-surface-200/50 rounded-lg">
            <div className={`w-2 h-2 ${getPriorityColor(deadline.priority)} rounded-full`}></div>
            <div className="flex-1">
              <p className="text-sm font-medium text-slate-100">{deadline.task}</p>
              <p className="text-xs text-slate-400">{formatRelativeTime(deadline.date)}</p>
            </div>
          </div>
        ))}
        
        {deadlines.length === 0 && (
          <p className="text-sm text-slate-400 text-center py-4">אין דדליינים קרובים</p>
        )}
      </div>
    </Card>
  );
}
