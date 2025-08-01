import { useState, useEffect } from 'react';
import { Users, Share2, Clock, GitBranch, Layers, Settings } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import RealtimeIndicator from '@/components/collaboration/RealtimeIndicator';
import UserPresence from '@/components/collaboration/UserPresence';
import ProjectSharing from '@/components/collaboration/ProjectSharing';
import VersionHistory from '@/components/collaboration/VersionHistory';
import BulkOperations from '@/components/collaboration/BulkOperations';
import TeamWorkspaces from '@/components/collaboration/TeamWorkspaces';
import { useTranslation } from '@/hooks/useTranslation';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

// Mock data for demonstration
const mockActiveUsers = [
  {
    id: '1',
    name: 'שרה כהן',
    email: 'sarah@example.com',
    avatar: '',
    color: '#3b82f6',
    isActive: true,
    lastSeen: new Date(),
    currentPage: 'Dashboard'
  },
  {
    id: '2',
    name: 'דוד לוי',
    email: 'david@example.com',
    avatar: '',
    color: '#10b981',
    isActive: true,
    lastSeen: new Date(Date.now() - 2 * 60 * 1000),
    currentPage: 'Project Planning'
  },
  {
    id: '3',
    name: 'רחל פרידמן',
    email: 'rachel@example.com',
    avatar: '',
    color: '#8b5cf6',
    isActive: true,
    lastSeen: new Date(Date.now() - 5 * 60 * 1000),
    currentPage: 'Reports'
  }
];

const mockProjects = [
  {
    id: '1',
    title: 'פרויקט פיתוח אפליקציה',
    description: 'אפליקציה מובילה חדשה',
    status: 'active',
    progress: 65,
    type: 'project' as const
  },
  {
    id: '2',
    title: 'שיפור מערכת דיווחים',
    description: 'עדכון דיווחים קיימים',
    status: 'planning',
    progress: 25,
    type: 'project' as const
  },
  {
    id: '3',
    title: 'אופטימיזציה של ביצועים',
    description: 'שיפור מהירות המערכת',
    status: 'completed',
    progress: 100,
    type: 'project' as const
  }
];

const mockWorkspaces = [
  {
    id: '1',
    name: 'פיתוח מוצר',
    description: 'מרחב עבודה לפיתוח המוצר הראשי',
    ownerId: 'current-user',
    ownerName: 'משתמש נוכחי',
    members: [
      {
        userId: '1',
        userName: 'שרה כהן',
        userEmail: 'sarah@example.com',
        role: 'admin' as const,
        joinedAt: new Date()
      },
      {
        userId: '2',
        userName: 'דוד לוי',
        userEmail: 'david@example.com',
        role: 'member' as const,
        joinedAt: new Date()
      }
    ],
    projects: [
      {
        id: '1',
        title: 'פרויקט פיתוח אפליקציה',
        status: 'active',
        progress: 65,
        addedBy: 'current-user',
        addedAt: new Date()
      }
    ],
    settings: {
      isPrivate: false,
      allowMemberInvites: true,
      defaultProjectPermission: 'view' as const
    },
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

export default function Collaboration() {
  const { isRTL, t } = useTranslation();
  const { toast } = useToast();
  const [isConnected, setIsConnected] = useState(true);
  const [lastSync, setLastSync] = useState(new Date());
  const [pendingChanges, setPendingChanges] = useState(0);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);

  // Simulate real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      setLastSync(new Date());
      setPendingChanges(Math.floor(Math.random() * 3));
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  // Mock handlers
  const handleAddUser = async (email: string, permission: 'view' | 'edit' | 'admin') => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    console.log('Adding user:', email, permission);
  };

  const handleUpdatePermission = async (userId: string, permission: 'view' | 'edit' | 'admin') => {
    await new Promise(resolve => setTimeout(resolve, 500));
    console.log('Updating permission:', userId, permission);
  };

  const handleRemoveUser = async (userId: string) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    console.log('Removing user:', userId);
  };

  const handleCreateShareLink = async (permission: 'view' | 'edit', options?: any) => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    const token = Math.random().toString(36).substring(7);
    const link = `${window.location.origin}/shared/${token}`;
    console.log('Created share link:', link, permission, options);
    return link;
  };

  const handleDeleteShareLink = async (linkId: string) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    console.log('Deleted share link:', linkId);
  };

  const handleTogglePublic = async (isPublic: boolean) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    console.log('Toggle public:', isPublic);
  };

  const handleRestoreVersion = async (versionId: string) => {
    await new Promise(resolve => setTimeout(resolve, 1500));
    console.log('Restored version:', versionId);
  };

  const handleCompareVersions = (versionA: string, versionB: string) => {
    console.log('Comparing versions:', versionA, versionB);
  };

  const handleBulkAction = async (action: string, selectedIds: string[], options?: any) => {
    await new Promise(resolve => setTimeout(resolve, 2000));
    console.log('Bulk action:', action, selectedIds, options);
  };

  const handleCreateWorkspace = async (data: any) => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    console.log('Created workspace:', data);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">
              {isRTL ? 'שיתוף פעולה וניהול גרסאות' : 'Collaboration & Version Control'}
            </h1>
            <p className="text-slate-300">
              {isRTL 
                ? 'שתף פעולה עם הצוות, עקוב אחר שינויים ונהל גרסאות בזמן אמת'
                : 'Collaborate with your team, track changes, and manage versions in real-time'
              }
            </p>
          </div>
          
          <RealtimeIndicator
            isConnected={isConnected}
            lastSync={lastSync}
            pendingChanges={pendingChanges}
          />
        </div>

        {/* User Presence */}
        <Card className="mb-6 bg-slate-800/50 border-slate-700">
          <CardContent className="pt-6">
            <UserPresence users={mockActiveUsers} />
          </CardContent>
        </Card>

        {/* Main Tabs */}
        <Tabs defaultValue="sharing" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 bg-slate-800/50">
            <TabsTrigger value="sharing" className="flex items-center gap-2">
              <Share2 className="w-4 h-4" />
              {isRTL ? 'שיתוף' : 'Sharing'}
            </TabsTrigger>
            <TabsTrigger value="versions" className="flex items-center gap-2">
              <GitBranch className="w-4 h-4" />
              {isRTL ? 'גרסאות' : 'Versions'}
            </TabsTrigger>
            <TabsTrigger value="bulk" className="flex items-center gap-2">
              <Layers className="w-4 h-4" />
              {isRTL ? 'פעולות מרוכזות' : 'Bulk Operations'}
            </TabsTrigger>
            <TabsTrigger value="workspaces" className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              {isRTL ? 'מרחבי עבודה' : 'Workspaces'}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="sharing">
            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Share2 className="w-5 h-5 text-blue-400" />
                  {isRTL ? 'שיתוף פרויקט' : 'Project Sharing'}
                </CardTitle>
                <CardDescription>
                  {isRTL 
                    ? 'נהל הרשאות, צור קישורי שיתוף ושלוט בגישה לפרויקטים'
                    : 'Manage permissions, create share links, and control project access'
                  }
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ProjectSharing
                  projectId="demo-project"
                  projectTitle={isRTL ? 'פרויקט דמו' : 'Demo Project'}
                  isPublic={false}
                  currentPermissions={[]}
                  shareLinks={[]}
                  onAddUser={handleAddUser}
                  onUpdatePermission={handleUpdatePermission}
                  onRemoveUser={handleRemoveUser}
                  onCreateShareLink={handleCreateShareLink}
                  onDeleteShareLink={handleDeleteShareLink}
                  onTogglePublic={handleTogglePublic}
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="versions">
            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <GitBranch className="w-5 h-5 text-green-400" />
                  {isRTL ? 'היסטוריית גרסאות' : 'Version History'}
                </CardTitle>
                <CardDescription>
                  {isRTL 
                    ? 'עקוב אחר שינויים, השווה גרסאות ושחזר מצבים קודמים'
                    : 'Track changes, compare versions, and restore previous states'
                  }
                </CardDescription>
              </CardHeader>
              <CardContent>
                <VersionHistory
                  projectId="demo-project"
                  currentVersion={5}
                  versions={[]}
                  changeLog={[]}
                  onRestoreVersion={handleRestoreVersion}
                  onCompareVersions={handleCompareVersions}
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="bulk">
            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Layers className="w-5 h-5 text-purple-400" />
                  {isRTL ? 'פעולות מרוכזות' : 'Bulk Operations'}
                </CardTitle>
                <CardDescription>
                  {isRTL 
                    ? 'בצע פעולות על מספר פריטים בו זמנית - מחיקה, ארכוב, שיתוף ועוד'
                    : 'Perform operations on multiple items simultaneously - delete, archive, share, and more'
                  }
                </CardDescription>
              </CardHeader>
              <CardContent>
                <BulkOperations
                  items={mockProjects}
                  selectedIds={selectedItems}
                  onSelectionChange={setSelectedItems}
                  onBulkAction={handleBulkAction}
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="workspaces">
            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-yellow-400" />
                  {isRTL ? 'מרחבי עבודה של הצוות' : 'Team Workspaces'}
                </CardTitle>
                <CardDescription>
                  {isRTL 
                    ? 'ארגן פרויקטים במרחבי עבודה ושתף פעולה עם צוותים שונים'
                    : 'Organize projects in workspaces and collaborate with different teams'
                  }
                </CardDescription>
              </CardHeader>
              <CardContent>
                <TeamWorkspaces
                  workspaces={mockWorkspaces}
                  currentUserId="current-user"
                  availableProjects={mockProjects}
                  onCreateWorkspace={handleCreateWorkspace}
                  onUpdateWorkspace={async () => {}}
                  onDeleteWorkspace={async () => {}}
                  onAddMember={async () => {}}
                  onUpdateMemberRole={async () => {}}
                  onRemoveMember={async () => {}}
                  onAddProject={async () => {}}
                  onRemoveProject={async () => {}}
                />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-8">
          <Card className="bg-slate-800/50 border-slate-700">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-400">{isRTL ? 'משתמשים פעילים' : 'Active Users'}</p>
                  <p className="text-2xl font-bold text-green-400">{mockActiveUsers.length}</p>
                </div>
                <Users className="w-8 h-8 text-green-400" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-slate-800/50 border-slate-700">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-400">{isRTL ? 'פרויקטים משותפים' : 'Shared Projects'}</p>
                  <p className="text-2xl font-bold text-blue-400">12</p>
                </div>
                <Share2 className="w-8 h-8 text-blue-400" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-slate-800/50 border-slate-700">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-400">{isRTL ? 'שינויים השבוע' : 'Changes This Week'}</p>
                  <p className="text-2xl font-bold text-purple-400">47</p>
                </div>
                <Clock className="w-8 h-8 text-purple-400" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-slate-800/50 border-slate-700">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-400">{isRTL ? 'מרחבי עבודה' : 'Workspaces'}</p>
                  <p className="text-2xl font-bold text-yellow-400">{mockWorkspaces.length}</p>
                </div>
                <Layers className="w-8 h-8 text-yellow-400" />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}