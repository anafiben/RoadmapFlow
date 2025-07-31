import { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useTranslation } from '@/hooks/useTranslation';
import { format, eachMonthOfInterval, startOfMonth, endOfMonth } from 'date-fns';
import { he, enUS } from 'date-fns/locale';
import type { IProject } from '@/types';
import type { DateRange, ProgressData } from '@/types/reports';

interface MonthlyProgressChartProps {
  projects: IProject[];
  dateRange: DateRange;
  detailed?: boolean;
}

export default function MonthlyProgressChart({ projects, dateRange, detailed = false }: MonthlyProgressChartProps) {
  const { t, isRTL } = useTranslation();

  const monthlyData = useMemo((): ProgressData[] => {
    const months = eachMonthOfInterval({
      start: startOfMonth(dateRange.from),
      end: endOfMonth(dateRange.to)
    });

    return months.map(month => {
      const monthStart = startOfMonth(month);
      const monthEnd = endOfMonth(month);
      
      // Projects that were active during this month
      const monthProjects = projects.filter(project => {
        if (!project.startDate) return false;
        
        const projectStart = new Date(project.startDate);
        const projectEnd = project.endDate ? new Date(project.endDate) : new Date();
        
        return projectStart <= monthEnd && projectEnd >= monthStart;
      });

      // Count projects by status during this month
      const completed = monthProjects.filter(p => {
        if (p.status !== 'completed' || !p.endDate) return false;
        const completedDate = new Date(p.endDate);
        return completedDate >= monthStart && completedDate <= monthEnd;
      }).length;

      const active = monthProjects.filter(p => {
        const projectStart = new Date(p.startDate!);
        const projectEnd = p.endDate ? new Date(p.endDate) : new Date();
        
        return projectStart <= monthEnd && 
               (p.status === 'active' || (projectEnd > monthEnd && p.status !== 'completed'));
      }).length;

      const delayed = monthProjects.filter(p => {
        if (!p.endDate) return false;
        const endDate = new Date(p.endDate);
        return endDate < monthEnd && p.status !== 'completed';
      }).length;

      const planned = monthProjects.filter(p => {
        const projectStart = new Date(p.startDate!);
        return projectStart > monthEnd && p.status === 'planning';
      }).length;

      return {
        month: format(month, 'MMM yyyy', { locale: isRTL ? he : enUS }),
        completed,
        active,
        delayed,
        planned
      };
    });
  }, [projects, dateRange, isRTL]);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-surface-200 border border-surface-300 rounded-lg p-3 shadow-lg">
          <p className="text-slate-200 font-medium mb-2">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} className="text-slate-300" style={{ color: entry.color }}>
              {entry.name}: {entry.value}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  if (monthlyData.length === 0) {
    return (
      <Card className="bg-surface-100/20 border-surface-200/50">
        <CardHeader>
          <CardTitle className="text-slate-100 font-rubik">
            {isRTL ? 'התקדמות חודשית' : 'Monthly Progress'}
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
          {isRTL ? 'התקדמות חודשית' : 'Monthly Progress'}
        </CardTitle>
        <p className="text-slate-400 text-sm">
          {isRTL ? 
            'מעקב אחר התקדמות הפרויקטים לאורך זמן' : 
            'Track project progress over time'
          }
        </p>
      </CardHeader>
      <CardContent>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            {detailed ? (
              <LineChart data={monthlyData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis 
                  dataKey="month" 
                  tick={{ fill: '#9CA3AF', fontSize: 12 }}
                  tickLine={{ stroke: '#6B7280' }}
                />
                <YAxis 
                  tick={{ fill: '#9CA3AF', fontSize: 12 }}
                  tickLine={{ stroke: '#6B7280' }}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend 
                  wrapperStyle={{ color: '#9CA3AF' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="completed" 
                  stroke="#10B981" 
                  strokeWidth={3}
                  name={isRTL ? 'הושלמו' : 'Completed'}
                  dot={{ fill: '#10B981', strokeWidth: 2, r: 4 }}
                />
                <Line 
                  type="monotone" 
                  dataKey="active" 
                  stroke="#3B82F6" 
                  strokeWidth={3}
                  name={isRTL ? 'פעילים' : 'Active'}
                  dot={{ fill: '#3B82F6', strokeWidth: 2, r: 4 }}
                />
                <Line 
                  type="monotone" 
                  dataKey="delayed" 
                  stroke="#EF4444" 
                  strokeWidth={3}
                  name={isRTL ? 'מתעכבים' : 'Delayed'}
                  dot={{ fill: '#EF4444', strokeWidth: 2, r: 4 }}
                />
              </LineChart>
            ) : (
              <BarChart data={monthlyData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis 
                  dataKey="month" 
                  tick={{ fill: '#9CA3AF', fontSize: 12 }}
                  tickLine={{ stroke: '#6B7280' }}
                />
                <YAxis 
                  tick={{ fill: '#9CA3AF', fontSize: 12 }}
                  tickLine={{ stroke: '#6B7280' }}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend 
                  wrapperStyle={{ color: '#9CA3AF' }}
                />
                <Bar 
                  dataKey="completed" 
                  fill="#10B981" 
                  name={isRTL ? 'הושלמו' : 'Completed'}
                  radius={[2, 2, 0, 0]}
                />
                <Bar 
                  dataKey="active" 
                  fill="#3B82F6" 
                  name={isRTL ? 'פעילים' : 'Active'}
                  radius={[2, 2, 0, 0]}
                />
                <Bar 
                  dataKey="delayed" 
                  fill="#EF4444" 
                  name={isRTL ? 'מתעכבים' : 'Delayed'}
                  radius={[2, 2, 0, 0]}
                />
                <Bar 
                  dataKey="planned" 
                  fill="#8B5CF6" 
                  name={isRTL ? 'מתוכננים' : 'Planned'}
                  radius={[2, 2, 0, 0]}
                />
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>

        {/* Summary Statistics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-surface-200/50">
          <div className="text-center">
            <div className="w-4 h-4 bg-green-500 rounded-full mx-auto mb-2" />
            <p className="text-sm font-medium text-slate-300">
              {isRTL ? 'הושלמו החודש' : 'Completed This Month'}
            </p>
            <p className="text-lg font-bold text-green-400">
              {monthlyData[monthlyData.length - 1]?.completed || 0}
            </p>
          </div>
          
          <div className="text-center">
            <div className="w-4 h-4 bg-blue-500 rounded-full mx-auto mb-2" />
            <p className="text-sm font-medium text-slate-300">
              {isRTL ? 'פעילים כרגע' : 'Currently Active'}
            </p>
            <p className="text-lg font-bold text-blue-400">
              {monthlyData[monthlyData.length - 1]?.active || 0}
            </p>
          </div>
          
          <div className="text-center">
            <div className="w-4 h-4 bg-red-500 rounded-full mx-auto mb-2" />
            <p className="text-sm font-medium text-slate-300">
              {isRTL ? 'מתעכבים' : 'Delayed'}
            </p>
            <p className="text-lg font-bold text-red-400">
              {monthlyData[monthlyData.length - 1]?.delayed || 0}
            </p>
          </div>
          
          <div className="text-center">
            <div className="w-4 h-4 bg-purple-500 rounded-full mx-auto mb-2" />
            <p className="text-sm font-medium text-slate-300">
              {isRTL ? 'מתוכננים' : 'Planned'}
            </p>
            <p className="text-lg font-bold text-purple-400">
              {monthlyData[monthlyData.length - 1]?.planned || 0}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}