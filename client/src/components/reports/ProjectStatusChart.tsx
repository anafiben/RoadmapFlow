import { useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useTranslation } from '@/hooks/useTranslation';
import type { IProject } from '@/types';

interface ProjectStatusChartProps {
  projects: IProject[];
  detailed?: boolean;
}

const CHART_COLORS = {
  planning: '#8B5CF6',   // Purple
  active: '#3B82F6',     // Blue  
  completed: '#10B981',  // Green
  delayed: '#EF4444',    // Red
  hold: '#F59E0B',       // Amber
  cancelled: '#6B7280'   // Gray
};

export default function ProjectStatusChart({ projects, detailed = false }: ProjectStatusChartProps) {
  const { t, isRTL } = useTranslation();

  const statusData = useMemo(() => {
    const statusCounts = projects.reduce((acc, project) => {
      const status = project.status || 'planning';
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const total = projects.length || 1;

    return Object.entries(statusCounts).map(([status, count]) => ({
      name: isRTL ? getStatusLabel(status, 'hebrew') : getStatusLabel(status, 'english'),
      value: count,
      percentage: Math.round((count / total) * 100),
      fill: CHART_COLORS[status as keyof typeof CHART_COLORS] || '#6B7280'
    }));
  }, [projects, isRTL]);

  const getStatusLabel = (status: string, language: 'hebrew' | 'english') => {
    const labels = {
      planning: { hebrew: 'תכנון', english: 'Planning' },
      active: { hebrew: 'פעיל', english: 'Active' },
      completed: { hebrew: 'הושלם', english: 'Completed' },
      delayed: { hebrew: 'מתעכב', english: 'Delayed' },
      hold: { hebrew: 'מושהה', english: 'On Hold' },
      cancelled: { hebrew: 'בוטל', english: 'Cancelled' }
    };
    return labels[status as keyof typeof labels]?.[language] || status;
  };

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0];
      return (
        <div className="bg-surface-200 border border-surface-300 rounded-lg p-3 shadow-lg">
          <p className="text-slate-200 font-medium">{data.payload.name}</p>
          <p className="text-slate-300">
            {isRTL ? 'פרויקטים:' : 'Projects:'} {data.value}
          </p>
          <p className="text-slate-300">
            {isRTL ? 'אחוז:' : 'Percentage:'} {data.payload.percentage}%
          </p>
        </div>
      );
    }
    return null;
  };

  const CustomLegend = ({ payload }: any) => {
    return (
      <div className="flex flex-wrap justify-center gap-4 mt-4">
        {payload.map((entry: any, index: number) => (
          <div key={index} className="flex items-center gap-2">
            <div 
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: entry.color }}
            />
            <span className="text-sm text-slate-300">{entry.value}</span>
          </div>
        ))}
      </div>
    );
  };

  if (statusData.length === 0) {
    return (
      <Card className="bg-surface-100/20 border-surface-200/50">
        <CardHeader>
          <CardTitle className="text-slate-100 font-rubik">
            {isRTL ? 'התפלגות סטטוס פרויקטים' : 'Project Status Distribution'}
          </CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-center h-64">
          <p className="text-slate-400">
            {isRTL ? 'אין נתונים להצגה' : 'No data to display'}
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-surface-100/20 border-surface-200/50">
      <CardHeader>
        <CardTitle className="text-slate-100 font-rubik">
          {isRTL ? 'התפלגות סטטוס פרויקטים' : 'Project Status Distribution'}
        </CardTitle>
        <p className="text-slate-400 text-sm">
          {isRTL ? 
            `סה״כ ${projects.length} פרויקטים` : 
            `Total ${projects.length} projects`
          }
        </p>
      </CardHeader>
      <CardContent>
        {detailed ? (
          // Bar chart for detailed view
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis 
                  dataKey="name" 
                  tick={{ fill: '#9CA3AF', fontSize: 12 }}
                  tickLine={{ stroke: '#6B7280' }}
                />
                <YAxis 
                  tick={{ fill: '#9CA3AF', fontSize: 12 }}
                  tickLine={{ stroke: '#6B7280' }}
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="value" fill="#3B82F6" radius={[4, 4, 0, 0]}>
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          // Pie chart for overview
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ percentage }) => `${percentage}%`}
                  labelLine={false}
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend content={<CustomLegend />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Status Summary */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-6">
          {statusData.map((status) => (
            <div key={status.name} className="text-center">
              <div 
                className="w-4 h-4 rounded-full mx-auto mb-2"
                style={{ backgroundColor: status.fill }}
              />
              <p className="text-sm font-medium text-slate-200">{status.name}</p>
              <p className="text-lg font-bold text-slate-100">{status.value}</p>
              <p className="text-xs text-slate-400">{status.percentage}%</p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}