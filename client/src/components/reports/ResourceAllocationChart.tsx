import { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Users, TrendingUp, AlertCircle, CheckCircle } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import type { IProject } from '@/types';
import type { ResourceData } from '@/types/reports';

interface ResourceAllocationChartProps {
  projects: IProject[];
}

const WORKLOAD_COLORS = ['#10B981', '#3B82F6', '#F59E0B', '#EF4444'];

export default function ResourceAllocationChart({ projects }: ResourceAllocationChartProps) {
  const { t, isRTL } = useTranslation();

  const resourceData = useMemo((): ResourceData[] => {
    // Extract all team members and their project assignments
    const memberProjects = new Map<string, IProject[]>();
    
    projects.forEach(project => {
      if (project.teamMembers) {
        project.teamMembers.forEach(member => {
          if (!memberProjects.has(member)) {
            memberProjects.set(member, []);
          }
          memberProjects.get(member)!.push(project);
        });
      }
    });

    return Array.from(memberProjects.entries()).map(([member, memberProjectList]) => {
      const activeProjects = memberProjectList.filter(p => p.status === 'active').length;
      const completedProjects = memberProjectList.filter(p => p.status === 'completed').length;
      const totalProjects = memberProjectList.length;
      
      // Calculate workload score (0-100) based on active projects and their progress
      const workloadScore = Math.min(100, activeProjects * 25 + 
        memberProjectList.reduce((sum, p) => {
          if (p.status === 'active') {
            return sum + (100 - (p.progress || 0)) / 4; // Remaining work contributes to workload
          }
          return sum;
        }, 0));

      // Calculate efficiency based on completion rate and average progress
      const avgProgress = totalProjects > 0 ? 
        memberProjectList.reduce((sum, p) => sum + (p.progress || 0), 0) / totalProjects : 0;
      const completionRate = totalProjects > 0 ? (completedProjects / totalProjects) * 100 : 0;
      const efficiency = Math.round((avgProgress + completionRate) / 2);

      return {
        member,
        projects: totalProjects,
        workload: Math.round(workloadScore),
        efficiency,
        activeProjects,
        completedProjects
      };
    }).sort((a, b) => b.workload - a.workload);
  }, [projects]);

  const teamStats = useMemo(() => {
    const totalMembers = resourceData.length;
    const overloaded = resourceData.filter(r => r.workload > 75).length;
    const underutilized = resourceData.filter(r => r.workload < 25).length;
    const avgEfficiency = totalMembers > 0 ? 
      Math.round(resourceData.reduce((sum, r) => sum + r.efficiency, 0) / totalMembers) : 0;

    return { totalMembers, overloaded, underutilized, avgEfficiency };
  }, [resourceData]);

  const workloadDistribution = useMemo(() => {
    const ranges = [
      { name: isRTL ? 'נמוך (0-25%)' : 'Low (0-25%)', min: 0, max: 25, color: WORKLOAD_COLORS[0] },
      { name: isRTL ? 'בינוני (26-50%)' : 'Medium (26-50%)', min: 26, max: 50, color: WORKLOAD_COLORS[1] },
      { name: isRTL ? 'גבוה (51-75%)' : 'High (51-75%)', min: 51, max: 75, color: WORKLOAD_COLORS[2] },
      { name: isRTL ? 'עמוס (76-100%)' : 'Overloaded (76-100%)', min: 76, max: 100, color: WORKLOAD_COLORS[3] }
    ];

    return ranges.map(range => ({
      name: range.name,
      value: resourceData.filter(r => r.workload >= range.min && r.workload <= range.max).length,
      fill: range.color
    }));
  }, [resourceData, isRTL]);

  const getWorkloadColor = (workload: number) => {
    if (workload <= 25) return 'text-green-400 bg-green-500/20';
    if (workload <= 50) return 'text-blue-400 bg-blue-500/20';
    if (workload <= 75) return 'text-yellow-400 bg-yellow-500/20';
    return 'text-red-400 bg-red-500/20';
  };

  const getEfficiencyColor = (efficiency: number) => {
    if (efficiency >= 80) return 'text-green-400';
    if (efficiency >= 60) return 'text-yellow-400';
    return 'text-red-400';
  };

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0];
      return (
        <div className="bg-surface-200 border border-surface-300 rounded-lg p-3 shadow-lg">
          <p className="text-slate-200 font-medium">{data.payload.member}</p>
          <p className="text-slate-300">
            {isRTL ? 'עומס עבודה:' : 'Workload:'} {data.payload.workload}%
          </p>
          <p className="text-slate-300">
            {isRTL ? 'יעילות:' : 'Efficiency:'} {data.payload.efficiency}%
          </p>
          <p className="text-slate-300">
            {isRTL ? 'פרויקטים:' : 'Projects:'} {data.payload.projects}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Team Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-blue-500/20 to-blue-600/20 border-blue-500/30">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-200 text-sm font-medium">
                  {isRTL ? 'חברי צוות' : 'Team Members'}
                </p>
                <p className="text-2xl font-bold text-blue-100">{teamStats.totalMembers}</p>
              </div>
              <Users className="w-8 h-8 text-blue-400" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-red-500/20 to-red-600/20 border-red-500/30">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-red-200 text-sm font-medium">
                  {isRTL ? 'עמוסים מדי' : 'Overloaded'}
                </p>
                <p className="text-2xl font-bold text-red-100">{teamStats.overloaded}</p>
              </div>
              <AlertCircle className="w-8 h-8 text-red-400" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-yellow-500/20 to-yellow-600/20 border-yellow-500/30">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-yellow-200 text-sm font-medium">
                  {isRTL ? 'לא מנוצלים' : 'Underutilized'}
                </p>
                <p className="text-2xl font-bold text-yellow-100">{teamStats.underutilized}</p>
              </div>
              <TrendingUp className="w-8 h-8 text-yellow-400 transform rotate-180" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-500/20 to-green-600/20 border-green-500/30">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-200 text-sm font-medium">
                  {isRTL ? 'יעילות ממוצעת' : 'Avg Efficiency'}
                </p>
                <p className="text-2xl font-bold text-green-100">{teamStats.avgEfficiency}%</p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Workload Distribution */}
        <Card className="bg-surface-100/20 border-surface-200/50">
          <CardHeader>
            <CardTitle className="text-slate-100 font-rubik">
              {isRTL ? 'התפלגות עומס עבודה' : 'Workload Distribution'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={workloadDistribution}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                    label={({ value, percentage }) => value > 0 ? `${value}` : ''}
                  >
                    {workloadDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip 
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0];
                        return (
                          <div className="bg-surface-200 border border-surface-300 rounded-lg p-3 shadow-lg">
                            <p className="text-slate-200 font-medium">{data.payload.name}</p>
                            <p className="text-slate-300">
                              {isRTL ? 'חברי צוות:' : 'Members:'} {data.value}
                            </p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            
            {/* Legend */}
            <div className="grid grid-cols-2 gap-2 mt-4">
              {workloadDistribution.map((item, index) => (
                <div key={index} className="flex items-center gap-2">
                  <div 
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: item.fill }}
                  />
                  <span className="text-sm text-slate-300">{item.name}</span>
                  <span className="text-sm font-bold text-slate-200">({item.value})</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Individual Resource Analysis */}
        <Card className="bg-surface-100/20 border-surface-200/50">
          <CardHeader>
            <CardTitle className="text-slate-100 font-rubik">
              {isRTL ? 'ניתוח משאבים אישי' : 'Individual Resource Analysis'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={resourceData.slice(0, 8)} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis 
                    dataKey="member" 
                    tick={{ fill: '#9CA3AF', fontSize: 10 }}
                    tickLine={{ stroke: '#6B7280' }}
                    angle={-45}
                    textAnchor="end"
                    height={60}
                  />
                  <YAxis 
                    tick={{ fill: '#9CA3AF', fontSize: 12 }}
                    tickLine={{ stroke: '#6B7280' }}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="workload" fill="#3B82F6" name={isRTL ? 'עומס עבודה' : 'Workload'} radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Resource Table */}
      <Card className="bg-surface-100/20 border-surface-200/50">
        <CardHeader>
          <CardTitle className="text-slate-100 font-rubik">
            {isRTL ? 'פירוט משאבים' : 'Resource Details'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-surface-200/50">
                  <th className="text-left py-3 px-4 text-slate-300 font-medium">
                    {isRTL ? 'חבר צוות' : 'Team Member'}
                  </th>
                  <th className="text-center py-3 px-4 text-slate-300 font-medium">
                    {isRTL ? 'פרויקטים' : 'Projects'}
                  </th>
                  <th className="text-center py-3 px-4 text-slate-300 font-medium">
                    {isRTL ? 'עומס עבודה' : 'Workload'}
                  </th>
                  <th className="text-center py-3 px-4 text-slate-300 font-medium">
                    {isRTL ? 'יעילות' : 'Efficiency'}
                  </th>
                  <th className="text-center py-3 px-4 text-slate-300 font-medium">
                    {isRTL ? 'פעילים' : 'Active'}
                  </th>
                  <th className="text-center py-3 px-4 text-slate-300 font-medium">
                    {isRTL ? 'הושלמו' : 'Completed'}
                  </th>
                </tr>
              </thead>
              <tbody>
                {resourceData.map((resource, index) => (
                  <tr key={resource.member} className="border-b border-surface-200/30 hover:bg-surface-200/20">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white text-sm font-bold">
                          {resource.member.charAt(0).toUpperCase()}
                        </div>
                        <span className="text-slate-200 font-medium">{resource.member}</span>
                      </div>
                    </td>
                    <td className="text-center py-3 px-4 text-slate-300">
                      {resource.projects}
                    </td>
                    <td className="text-center py-3 px-4">
                      <Badge className={`${getWorkloadColor(resource.workload)} border`}>
                        {resource.workload}%
                      </Badge>
                    </td>
                    <td className="text-center py-3 px-4">
                      <span className={`font-medium ${getEfficiencyColor(resource.efficiency)}`}>
                        {resource.efficiency}%
                      </span>
                    </td>
                    <td className="text-center py-3 px-4 text-blue-400 font-medium">
                      {resource.activeProjects}
                    </td>
                    <td className="text-center py-3 px-4 text-green-400 font-medium">
                      {resource.completedProjects}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}