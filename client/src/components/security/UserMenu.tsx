import { useState } from 'react';
import { 
  User, 
  LogOut, 
  Settings, 
  Shield, 
  ChevronDown,
  Crown,
  Eye,
  Edit
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useAuth, type AuthUser } from '@/hooks/useAuth';
import { useTranslation } from '@/hooks/useTranslation';

interface UserMenuProps {
  user: AuthUser;
  onLogout?: () => void;
}

export default function UserMenu({ user, onLogout }: UserMenuProps) {
  const { isRTL } = useTranslation();
  const [isLoading, setIsLoading] = useState(false);

  const handleLogout = async () => {
    setIsLoading(true);
    try {
      // Redirect to logout endpoint
      window.location.href = '/api/logout';
    } catch (error) {
      console.error('Logout error:', error);
      setIsLoading(false);
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'admin':
        return <Crown className="w-4 h-4 text-yellow-400" />;
      case 'user':
        return <Edit className="w-4 h-4 text-blue-400" />;
      case 'viewer':
        return <Eye className="w-4 h-4 text-gray-400" />;
      default:
        return <User className="w-4 h-4 text-gray-400" />;
    }
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'admin':
        return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30';
      case 'user':
        return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
      case 'viewer':
        return 'bg-gray-500/20 text-gray-300 border-gray-500/30';
      default:
        return 'bg-gray-500/20 text-gray-300 border-gray-500/30';
    }
  };

  const getInitials = (firstName?: string, lastName?: string) => {
    const first = firstName?.charAt(0)?.toUpperCase() || '';
    const last = lastName?.charAt(0)?.toUpperCase() || '';
    return first + last || user.email?.charAt(0)?.toUpperCase() || 'U';
  };

  const getDisplayName = () => {
    if (user.firstName || user.lastName) {
      return `${user.firstName || ''} ${user.lastName || ''}`.trim();
    }
    return user.email?.split('@')[0] || 'User';
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="ghost" 
          className="flex items-center gap-2 px-3 py-2 h-auto hover:bg-surface-200/30"
        >
          <Avatar className="w-8 h-8">
            <AvatarImage src={user.profileImageUrl || undefined} />
            <AvatarFallback className="text-xs bg-surface-300 text-slate-200">
              {getInitials(user.firstName, user.lastName)}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col items-start text-left">
            <span className="text-sm font-medium text-slate-200 max-w-32 truncate">
              {getDisplayName()}
            </span>
            <div className="flex items-center gap-1">
              {getRoleIcon(user.role)}
              <span className="text-xs text-slate-400 capitalize">
                {user.role}
              </span>
            </div>
          </div>
          <ChevronDown className="w-4 h-4 text-slate-400" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent 
        className="w-64 bg-surface-100 border-surface-200/50 shadow-xl"
        align={isRTL ? "start" : "end"}
        sideOffset={5}
      >
        {/* User Info */}
        <div className="px-3 py-3 border-b border-surface-200/30">
          <div className="flex items-center gap-3">
            <Avatar className="w-10 h-10">
              <AvatarImage src={user.profileImageUrl || undefined} />
              <AvatarFallback className="bg-surface-300 text-slate-200">
                {getInitials(user.firstName, user.lastName)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-200 truncate">
                {getDisplayName()}
              </p>
              <p className="text-xs text-slate-400 truncate">
                {user.email}
              </p>
              <Badge className={`text-xs mt-1 ${getRoleBadgeColor(user.role)}`}>
                {getRoleIcon(user.role)}
                <span className="ml-1 capitalize">{user.role}</span>
              </Badge>
            </div>
          </div>
        </div>

        {/* Menu Items */}
        <div className="py-1">
          <DropdownMenuItem className="flex items-center gap-2 px-3 py-2 text-slate-300 focus:bg-surface-200/30">
            <User className="w-4 h-4" />
            {isRTL ? 'פרופיל' : 'Profile'}
          </DropdownMenuItem>
          
          <DropdownMenuItem className="flex items-center gap-2 px-3 py-2 text-slate-300 focus:bg-surface-200/30">
            <Settings className="w-4 h-4" />
            {isRTL ? 'הגדרות' : 'Settings'}
          </DropdownMenuItem>

          {user.role === 'admin' && (
            <DropdownMenuItem className="flex items-center gap-2 px-3 py-2 text-slate-300 focus:bg-surface-200/30">
              <Shield className="w-4 h-4" />
              {isRTL ? 'ניהול מערכת' : 'Admin Panel'}
            </DropdownMenuItem>
          )}
        </div>

        <DropdownMenuSeparator className="bg-surface-200/30" />

        {/* Logout */}
        <div className="py-1">
          <DropdownMenuItem 
            onClick={handleLogout}
            disabled={isLoading}
            className="flex items-center gap-2 px-3 py-2 text-red-400 focus:bg-red-500/10 focus:text-red-300"
          >
            <LogOut className="w-4 h-4" />
            {isLoading 
              ? (isRTL ? 'מתנתק...' : 'Signing out...')
              : (isRTL ? 'התנתק' : 'Sign out')
            }
          </DropdownMenuItem>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}