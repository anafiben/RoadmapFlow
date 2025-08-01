import { useState, useEffect } from 'react';
import { Wifi, WifiOff, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/hooks/useTranslation';
import { cn } from '@/lib/utils';

interface RealtimeIndicatorProps {
  isConnected: boolean;
  lastSync?: Date;
  pendingChanges?: number;
  className?: string;
}

export default function RealtimeIndicator({ 
  isConnected, 
  lastSync, 
  pendingChanges = 0,
  className 
}: RealtimeIndicatorProps) {
  const { isRTL, t } = useTranslation();
  const [lastSyncText, setLastSyncText] = useState<string>('');

  useEffect(() => {
    if (!lastSync) return;

    const updateSyncText = () => {
      const now = new Date();
      const diffMs = now.getTime() - lastSync.getTime();
      const diffSeconds = Math.floor(diffMs / 1000);
      const diffMinutes = Math.floor(diffSeconds / 60);

      if (diffSeconds < 30) {
        setLastSyncText(isRTL ? 'עודכן כעת' : 'Just now');
      } else if (diffSeconds < 60) {
        setLastSyncText(isRTL ? `לפני ${diffSeconds} שניות` : `${diffSeconds}s ago`);
      } else if (diffMinutes < 60) {
        setLastSyncText(isRTL ? `לפני ${diffMinutes} דקות` : `${diffMinutes}m ago`);
      } else {
        setLastSyncText(lastSync.toLocaleTimeString(isRTL ? 'he-IL' : 'en-US', {
          hour: '2-digit',
          minute: '2-digit'
        }));
      }
    };

    updateSyncText();
    const interval = setInterval(updateSyncText, 30000); // Update every 30 seconds

    return () => clearInterval(interval);
  }, [lastSync, isRTL]);

  const getStatusIcon = () => {
    if (!isConnected) {
      return <WifiOff className="w-3 h-3 text-red-400" />;
    }
    if (pendingChanges > 0) {
      return <Clock className="w-3 h-3 text-yellow-400" />;
    }
    return <CheckCircle className="w-3 h-3 text-green-400" />;
  };

  const getStatusText = () => {
    if (!isConnected) {
      return isRTL ? 'לא מחובר' : 'Offline';
    }
    if (pendingChanges > 0) {
      return isRTL ? `${pendingChanges} שינויים ממתינים` : `${pendingChanges} pending`;
    }
    return isRTL ? 'מסונכרן' : 'Synced';
  };

  const getStatusColor = () => {
    if (!isConnected) return 'bg-red-500/20 text-red-300 border-red-500/30';
    if (pendingChanges > 0) return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30';
    return 'bg-green-500/20 text-green-300 border-green-500/30';
  };

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <Badge className={cn('text-xs font-medium', getStatusColor())}>
        {getStatusIcon()}
        <span className="mr-1">{getStatusText()}</span>
      </Badge>
      
      {lastSync && isConnected && (
        <span className="text-xs text-slate-400">
          {isRTL ? 'עודכן לאחרונה:' : 'Last sync:'} {lastSyncText}
        </span>
      )}
      
      {!isConnected && (
        <div className="flex items-center gap-1 text-xs text-red-400">
          <AlertCircle className="w-3 h-3" />
          <span>{isRTL ? 'ינסה להתחבר מחדש...' : 'Reconnecting...'}</span>
        </div>
      )}
    </div>
  );
}