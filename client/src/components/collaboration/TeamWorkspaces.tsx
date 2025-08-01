import { useState } from 'react';
import { Users, Plus, Settings, Crown, Eye, Edit, Trash2, FolderPlus, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useTranslation } from '@/hooks/useTranslation';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface WorkspaceMember {
  userId: string;
  userName: string;
  userEmail: string;
  userAvatar?: string;
  role: 'admin' | 'member' | 'viewer';
  joinedAt: Date;
}

interface WorkspaceProject {
  id: string;
  title: string;
  description?: string;
  status: string;
  progress: number;
  addedBy: string;
  addedAt: Date;
}

interface Workspace {
  id: string;
  name: string;
  description?: string;
  ownerId: string;
  ownerName: string;
  members: WorkspaceMember[];
  projects: WorkspaceProject[];
  settings: {
    isPrivate: boolean;
    allowMemberInvites: boolean;
    defaultProjectPermission: 'view' | 'edit';
  };
  createdAt: Date;
  updatedAt: Date;
}

interface TeamWorkspacesProps {
  workspaces: Workspace[];
  currentUserId: string;
  availableProjects: Array<{
    id: string;
    title: string;
    description?: string;
    status: string;
    progress: number;
  }>;
  onCreateWorkspace: (data: {
    name: string;
    description?: string;
    settings: any;
  }) => Promise<void>;
  onUpdateWorkspace: (workspaceId: string, data: any) => Promise<void>;
  onDeleteWorkspace: (workspaceId: string) => Promise<void>;
  onAddMember: (workspaceId: string, email: string, role: 'admin' | 'member' | 'viewer') => Promise<void>;
  onUpdateMemberRole: (workspaceId: string, userId: string, role: 'admin' | 'member' | 'viewer') => Promise<void>;
  onRemoveMember: (workspaceId: string, userId: string) => Promise<void>;
  onAddProject: (workspaceId: string, projectId: string) => Promise<void>;
  onRemoveProject: (workspaceId: string, projectId: string) => Promise<void>;
  className?: string;
}

export default function TeamWorkspaces({
  workspaces,
  currentUserId,
  availableProjects,
  onCreateWorkspace,
  onUpdateWorkspace,
  onDeleteWorkspace,
  onAddMember,
  onUpdateMemberRole,
  onRemoveMember,
  onAddProject,
  onRemoveProject,
  className
}: TeamWorkspacesProps) {
  const { isRTL, t } = useTranslation();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedWorkspace, setSelectedWorkspace] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [newWorkspace, setNewWorkspace] = useState({
    name: '',
    description: '',
    isPrivate: false,
    allowMemberInvites: true,
    defaultProjectPermission: 'view' as 'view' | 'edit'
  });
  const [newMember, setNewMember] = useState({
    email: '',
    role: 'member' as 'admin' | 'member' | 'viewer'
  });

  const filteredWorkspaces = workspaces.filter(workspace =>
    workspace.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    workspace.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCreateWorkspace = async () => {
    if (!newWorkspace.name.trim()) return;

    setIsCreating(true);
    try {
      await onCreateWorkspace({
        name: newWorkspace.name.trim(),
        description: newWorkspace.description.trim() || undefined,
        settings: {
          isPrivate: newWorkspace.isPrivate,
          allowMemberInvites: newWorkspace.allowMemberInvites,
          defaultProjectPermission: newWorkspace.defaultProjectPermission
        }
      });

      setNewWorkspace({
        name: '',
        description: '',
        isPrivate: false,
        allowMemberInvites: true,
        defaultProjectPermission: 'view'
      });

      toast({
        title: isRTL ? 'מרחב עבודה נוצר בהצלחה' : 'Workspace created successfully',
        description: isRTL ? 'מרחב העבודה החדש מוכן לשימוש' : 'Your new workspace is ready to use',
      });
    } catch (error) {
      toast({
        title: isRTL ? 'שגיאה' : 'Error',
        description: isRTL ? 'לא ניתן ליצור מרחב עבודה' : 'Failed to create workspace',
        variant: 'destructive',
      });
    } finally {
      setIsCreating(false);
    }
  };

  const handleAddMember = async (workspaceId: string) => {
    if (!newMember.email.trim()) return;

    try {
      await onAddMember(workspaceId, newMember.email.trim(), newMember.role);
      setNewMember({ email: '', role: 'member' });
      
      toast({
        title: isRTL ? 'חבר צוות נוסף בהצלחה' : 'Team member added successfully',
        description: isRTL ? `${newMember.email} נוסף למרחב העבודה` : `${newMember.email} has been added to the workspace`,
      });
    } catch (error) {
      toast({
        title: isRTL ? 'שגיאה' : 'Error',
        description: isRTL ? 'לא ניתן להוסיף חבר צוות' : 'Failed to add team member',
        variant: 'destructive',
      });
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'admin': return <Crown className="w-4 h-4 text-yellow-400" />;
      case 'member': return <Edit className="w-4 h-4 text-blue-400" />;
      case 'viewer': return <Eye className="w-4 h-4 text-green-400" />;
      default: return <Eye className="w-4 h-4" />;
    }
  };

  const getRoleText = (role: string) => {
    const roles = {
      admin: isRTL ? 'מנהל' : 'Admin',
      member: isRTL ? 'חבר' : 'Member',
      viewer: isRTL ? 'צופה' : 'Viewer'
    };
    return roles[role as keyof typeof roles] || role;
  };

  const isWorkspaceOwner = (workspace: Workspace) => workspace.ownerId === currentUserId;
  const isWorkspaceAdmin = (workspace: Workspace) => {
    const userMembership = workspace.members.find(m => m.userId === currentUserId);
    return isWorkspaceOwner(workspace) || userMembership?.role === 'admin';
  };

  return (
    <div className={cn('space-y-6', className)}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Users className="w-6 h-6 text-blue-400" />
          <h2 className="text-xl font-semibold">
            {isRTL ? 'מרחבי עבודה של הצוות' : 'Team Workspaces'}
          </h2>
        </div>

        <Dialog>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              {isRTL ? 'צור מרחב עבודה' : 'Create Workspace'}
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>{isRTL ? 'צור מרחב עבודה חדש' : 'Create New Workspace'}</DialogTitle>
              <DialogDescription>
                {isRTL 
                  ? 'מרחב עבודה מאפשר לך לארגן פרויקטים ולשתף פעולה עם הצוות'
                  : 'A workspace helps you organize projects and collaborate with your team'
                }
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label>{isRTL ? 'שם מרחב העבודה' : 'Workspace Name'}</Label>
                <Input
                  value={newWorkspace.name}
                  onChange={(e) => setNewWorkspace(prev => ({ ...prev, name: e.target.value }))}
                  placeholder={isRTL ? 'הכנס שם למרחב העבודה' : 'Enter workspace name'}
                />
              </div>

              <div>
                <Label>{isRTL ? 'תיאור (אופציונלי)' : 'Description (Optional)'}</Label>
                <Textarea
                  value={newWorkspace.description}
                  onChange={(e) => setNewWorkspace(prev => ({ ...prev, description: e.target.value }))}
                  placeholder={isRTL ? 'תאר את מטרת מרחב העבודה' : 'Describe the purpose of this workspace'}
                  rows={3}
                />
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label>{isRTL ? 'מרחב פרטי' : 'Private Workspace'}</Label>
                  <input
                    type="checkbox"
                    checked={newWorkspace.isPrivate}
                    onChange={(e) => setNewWorkspace(prev => ({ ...prev, isPrivate: e.target.checked }))}
                    className="rounded"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label>{isRTL ? 'אפשר הזמנות מחברים' : 'Allow Member Invites'}</Label>
                  <input
                    type="checkbox"
                    checked={newWorkspace.allowMemberInvites}
                    onChange={(e) => setNewWorkspace(prev => ({ ...prev, allowMemberInvites: e.target.checked }))}
                    className="rounded"
                  />
                </div>

                <div>
                  <Label>{isRTL ? 'הרשאת פרויקט ברירת מחדל' : 'Default Project Permission'}</Label>
                  <Select 
                    value={newWorkspace.defaultProjectPermission} 
                    onValueChange={(value: any) => setNewWorkspace(prev => ({ ...prev, defaultProjectPermission: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="view">{isRTL ? 'צפייה בלבד' : 'View Only'}</SelectItem>
                      <SelectItem value="edit">{isRTL ? 'צפייה ועריכה' : 'View and Edit'}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Button onClick={handleCreateWorkspace} disabled={isCreating || !newWorkspace.name.trim()} className="w-full">
                {isCreating ? (isRTL ? 'יוצר...' : 'Creating...') : (isRTL ? 'צור מרחב עבודה' : 'Create Workspace')}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder={isRTL ? 'חפש מרחבי עבודה...' : 'Search workspaces...'}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Workspaces Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredWorkspaces.map((workspace) => (
          <Card key={workspace.id} className="cursor-pointer hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-lg">{workspace.name}</CardTitle>
                  {workspace.description && (
                    <CardDescription className="mt-1">
                      {workspace.description}
                    </CardDescription>
                  )}
                </div>
                
                {isWorkspaceAdmin(workspace) && (
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="ghost" size="sm">
                        <Settings className="w-4 h-4" />
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl">
                      <DialogHeader>
                        <DialogTitle>{workspace.name} - {isRTL ? 'הגדרות' : 'Settings'}</DialogTitle>
                      </DialogHeader>
                      
                      <Tabs defaultValue="members" className="w-full">
                        <TabsList className="grid w-full grid-cols-3">
                          <TabsTrigger value="members">{isRTL ? 'חברים' : 'Members'}</TabsTrigger>
                          <TabsTrigger value="projects">{isRTL ? 'פרויקטים' : 'Projects'}</TabsTrigger>
                          <TabsTrigger value="settings">{isRTL ? 'הגדרות' : 'Settings'}</TabsTrigger>
                        </TabsList>
                        
                        <TabsContent value="members" className="space-y-4">
                          {/* Add Member */}
                          <div className="flex gap-2">
                            <Input
                              placeholder={isRTL ? 'כתובת אימייל' : 'Email address'}
                              value={newMember.email}
                              onChange={(e) => setNewMember(prev => ({ ...prev, email: e.target.value }))}
                              className="flex-1"
                            />
                            <Select 
                              value={newMember.role} 
                              onValueChange={(value: any) => setNewMember(prev => ({ ...prev, role: value }))}
                            >
                              <SelectTrigger className="w-32">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="viewer">{isRTL ? 'צופה' : 'Viewer'}</SelectItem>
                                <SelectItem value="member">{isRTL ? 'חבר' : 'Member'}</SelectItem>
                                <SelectItem value="admin">{isRTL ? 'מנהל' : 'Admin'}</SelectItem>
                              </SelectContent>
                            </Select>
                            <Button onClick={() => handleAddMember(workspace.id)}>
                              {isRTL ? 'הוסף' : 'Add'}
                            </Button>
                          </div>

                          {/* Members List */}
                          <ScrollArea className="h-64">
                            <div className="space-y-2">
                              {workspace.members.map((member) => (
                                <div key={member.userId} className="flex items-center justify-between p-3 bg-surface-100/50 rounded-lg">
                                  <div className="flex items-center gap-3">
                                    <Avatar className="w-8 h-8">
                                      <AvatarImage src={member.userAvatar} />
                                      <AvatarFallback>
                                        {member.userName.charAt(0)}
                                      </AvatarFallback>
                                    </Avatar>
                                    <div>
                                      <p className="font-medium text-sm">{member.userName}</p>
                                      <p className="text-xs text-muted-foreground">{member.userEmail}</p>
                                    </div>
                                  </div>
                                  
                                  <div className="flex items-center gap-2">
                                    <Badge variant="secondary" className="flex items-center gap-1">
                                      {getRoleIcon(member.role)}
                                      {getRoleText(member.role)}
                                    </Badge>
                                    
                                    {member.userId !== workspace.ownerId && isWorkspaceAdmin(workspace) && (
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => onRemoveMember(workspace.id, member.userId)}
                                        className="text-red-400 hover:text-red-300"
                                      >
                                        <Trash2 className="w-4 h-4" />
                                      </Button>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </ScrollArea>
                        </TabsContent>
                        
                        <TabsContent value="projects" className="space-y-4">
                          {/* Add Project */}
                          <div className="flex gap-2">
                            <Select onValueChange={(projectId) => onAddProject(workspace.id, projectId)}>
                              <SelectTrigger className="flex-1">
                                <SelectValue placeholder={isRTL ? 'בחר פרויקט להוספה' : 'Select project to add'} />
                              </SelectTrigger>
                              <SelectContent>
                                {availableProjects
                                  .filter(p => !workspace.projects.some(wp => wp.id === p.id))
                                  .map((project) => (
                                    <SelectItem key={project.id} value={project.id}>
                                      {project.title}
                                    </SelectItem>
                                  ))
                                }
                              </SelectContent>
                            </Select>
                          </div>

                          {/* Projects List */}
                          <ScrollArea className="h-64">
                            <div className="space-y-2">
                              {workspace.projects.map((project) => (
                                <div key={project.id} className="flex items-center justify-between p-3 bg-surface-100/50 rounded-lg">
                                  <div>
                                    <h4 className="font-medium text-sm">{project.title}</h4>
                                    <div className="flex items-center gap-2 mt-1">
                                      <Badge variant="outline" className="text-xs">{project.status}</Badge>
                                      <span className="text-xs text-muted-foreground">{project.progress}%</span>
                                    </div>
                                  </div>
                                  
                                  {isWorkspaceAdmin(workspace) && (
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => onRemoveProject(workspace.id, project.id)}
                                      className="text-red-400 hover:text-red-300"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </Button>
                                  )}
                                </div>
                              ))}
                            </div>
                          </ScrollArea>
                        </TabsContent>
                        
                        <TabsContent value="settings">
                          <div className="space-y-4">
                            <p className="text-sm text-muted-foreground">
                              {isRTL ? 'הגדרות מרחב העבודה יתווספו כאן' : 'Workspace settings will be added here'}
                            </p>
                          </div>
                        </TabsContent>
                      </Tabs>
                    </DialogContent>
                  </Dialog>
                )}
              </div>
              
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Users className="w-4 h-4" />
                  <span>{workspace.members.length} {isRTL ? 'חברים' : 'members'}</span>
                </div>
                <div className="flex items-center gap-1">
                  <FolderPlus className="w-4 h-4" />
                  <span>{workspace.projects.length} {isRTL ? 'פרויקטים' : 'projects'}</span>
                </div>
              </div>
            </CardHeader>
            
            <CardContent>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">
                  {isRTL ? 'בבעלות:' : 'Owned by:'}
                </span>
                <span className="text-sm font-medium">{workspace.ownerName}</span>
                {workspace.settings.isPrivate && (
                  <Badge variant="outline" className="text-xs">
                    {isRTL ? 'פרטי' : 'Private'}
                  </Badge>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredWorkspaces.length === 0 && (
        <div className="text-center py-12">
          <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">
            {isRTL ? 'אין מרחבי עבודה' : 'No Workspaces Found'}
          </h3>
          <p className="text-muted-foreground mb-4">
            {isRTL 
              ? 'צור מרחב עבודה חדש כדי להתחיל לשתף פעולה עם הצוות'
              : 'Create a new workspace to start collaborating with your team'
            }
          </p>
        </div>
      )}
    </div>
  );
}