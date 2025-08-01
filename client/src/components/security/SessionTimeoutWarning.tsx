import { useState, useEffect } from 'react';
import { AlertTriangle, Clock, LogOut } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useTranslation } from '@/hooks/useTranslation';

interface SessionTimeoutWarningProps {
  show: boolean;
  remainingSeconds: number;
  onExtend: () => void;
  onLogout: () => void;
}

export default function SessionTimeoutWarning({
  show,
  remainingSeconds,
  onExtend,
  onLogout
}: SessionTimeoutWarningProps) {
  const { isRTL } = useTranslation();
  const [timeLeft, setTimeLeft] = useState(remainingSeconds);

  useEffect(() => {
    setTimeLeft(remainingSeconds);
  }, [remainingSeconds]);

  useEffect(() => {
    if (!show || timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          onLogout();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [show, timeLeft, onLogout]);

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!show) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
      <Card className="bg-surface-100 border-orange-500/50 max-w-md mx-4 shadow-xl">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2 text-orange-400">
            <AlertTriangle className="w-5 h-5" />
            {isRTL ? 'התראת פג תוקף הפעלה' : 'Session Timeout Warning'}
          </CardTitle>
        </CardHeader>
        
        <CardContent className="space-y-4">
          <Alert className="border-orange-500/30 bg-orange-500/10">
            <Clock className="w-4 h-4" />
            <AlertDescription className="text-slate-200">
              {isRTL 
                ? `ההפעלה שלך תפוג בעוד ${formatTime(timeLeft)}`
                : `Your session will expire in ${formatTime(timeLeft)}`
              }
            </AlertDescription>
          </Alert>

          <p className="text-sm text-slate-400">
            {isRTL 
              ? 'לחץ על "הארך הפעלה" כדי להמשיך לעבוד, או "התנתק" כדי לסיים.'
              : 'Click "Extend Session" to continue working, or "Logout" to end your session.'
            }
          </p>

          <div className="flex gap-3 pt-2">
            <Button 
              onClick={onExtend}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
              size="sm"
            >
              <Clock className="w-4 h-4 mr-2" />
              {isRTL ? 'הארך הפעלה' : 'Extend Session'}
            </Button>
            
            <Button 
              onClick={onLogout}
              variant="outline"
              className="flex-1 border-slate-600 text-slate-300 hover:bg-slate-700"
              size="sm"
            >
              <LogOut className="w-4 h-4 mr-2" />
              {isRTL ? 'התנתק' : 'Logout'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}