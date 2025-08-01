import { useState } from 'react';
import { LogIn, Shield, User, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useTranslation } from '@/hooks/useTranslation';

interface LoginFormProps {
  onLogin?: () => void;
  error?: string;
  isLoading?: boolean;
}

export default function LoginForm({ onLogin, error, isLoading }: LoginFormProps) {
  const { isRTL } = useTranslation();

  const handleLoginClick = () => {
    // Redirect to Replit Auth
    window.location.href = '/api/login';
  };

  return (
    <div className="min-h-screen bg-gradient-dark flex items-center justify-center p-4">
      <Card className="w-full max-w-md bg-surface-100/30 backdrop-blur border-surface-200/50">
        <CardHeader className="text-center pb-6">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <CardTitle className="text-2xl text-slate-100 font-rubik">
            {isRTL ? 'כניסה למערכת' : 'Sign In'}
          </CardTitle>
          <p className="text-slate-400 text-sm">
            {isRTL 
              ? 'כניסה מאובטחת עם Replit'
              : 'Secure login with Replit'
            }
          </p>
        </CardHeader>

        <CardContent className="space-y-6">
          {error && (
            <Alert className="border-red-500/30 bg-red-500/10">
              <AlertDescription className="text-red-300">
                {error}
              </AlertDescription>
            </Alert>
          )}

          <div className="space-y-4">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-surface-200/30 border border-surface-300/30">
              <User className="w-5 h-5 text-slate-400" />
              <span className="text-sm text-slate-300">
                {isRTL ? 'משתמש Replit' : 'Replit User'}
              </span>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-lg bg-surface-200/30 border border-surface-300/30">
              <Lock className="w-5 h-5 text-slate-400" />
              <span className="text-sm text-slate-300">
                {isRTL ? 'אימות מאובטח' : 'Secure Authentication'}
              </span>
            </div>
          </div>

          <Button 
            onClick={handleLoginClick}
            disabled={isLoading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 text-base font-medium"
          >
            <LogIn className="w-5 h-5 mr-2" />
            {isLoading 
              ? (isRTL ? 'מתחבר...' : 'Signing in...')
              : (isRTL ? 'כניסה עם Replit' : 'Sign in with Replit')
            }
          </Button>

          <div className="text-center text-xs text-slate-500 space-y-2">
            <p>
              {isRTL 
                ? 'אבטחה ברמה ארגונית'
                : 'Enterprise-grade security'
              }
            </p>
            <div className="flex items-center justify-center gap-4 text-xs">
              <span className="flex items-center gap-1">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                {isRTL ? 'הצפנה' : 'Encrypted'}
              </span>
              <span className="flex items-center gap-1">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                {isRTL ? 'מאובטח' : 'Secure'}
              </span>
              <span className="flex items-center gap-1">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                {isRTL ? 'פרטי' : 'Private'}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}