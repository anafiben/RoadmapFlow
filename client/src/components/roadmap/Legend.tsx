import { getStatusConfig } from '@/utils/statusConfig';
import type { Status } from '@/types';
import { Card } from '@/components/ui/card';

const ALL_STATUSES: Status[] = ['completed', 'active', 'pending', 'planning', 'hold', 'delayed'];

export default function Legend() {
  return (
    <Card className="bg-surface-100/30 backdrop-blur rounded-xl p-4 border border-surface-200/50">
      <h3 className="text-lg font-semibold text-slate-200 mb-3 font-rubik">מקרא</h3>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {ALL_STATUSES.map((status) => {
          const config = getStatusConfig(status);
          return (
            <div key={status} className="flex items-center gap-2">
              <div 
                className="w-4 h-4 rounded-full border border-opacity-50"
                style={{ 
                  background: config.gradient,
                  borderColor: config.color 
                }}
              />
              <span className="text-sm text-slate-300">{config.label.hebrew}</span>
            </div>
          );
        })}
      </div>
    </Card>
  );
}