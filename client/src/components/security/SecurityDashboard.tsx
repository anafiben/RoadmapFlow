import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { 
  Shield, 
  AlertTriangle, 
  Activity, 
  Users, 
  Eye,
  Lock,
  TrendingUp,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useAuth } from '@/hooks/useAuth';
import { useTranslation } from '@/hooks/useTranslation';
import { handleAuthError } from '@/lib/authUtils';

interface SecurityEvent {
  id: string;
  eventType: string;
  userId?: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  details: Record<string, any>;
  timestamp: string;
  resolved: boolean;
}

interface AuditLog {
  id: string;
  userId?: string;
  action: string;
  resource: string;
  resourceId?: string;
  details: Record<string, any>;
  timestamp: string;
}

interface SecurityStatus {
  status: string;
  recentEvents: number;
  criticalEvents: number;
  lastCheck: string;
}

export default function SecurityDashboard() {
  const { user, isAdmin } = useAuth();
  const { isRTL } = useTranslation();
  const [selectedTab, setSelectedTab] = useState('overview');

  // Security status query
  const { data: securityStatus, isLoading: statusLoading } = useQuery({
    queryKey: ['/api/security/status'],
    enabled: isAdmin(),
    refetchInterval: 30000, // Refresh every 30 seconds
    onError: (error: Error) => {
      handleAuthError(error);
    }
  });

  // Security events query
  const { data: securityEvents = [], isLoading: eventsLoading } = useQuery({
    queryKey: ['/api/admin/security-events', { limit: 50 }],
    enabled: isAdmin(),
    onError: (error: Error) => {
      handleAuthError(error);
    }
  });

  // Audit logs query
  const { data: auditLogs = [], isLoading: logsLoading } = useQuery({
    queryKey: ['/api/admin/audit-logs', { limit: 50 }],
    enabled: isAdmin(),
    onError: (error: Error) => {
      handleAuthError(error);
    }
  });

  if (!isAdmin()) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <Alert className="max-w-md">
          <Lock className="w-4 h-4" />
          <AlertDescription>
            {isRTL 
              ? 'נדרשות הרשאות ניהול למעקב אבטחה'
              : 'Admin permissions required to view security dashboard'
            }
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'bg-red-500/20 text-red-300 border-red-500/30';
      case 'high':
        return 'bg-orange-500/20 text-orange-300 border-orange-500/30';
      case 'medium':
        return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30';
      case 'low':
        return 'bg-green-500/20 text-green-300 border-green-500/30';
      default:
        return 'bg-gray-500/20 text-gray-300 border-gray-500/30';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString(isRTL ? 'he-IL' : 'en-US');
  };

  const getEventTypeDisplay = (eventType: string) => {
    const types: Record<string, { en: string; he: string }> = {
      'LOGIN_SUCCESS': { en: 'Login Success', he: 'התחברות מוצלחת' },
      'LOGIN_FAILED': { en: 'Login Failed', he: 'התחברות נכשלה' },
      'LOGOUT': { en: 'Logout', he: 'התנתקות' },
      'SESSION_EXPIRED': { en: 'Session Expired', he: 'תפוגת הפעלה' },
      'UNAUTHORIZED_ACCESS_ATTEMPT': { en: 'Unauthorized Access', he: 'ניסיון גישה לא מורשה' },
      'SUSPICIOUS_ACTIVITY': { en: 'Suspicious Activity', he: 'פעילות חשודה' },
      'ACCOUNT_LOCKED': { en: 'Account Locked', he: 'חשבון נחסם' }
    };
    
    return types[eventType]?.[isRTL ? 'he' : 'en'] || eventType;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-orange-600 rounded-lg flex items-center justify-center">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-100 font-rubik">
              {isRTL ? 'לוח בקרת אבטחה' : 'Security Dashboard'}
            </h1>
            <p className="text-slate-400">
              {isRTL 
                ? 'מעקב וניטור אירועי אבטחה'
                : 'Monitor and track security events'
              }
            </p>
          </div>
        </div>
        
        <Badge 
          className={`text-sm ${
            securityStatus?.status === 'operational' 
              ? 'bg-green-500/20 text-green-300 border-green-500/30'
              : 'bg-red-500/20 text-red-300 border-red-500/30'
          }`}
        >
          <Activity className="w-4 h-4 mr-1" />
          {securityStatus?.status || 'Unknown'}
        </Badge>
      </div>

      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
        <TabsList className="bg-surface-200/30">
          <TabsTrigger value="overview" className="text-slate-300">
            {isRTL ? 'סקירה' : 'Overview'}
          </TabsTrigger>
          <TabsTrigger value="events" className="text-slate-300">
            {isRTL ? 'אירועים' : 'Events'}
          </TabsTrigger>
          <TabsTrigger value="audit" className="text-slate-300">
            {isRTL ? 'יומן ביקורת' : 'Audit Log'}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Overview Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="bg-surface-100/30 backdrop-blur border-surface-200/50">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Shield className="w-5 h-5 text-green-400" />
                    <span className="text-sm text-slate-300">
                      {isRTL ? 'סטטוס' : 'Status'}
                    </span>
                  </div>
                  {securityStatus?.status === 'operational' ? (
                    <CheckCircle className="w-5 h-5 text-green-400" />
                  ) : (
                    <XCircle className="w-5 h-5 text-red-400" />
                  )}
                </div>
                <p className="text-lg font-bold text-slate-200 mt-2">
                  {securityStatus?.status || 'Unknown'}
                </p>
              </CardContent>
            </Card>

            <Card className="bg-surface-100/30 backdrop-blur border-surface-200/50">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Activity className="w-5 h-5 text-blue-400" />
                    <span className="text-sm text-slate-300">
                      {isRTL ? 'אירועים אחרונים' : 'Recent Events'}
                    </span>
                  </div>
                  <TrendingUp className="w-5 h-5 text-blue-400" />
                </div>
                <p className="text-lg font-bold text-slate-200 mt-2">
                  {securityStatus?.recentEvents || 0}
                </p>
              </CardContent>
            </Card>

            <Card className="bg-surface-100/30 backdrop-blur border-surface-200/50">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-red-400" />
                    <span className="text-sm text-slate-300">
                      {isRTL ? 'אירועים קריטיים' : 'Critical Events'}
                    </span>
                  </div>
                  <Badge className="bg-red-500/20 text-red-300 text-xs">
                    {securityStatus?.criticalEvents || 0}
                  </Badge>
                </div>
                <p className="text-lg font-bold text-slate-200 mt-2">
                  {securityStatus?.criticalEvents || 0}
                </p>
              </CardContent>
            </Card>

            <Card className="bg-surface-100/30 backdrop-blur border-surface-200/50">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-purple-400" />
                    <span className="text-sm text-slate-300">
                      {isRTL ? 'משתמשים פעילים' : 'Active Users'}
                    </span>
                  </div>
                  <Eye className="w-5 h-5 text-purple-400" />
                </div>
                <p className="text-lg font-bold text-slate-200 mt-2">
                  {user ? '1' : '0'}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Recent Critical Events */}
          {securityEvents.length > 0 && (
            <Card className="bg-surface-100/30 backdrop-blur border-surface-200/50">
              <CardHeader>
                <CardTitle className="text-lg text-slate-200 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-red-400" />
                  {isRTL ? 'אירועי אבטחה אחרונים' : 'Recent Security Events'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {securityEvents.slice(0, 5).map((event: SecurityEvent) => (
                    <div key={event.id} className="flex items-center justify-between p-3 rounded-lg bg-surface-200/20">
                      <div className="flex items-center gap-3">
                        <Badge className={`text-xs ${getSeverityColor(event.severity)}`}>
                          {event.severity}
                        </Badge>
                        <span className="text-sm text-slate-300">
                          {getEventTypeDisplay(event.eventType)}
                        </span>
                      </div>
                      <span className="text-xs text-slate-500">
                        {formatDate(event.timestamp)}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="events" className="space-y-6">
          <Card className="bg-surface-100/30 backdrop-blur border-surface-200/50">
            <CardHeader>
              <CardTitle className="text-lg text-slate-200">
                {isRTL ? 'אירועי אבטחה' : 'Security Events'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {eventsLoading ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                </div>
              ) : securityEvents.length === 0 ? (
                <div className="text-center py-8 text-slate-400">
                  {isRTL ? 'אין אירועי אבטחה' : 'No security events found'}
                </div>
              ) : (
                <div className="space-y-2">
                  {securityEvents.map((event: SecurityEvent) => (
                    <div key={event.id} className="p-4 rounded-lg bg-surface-200/20 border border-surface-300/20">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <Badge className={`text-xs ${getSeverityColor(event.severity)}`}>
                            {event.severity}
                          </Badge>
                          <span className="text-sm font-medium text-slate-200">
                            {getEventTypeDisplay(event.eventType)}
                          </span>
                        </div>
                        <span className="text-xs text-slate-500">
                          {formatDate(event.timestamp)}
                        </span>
                      </div>
                      {event.details && Object.keys(event.details).length > 0 && (
                        <div className="text-xs text-slate-400 mt-2">
                          <pre className="bg-surface-300/30 p-2 rounded text-xs overflow-x-auto">
                            {JSON.stringify(event.details, null, 2)}
                          </pre>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="audit" className="space-y-6">
          <Card className="bg-surface-100/30 backdrop-blur border-surface-200/50">
            <CardHeader>
              <CardTitle className="text-lg text-slate-200">
                {isRTL ? 'יומן ביקורת' : 'Audit Log'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {logsLoading ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                </div>
              ) : auditLogs.length === 0 ? (
                <div className="text-center py-8 text-slate-400">
                  {isRTL ? 'אין רשומות ביקורת' : 'No audit logs found'}
                </div>
              ) : (
                <div className="space-y-2">
                  {auditLogs.map((log: AuditLog) => (
                    <div key={log.id} className="p-4 rounded-lg bg-surface-200/20 border border-surface-300/20">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <Badge className="text-xs bg-blue-500/20 text-blue-300 border-blue-500/30">
                            {log.action}
                          </Badge>
                          <span className="text-sm text-slate-300">
                            {log.resource}
                          </span>
                          {log.resourceId && (
                            <span className="text-xs text-slate-500">
                              #{log.resourceId.slice(0, 8)}
                            </span>
                          )}
                        </div>
                        <span className="text-xs text-slate-500">
                          {formatDate(log.timestamp)}
                        </span>
                      </div>
                      {log.details && Object.keys(log.details).length > 0 && (
                        <div className="text-xs text-slate-400 mt-2">
                          <pre className="bg-surface-300/30 p-2 rounded text-xs overflow-x-auto">
                            {JSON.stringify(log.details, null, 2)}
                          </pre>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}