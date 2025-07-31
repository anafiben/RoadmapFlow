export interface DateRange {
  from: Date;
  to: Date;
}

export interface ReportFilter {
  status: 'all' | 'planning' | 'active' | 'completed' | 'delayed';
  team: string;
  priority: 'all' | 'high' | 'medium' | 'low';
}

export interface ChartData {
  name: string;
  value: number;
  fill?: string;
  percentage?: number;
}

export interface TimelineData {
  name: string;
  start: Date;
  end: Date;
  progress: number;
  status: string;
  priority?: string;
  reqNumber?: string;
}

export interface ResourceData {
  member: string;
  projects: number;
  workload: number;
  efficiency: number;
  activeProjects: number;
  completedProjects: number;
}

export interface ProgressData {
  month: string;
  completed: number;
  active: number;
  delayed: number;
  planned: number;
}

export interface ExportOptions {
  format: 'pdf' | 'excel' | 'csv';
  includeCharts: boolean;
  includeData: boolean;
  reportSections: string[];
}

export interface ScheduleOptions {
  frequency: 'daily' | 'weekly' | 'monthly';
  recipients: string[];
  reportTypes: string[];
  autoExport: boolean;
  format: 'pdf' | 'excel';
}

export interface ReportMetric {
  id: string;
  name: string;
  type: 'number' | 'percentage' | 'chart' | 'table';
  category: 'overview' | 'status' | 'progress' | 'resources' | 'timeline';
  description: string;
  calculation: (projects: any[]) => any;
}

export interface CustomReport {
  id: string;
  name: string;
  description: string;
  metrics: ReportMetric[];
  layout: ReportLayout[];
  filters: ReportFilter;
  dateRange: DateRange;
  createdAt: Date;
  updatedAt: Date;
}

export interface ReportLayout {
  id: string;
  metricId: string;
  x: number;
  y: number;
  w: number;
  h: number;
}