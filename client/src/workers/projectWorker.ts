// Web Worker for heavy project calculations
import { IProject } from '@/types';

export interface WorkerMessage {
  type: 'FILTER_PROJECTS' | 'SEARCH_PROJECTS' | 'CALCULATE_METRICS' | 'SORT_PROJECTS';
  payload: any;
  id: string;
}

export interface WorkerResponse {
  type: string;
  payload: any;
  id: string;
  error?: string;
}

// Project filtering logic
function filterProjects(projects: IProject[], filters: any): IProject[] {
  let filtered = [...projects];

  // Filter by search term
  if (filters.search) {
    const searchTerm = filters.search.toLowerCase();
    filtered = filtered.filter(p => 
      p.title.hebrew.toLowerCase().includes(searchTerm) ||
      p.title.english.toLowerCase().includes(searchTerm) ||
      p.description.hebrew.toLowerCase().includes(searchTerm) ||
      p.description.english.toLowerCase().includes(searchTerm) ||
      p.reqNumber.toLowerCase().includes(searchTerm)
    );
  }

  // Filter by status
  if (filters.status) {
    filtered = filtered.filter(p => p.status === filters.status);
  }

  // Filter by priority
  if (filters.priority) {
    filtered = filtered.filter(p => p.priority === filters.priority);
  }

  // Filter by date range
  if (filters.startDate && filters.endDate) {
    const startDate = new Date(filters.startDate);
    const endDate = new Date(filters.endDate);
    filtered = filtered.filter(p => {
      if (!p.startDate) return false;
      const projectStart = new Date(p.startDate);
      return projectStart >= startDate && projectStart <= endDate;
    });
  }

  // Filter by team members
  if (filters.teamMembers && filters.teamMembers.length > 0) {
    filtered = filtered.filter(p => 
      p.teamMembers && p.teamMembers.some(member => filters.teamMembers.includes(member))
    );
  }

  // Filter by tags
  if (filters.tags && filters.tags.length > 0) {
    filtered = filtered.filter(p => 
      p.tags && p.tags.some(tag => filters.tags.includes(tag))
    );
  }

  return filtered;
}

// Advanced search with fuzzy matching
function searchProjects(projects: IProject[], query: string, options: {
  fuzzyThreshold?: number;
  includeScore?: boolean;
  searchFields?: string[];
}): IProject[] | Array<{ project: IProject; score: number }> {
  const { fuzzyThreshold = 0.3, includeScore = false, searchFields = [] } = options;
  const queryLower = query.toLowerCase();
  
  const results = projects.map(project => {
    let score = 0;
    let matches = 0;

    // Define searchable fields with weights
    const fields = [
      { value: project.title.hebrew, weight: 3 },
      { value: project.title.english, weight: 3 },
      { value: project.description.hebrew, weight: 2 },
      { value: project.description.english, weight: 2 },
      { value: project.reqNumber, weight: 2.5 },
      { value: project.status, weight: 1 },
      { value: project.priority, weight: 1 },
      ...(project.teamMembers || []).map(member => ({ value: member, weight: 1.5 })),
      ...(project.tags || []).map(tag => ({ value: tag, weight: 1.2 }))
    ];

    // Filter fields if specific fields are requested
    const searchableFields = searchFields.length > 0 
      ? fields.filter(field => searchFields.some(sf => field.value.includes(sf)))
      : fields;

    searchableFields.forEach(field => {
      const fieldValue = field.value.toLowerCase();
      
      // Exact match
      if (fieldValue === queryLower) {
        score += field.weight * 3;
        matches++;
      }
      // Starts with
      else if (fieldValue.startsWith(queryLower)) {
        score += field.weight * 2;
        matches++;
      }
      // Contains
      else if (fieldValue.includes(queryLower)) {
        score += field.weight;
        matches++;
      }
      // Fuzzy match (simple implementation)
      else if (calculateSimilarity(fieldValue, queryLower) > fuzzyThreshold) {
        score += field.weight * 0.5;
        matches++;
      }
    });

    // Normalize score by number of matches
    if (matches > 0) {
      score = score / matches;
    }

    return { project, score, matches };
  });

  // Filter out projects with no matches and sort by score
  const filteredResults = results
    .filter(result => result.matches > 0)
    .sort((a, b) => b.score - a.score);

  return includeScore 
    ? filteredResults.map(r => ({ project: r.project, score: r.score }))
    : filteredResults.map(r => r.project);
}

// Simple similarity calculation (Levenshtein-like)
function calculateSimilarity(str1: string, str2: string): number {
  const longer = str1.length > str2.length ? str1 : str2;
  const shorter = str1.length > str2.length ? str2 : str1;
  
  if (longer.length === 0) return 1.0;
  
  const editDistance = levenshteinDistance(longer, shorter);
  return (longer.length - editDistance) / longer.length;
}

function levenshteinDistance(str1: string, str2: string): number {
  const matrix = [];
  
  for (let i = 0; i <= str2.length; i++) {
    matrix[i] = [i];
  }
  
  for (let j = 0; j <= str1.length; j++) {
    matrix[0][j] = j;
  }
  
  for (let i = 1; i <= str2.length; i++) {
    for (let j = 1; j <= str1.length; j++) {
      if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }
    }
  }
  
  return matrix[str2.length][str1.length];
}

// Calculate project metrics
function calculateMetrics(projects: IProject[]): {
  totalProjects: number;
  statusDistribution: Record<string, number>;
  priorityDistribution: Record<string, number>;
  averageProgress: number;
  overdueProjects: number;
  upcomingDeadlines: IProject[];
  teamWorkload: Record<string, number>;
  tagFrequency: Record<string, number>;
} {
  const now = new Date();
  const oneWeekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  const statusDistribution: Record<string, number> = {};
  const priorityDistribution: Record<string, number> = {};
  const teamWorkload: Record<string, number> = {};
  const tagFrequency: Record<string, number> = {};
  
  let totalProgress = 0;
  let overdueCount = 0;
  const upcomingDeadlines: IProject[] = [];

  projects.forEach(project => {
    // Status distribution
    statusDistribution[project.status] = (statusDistribution[project.status] || 0) + 1;
    
    // Priority distribution
    priorityDistribution[project.priority] = (priorityDistribution[project.priority] || 0) + 1;
    
    // Progress calculation
    totalProgress += project.progress || 0;
    
    // Overdue projects
    if (project.endDate && new Date(project.endDate) < now && project.status !== 'completed') {
      overdueCount++;
    }
    
    // Upcoming deadlines
    if (project.endDate && new Date(project.endDate) <= oneWeekFromNow && new Date(project.endDate) >= now) {
      upcomingDeadlines.push(project);
    }
    
    // Team workload
    if (project.teamMembers) {
      project.teamMembers.forEach(member => {
        teamWorkload[member] = (teamWorkload[member] || 0) + 1;
      });
    }
    
    // Tag frequency
    if (project.tags) {
      project.tags.forEach(tag => {
        tagFrequency[tag] = (tagFrequency[tag] || 0) + 1;
      });
    }
  });

  return {
    totalProjects: projects.length,
    statusDistribution,
    priorityDistribution,
    averageProgress: projects.length > 0 ? totalProgress / projects.length : 0,
    overdueProjects: overdueCount,
    upcomingDeadlines: upcomingDeadlines.sort((a, b) => 
      new Date(a.endDate!).getTime() - new Date(b.endDate!).getTime()
    ),
    teamWorkload,
    tagFrequency
  };
}

// Sort projects with multiple criteria
function sortProjects(projects: IProject[], sortCriteria: {
  field: string;
  direction: 'asc' | 'desc';
}[]): IProject[] {
  return [...projects].sort((a, b) => {
    for (const criteria of sortCriteria) {
      let aValue = getNestedValue(a, criteria.field);
      let bValue = getNestedValue(b, criteria.field);
      
      // Handle different data types
      if (typeof aValue === 'string') aValue = aValue.toLowerCase();
      if (typeof bValue === 'string') bValue = bValue.toLowerCase();
      
      if (aValue instanceof Date) aValue = aValue.getTime();
      if (bValue instanceof Date) bValue = bValue.getTime();
      
      let comparison = 0;
      if (aValue < bValue) comparison = -1;
      else if (aValue > bValue) comparison = 1;
      
      if (comparison !== 0) {
        return criteria.direction === 'desc' ? -comparison : comparison;
      }
    }
    return 0;
  });
}

function getNestedValue(obj: any, path: string): any {
  return path.split('.').reduce((current, key) => current?.[key], obj);
}

// Main worker message handler
self.onmessage = (event: MessageEvent<WorkerMessage>) => {
  const { type, payload, id } = event.data;
  
  try {
    let result: any;
    
    switch (type) {
      case 'FILTER_PROJECTS':
        result = filterProjects(payload.projects, payload.filters);
        break;
        
      case 'SEARCH_PROJECTS':
        result = searchProjects(payload.projects, payload.query, payload.options || {});
        break;
        
      case 'CALCULATE_METRICS':
        result = calculateMetrics(payload.projects);
        break;
        
      case 'SORT_PROJECTS':
        result = sortProjects(payload.projects, payload.sortCriteria);
        break;
        
      default:
        throw new Error(`Unknown message type: ${type}`);
    }
    
    self.postMessage({
      type,
      payload: result,
      id
    } as WorkerResponse);
    
  } catch (error) {
    self.postMessage({
      type,
      payload: null,
      id,
      error: error instanceof Error ? error.message : 'Unknown error'
    } as WorkerResponse);
  }
};

// Export for TypeScript
export {};