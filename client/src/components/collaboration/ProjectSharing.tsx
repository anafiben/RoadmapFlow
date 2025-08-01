import { useState } from 'react';
import { Share2, Copy, Settings, Trash2, Eye, Edit, Shield, Clock, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useTranslation } from '@/hooks/useTranslation';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface SharePermission {
  userId: string;
  userEmail: string;
  userName: string;
  permission: 'view' | 'edit' | 'admin';
  addedAt: Date;
}

interface ShareLink {
  id: string;
  token: string;
  permission: 'view' | 'edit';
  expiresAt?: Date;
  password?: string;
  maxUses?: number;
  currentUses: number;
  isActive: boolean;
  createdAt: Date;
}

interface ProjectSharingProps {
  projectId: string;
  projectTitle: string;
  isPublic: boolean;
  currentPermissions: SharePermission[];
  shareLinks: ShareLink[];
  onAddUser: (email: string, permission: 'view' | 'edit' | 'admin') => Promise<void>;
  onUpdatePermission: (userId: string, permission: 'view' | 'edit' | 'admin') => Promise<void>;
  onRemoveUser: (userId: string) => Promise<void>;
  onCreateShareLink: (permission: 'view' | 'edit', options?: {
    expiresAt?: Date;
    password?: string;
    maxUses?: number;
  }) => Promise<string>;
  onDeleteShareLink: (linkId: string) => Promise<void>;
  onTogglePublic: (isPublic: boolean) => Promise<void>;
  className?: string;
}

export default function ProjectSharing({
  projectId,
  projectTitle,
  isPublic,
  currentPermissions,
  shareLinks,
  onAddUser,
  onUpdatePermission,
  onRemoveUser,
  onCreateShareLink,
  onDeleteShareLink,
  onTogglePublic,
  className
}: ProjectSharingProps) {
  const { isRTL, t } = useTranslation();
  const { toast } = useToast();
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPermission, setNewUserPermission] = useState<'view' | 'edit' | 'admin'>('view');
  const [isAddingUser, setIsAddingUser] = useState(false);
  const [isCreatingLink, setIsCreatingLink] = useState(false);
  const [linkOptions, setLinkOptions] = useState({
    permission: 'view' as 'view' | 'edit',
    expiresAt: '',
    password: '',
    maxUses: ''
  });

  const handleAddUser = async () => {
    if (!newUserEmail.trim()) return;

    setIsAddingUser(true);
    try {
      await onAddUser(newUserEmail.trim(), newUserPermission);
      setNewUserEmail('');
      toast({
        title: isRTL ? 'משתמש נוסף בהצלחה' : 'User added successfully',
        description: isRTL ? `${newUserEmail} נוסף לפרויקט` : `${newUserEmail} has been added to the project`,
      });
    } catch (error) {
      toast({
        title: isRTL ? 'שגיאה' : 'Error',
        description: isRTL ? 'לא ניתן להוסיף משתמש' : 'Failed to add user',
        variant: 'destructive',
      });
    } finally {
      setIsAddingUser(false);
    }
  };

  const handleCreateShareLink = async () => {
    setIsCreatingLink(true);
    try {
      const options: any = {};
      if (linkOptions.expiresAt) {
        options.expiresAt = new Date(linkOptions.expiresAt);
      }
      if (linkOptions.password) {
        options.password = linkOptions.password;
      }
      if (linkOptions.maxUses) {
        options.maxUses = parseInt(linkOptions.maxUses);
      }

      const link = await onCreateShareLink(linkOptions.permission, options);
      
      // Copy to clipboard
      await navigator.clipboard.writeText(link);
      
      toast({
        title: isRTL ? 'קישור נוצר בהצלחה' : 'Share link created',
        description: isRTL ? 'הקישור הועתק ללוח' : 'Link copied to clipboard',
      });

      // Reset form
      setLinkOptions({
        permission: 'view',
        expiresAt: '',
        password: '',
        maxUses: ''
      });
    } catch (error) {
      toast({
        title: isRTL ? 'שגיאה' : 'Error',
        description: isRTL ? 'לא ניתן ליצור קישור' : 'Failed to create share link',
        variant: 'destructive',
      });
    } finally {
      setIsCreatingLink(false);
    }
  };

  const copyShareLink = async (token: string) => {
    const link = `${window.location.origin}/shared/${token}`;
    await navigator.clipboard.writeText(link);
    toast({
      title: isRTL ? 'הועתק ללוח' : 'Copied to clipboard',
      description: isRTL ? 'הקישור הועתק בהצלחה' : 'Share link copied successfully',
    });
  };

  const getPermissionIcon = (permission: string) => {
    switch (permission) {
      case 'admin': return <Shield className="w-4 h-4 text-red-400" />;
      case 'edit': return <Edit className="w-4 h-4 text-blue-400" />;
      case 'view': return <Eye className="w-4 h-4 text-green-400" />;
      default: return <Eye className="w-4 h-4" />;
    }
  };

  const getPermissionText = (permission: string) => {
    const permissions = {
      admin: isRTL ? 'מנהל' : 'Admin',
      edit: isRTL ? 'עריכה' : 'Edit',
      view: isRTL ? 'צפייה' : 'View'
    };
    return permissions[permission as keyof typeof permissions] || permission;
  };

  return (
    <div className={cn('space-y-6', className)}>
      {/* Public Project Toggle */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            {isRTL ? 'גישה ציבורית' : 'Public Access'}
          </CardTitle>
          <CardDescription>
            {isRTL 
              ? 'אפשר לכל אחד עם הקישור לצפות בפרויקט' 
              : 'Allow anyone with the link to view this project'
            }
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label>{isRTL ? 'פרויקט ציבורי' : 'Make public'}</Label>
              <p className="text-sm text-muted-foreground">
                {isRTL 
                  ? 'הפרויקט יהיה נגיש לצפייה לכל אחד' 
                  : 'Project will be viewable by anyone'
                }
              </p>
            </div>
            <Switch
              checked={isPublic}
              onCheckedChange={onTogglePublic}
            />
          </div>
        </CardContent>
      </Card>

      {/* Add Team Members */}
      <Card>
        <CardHeader>
          <CardTitle>{isRTL ? 'הוסף חברי צוות' : 'Add Team Members'}</CardTitle>
          <CardDescription>
            {isRTL 
              ? 'הזמן אנשים לשתף פעולה בפרויקט' 
              : 'Invite people to collaborate on this project'
            }
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <div className="flex-1">
              <Input
                type="email"
                placeholder={isRTL ? 'הכנס כתובת אימייל' : 'Enter email address'}
                value={newUserEmail}
                onChange={(e) => setNewUserEmail(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleAddUser()}
              />
            </div>
            <Select value={newUserPermission} onValueChange={(value: any) => setNewUserPermission(value)}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="view">
                  <div className="flex items-center gap-2">
                    <Eye className="w-4 h-4" />
                    {isRTL ? 'צפייה' : 'View'}
                  </div>
                </SelectItem>
                <SelectItem value="edit">
                  <div className="flex items-center gap-2">
                    <Edit className="w-4 h-4" />
                    {isRTL ? 'עריכה' : 'Edit'}
                  </div>
                </SelectItem>
                <SelectItem value="admin">
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4" />
                    {isRTL ? 'מנהל' : 'Admin'}
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
            <Button onClick={handleAddUser} disabled={isAddingUser || !newUserEmail.trim()}>
              {isAddingUser ? (isRTL ? 'מוסיף...' : 'Adding...') : (isRTL ? 'הוסף' : 'Add')}
            </Button>
          </div>

          {/* Current Team Members */}
          {currentPermissions.length > 0 && (
            <div className="space-y-2">
              <Label>{isRTL ? 'חברי צוות נוכחיים' : 'Current Team Members'}</Label>
              <div className="space-y-2">
                {currentPermissions.map((permission) => (
                  <div key={permission.userId} className="flex items-center justify-between p-3 bg-surface-100/50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div>
                        <p className="font-medium text-sm">{permission.userName}</p>
                        <p className="text-xs text-muted-foreground">{permission.userEmail}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className="flex items-center gap-1">
                        {getPermissionIcon(permission.permission)}
                        {getPermissionText(permission.permission)}
                      </Badge>
                      <Select
                        value={permission.permission}
                        onValueChange={(value) => onUpdatePermission(permission.userId, value as any)}
                      >
                        <SelectTrigger className="w-20">
                          <Settings className="w-4 h-4" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="view">{isRTL ? 'צפייה' : 'View'}</SelectItem>
                          <SelectItem value="edit">{isRTL ? 'עריכה' : 'Edit'}</SelectItem>
                          <SelectItem value="admin">{isRTL ? 'מנהל' : 'Admin'}</SelectItem>
                        </SelectContent>
                      </Select>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onRemoveUser(permission.userId)}
                        className="text-red-400 hover:text-red-300"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Share Links */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Share2 className="w-5 h-5" />
            {isRTL ? 'קישורי שיתוף' : 'Share Links'}
          </CardTitle>
          <CardDescription>
            {isRTL 
              ? 'צור קישורים לשיתוף עם בקרת גישה מתקדמת' 
              : 'Create shareable links with advanced access controls'
            }
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Create Link Form */}
          <Dialog>
            <DialogTrigger asChild>
              <Button className="w-full">
                <Share2 className="w-4 h-4 mr-2" />
                {isRTL ? 'צור קישור שיתוף' : 'Create Share Link'}
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>{isRTL ? 'צור קישור שיתוף' : 'Create Share Link'}</DialogTitle>
                <DialogDescription>
                  {isRTL 
                    ? 'הגדר אפשרויות גישה לקישור החדש' 
                    : 'Configure access options for the new link'
                  }
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label>{isRTL ? 'הרשאות' : 'Permission'}</Label>
                  <Select value={linkOptions.permission} onValueChange={(value: any) => 
                    setLinkOptions(prev => ({ ...prev, permission: value }))
                  }>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="view">{isRTL ? 'צפייה בלבד' : 'View only'}</SelectItem>
                      <SelectItem value="edit">{isRTL ? 'צפייה ועריכה' : 'View and edit'}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>{isRTL ? 'תאריך תפוגה (אופציונלי)' : 'Expiration Date (Optional)'}</Label>
                  <Input
                    type="datetime-local"
                    value={linkOptions.expiresAt}
                    onChange={(e) => setLinkOptions(prev => ({ ...prev, expiresAt: e.target.value }))}
                  />
                </div>

                <div>
                  <Label>{isRTL ? 'סיסמה (אופציונלי)' : 'Password (Optional)'}</Label>
                  <Input
                    type="password"
                    placeholder={isRTL ? 'הכנס סיסמה' : 'Enter password'}
                    value={linkOptions.password}
                    onChange={(e) => setLinkOptions(prev => ({ ...prev, password: e.target.value }))}
                  />
                </div>

                <div>
                  <Label>{isRTL ? 'מגבלת שימושים (אופציונלי)' : 'Usage Limit (Optional)'}</Label>
                  <Input
                    type="number"
                    placeholder={isRTL ? 'מספר שימושים מקסימלי' : 'Maximum number of uses'}
                    value={linkOptions.maxUses}
                    onChange={(e) => setLinkOptions(prev => ({ ...prev, maxUses: e.target.value }))}
                  />
                </div>

                <Button onClick={handleCreateShareLink} disabled={isCreatingLink} className="w-full">
                  {isCreatingLink ? (isRTL ? 'יוצר...' : 'Creating...') : (isRTL ? 'צור קישור' : 'Create Link')}
                </Button>
              </div>
            </DialogContent>
          </Dialog>

          {/* Existing Share Links */}
          {shareLinks.length > 0 && (
            <div className="space-y-2">
              <Label>{isRTL ? 'קישורים קיימים' : 'Existing Links'}</Label>
              <div className="space-y-2">
                {shareLinks.map((link) => (
                  <div key={link.id} className="flex items-center justify-between p-3 bg-surface-100/50 rounded-lg">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        {getPermissionIcon(link.permission)}
                        <Badge variant={link.isActive ? 'default' : 'secondary'}>
                          {getPermissionText(link.permission)}
                        </Badge>
                        {link.expiresAt && (
                          <Badge variant="outline" className="text-xs">
                            <Clock className="w-3 h-3 mr-1" />
                            {link.expiresAt.toLocaleDateString()}
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground truncate">
                        {isRTL ? 'שימושים:' : 'Uses:'} {link.currentUses}
                        {link.maxUses && ` / ${link.maxUses}`}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => copyShareLink(link.token)}
                      >
                        <Copy className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onDeleteShareLink(link.id)}
                        className="text-red-400 hover:text-red-300"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}