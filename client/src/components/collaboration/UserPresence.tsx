import { useState, useEffect } from 'react';
import { Eye, Users, Circle } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useTranslation } from '@/hooks/useTranslation';
import { cn } from '@/lib/utils';

interface UserPresenceInfo {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  color: string;
  isActive: boolean;
  lastSeen: Date;
  currentPage?: string;
}

interface UserPresenceProps {
  users: UserPresenceInfo[];
  maxVisible?: number;
  showCurrentPage?: boolean;
  className?: string;
}

export default function UserPresence({ 
  users, 
  maxVisible = 5, 
  showCurrentPage = true,
  className 
}: UserPresenceProps) {
  const { isRTL, t } = useTranslation();
  const [activeUsers, setActiveUsers] = useState<UserPresenceInfo[]>([]);

  useEffect(() => {
    // Filter active users (active in last 5 minutes)
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    const active = users.filter(user => 
      user.isActive && user.lastSeen > fiveMinutesAgo
    );
    setActiveUsers(active);
  }, [users]);

  const visibleUsers = activeUsers.slice(0, maxVisible);
  const hiddenCount = Math.max(0, activeUsers.length - maxVisible);

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const formatLastSeen = (lastSeen: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - lastSeen.getTime();
    const diffMinutes = Math.floor(diffMs / (1000 * 60));

    if (diffMinutes < 1) {
      return isRTL ? 'פעיל כעת' : 'Active now';
    } else if (diffMinutes < 60) {
      return isRTL ? `לפני ${diffMinutes} דקות` : `${diffMinutes}m ago`;
    } else {
      const diffHours = Math.floor(diffMinutes / 60);
      return isRTL ? `לפני ${diffHours} שעות` : `${diffHours}h ago`;
    }
  };

  if (activeUsers.length === 0) {
    return (
      <div className={cn('flex items-center gap-2 text-sm text-slate-400', className)}>
        <Eye className="w-4 h-4" />
        <span>{isRTL ? 'אין משתמשים פעילים' : 'No active users'}</span>
      </div>
    );
  }

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <div className="flex items-center gap-1">
        <Users className="w-4 h-4 text-slate-400" />
        <Badge variant="secondary" className="text-xs">
          {activeUsers.length} {isRTL ? 'פעילים' : 'active'}
        </Badge>
      </div>

      <div className="flex items-center">
        {visibleUsers.map((user, index) => (
          <Tooltip key={user.id}>
            <TooltipTrigger>
              <div 
                className={cn(
                  'relative',
                  index > 0 && (isRTL ? 'mr-2' : '-ml-2')
                )}
              >
                <Avatar className="w-8 h-8 border-2 border-surface-200/50">
                  <AvatarImage src={user.avatar} alt={user.name} />
                  <AvatarFallback 
                    className="text-xs"
                    style={{ backgroundColor: `${user.color}20`, color: user.color }}
                  >
                    {getInitials(user.name)}
                  </AvatarFallback>
                </Avatar>
                
                {/* Active indicator */}
                <Circle 
                  className="absolute -bottom-0.5 -right-0.5 w-3 h-3 fill-green-400 text-green-400"
                />
              </div>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="max-w-xs">
              <div className="space-y-1">
                <p className="font-medium text-sm">{user.name}</p>
                <p className="text-xs text-slate-400">{user.email}</p>
                <p className="text-xs">{formatLastSeen(user.lastSeen)}</p>
                {showCurrentPage && user.currentPage && (
                  <p className="text-xs text-blue-400">
                    {isRTL ? 'צופה ב:' : 'Viewing:'} {user.currentPage}
                  </p>
                )}
              </div>
            </TooltipContent>
          </Tooltip>
        ))}

        {hiddenCount > 0 && (
          <Tooltip>
            <TooltipTrigger>
              <div className={cn(
                'flex items-center justify-center w-8 h-8 rounded-full bg-surface-200/50 border-2 border-surface-200/50 text-xs text-slate-300',
                isRTL ? 'mr-2' : '-ml-2'
              )}>
                +{hiddenCount}
              </div>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              <div className="space-y-1">
                {activeUsers.slice(maxVisible).map(user => (
                  <div key={user.id} className="flex items-center gap-2">
                    <Circle className="w-2 h-2 fill-green-400 text-green-400" />
                    <span className="text-sm">{user.name}</span>
                  </div>
                ))}
              </div>
            </TooltipContent>
          </Tooltip>
        )}
      </div>
    </div>
  );
}