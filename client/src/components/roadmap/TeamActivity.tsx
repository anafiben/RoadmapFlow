import { Card } from '@/components/ui/card';
import { Activity } from 'lucide-react';
import { TeamActivity } from '@/types/project';
import { formatRelativeTime } from '@/utils/date';

interface TeamActivityProps {
  activities: TeamActivity[];
}

export default function TeamActivityComponent({ activities }: TeamActivityProps) {
  const getAvatarColor = (index: number) => {
    const colors = ['bg-primary', 'bg-secondary', 'bg-accent', 'bg-red-500'];
    return colors[index % colors.length];
  };

  return (
    <Card className="bg-surface-100/30 backdrop-blur rounded-xl p-6 border border-surface-200/50">
      <div className="flex items-center gap-2 mb-4">
        <Activity className="w-5 h-5 text-secondary" />
        <h3 className="text-lg font-semibold text-slate-100">פעילות צוות</h3>
      </div>
      
      <div className="space-y-3">
        {activities.map((activity, index) => (
          <div key={activity.id} className="flex items-start gap-3">
            <div className={`w-8 h-8 ${getAvatarColor(index)} rounded-full flex items-center justify-center text-xs font-medium text-white`}>
              {activity.user.firstName?.charAt(0) || activity.user.username.charAt(0)}
            </div>
            <div className="flex-1">
              <p className="text-sm text-slate-100">
                <span className="font-medium">
                  {activity.user.firstName} {activity.user.lastName}
                </span> {activity.action}
              </p>
              <p className="text-xs text-slate-400">"{activity.target}"</p>
              <p className="text-xs text-slate-500">{formatRelativeTime(activity.timestamp)}</p>
            </div>
          </div>
        ))}
        
        {activities.length === 0 && (
          <p className="text-sm text-slate-400 text-center py-4">אין פעילות אחרונה</p>
        )}
      </div>
    </Card>
  );
}
