import { IProject, Status, Priority } from '@/types';

export interface ValidationError {
  field: string;
  message: string;
  code: string;
}

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
  warnings: string[];
}

// Project validation utilities
export function validateProject(project: Partial<IProject>): ValidationResult {
  const errors: ValidationError[] = [];
  const warnings: string[] = [];

  // Required fields validation
  if (!project.title?.hebrew || !project.title?.english) {
    errors.push({
      field: 'title',
      message: 'Both Hebrew and English titles are required',
      code: 'TITLE_REQUIRED'
    });
  }

  if (!project.reqNumber) {
    errors.push({
      field: 'reqNumber',
      message: 'REQ number is required',
      code: 'REQ_NUMBER_REQUIRED'
    });
  }

  // REQ number format validation
  if (project.reqNumber && !isValidReqNumber(project.reqNumber)) {
    errors.push({
      field: 'reqNumber',
      message: 'REQ number must follow format: REQ-YYYY-NNN',
      code: 'INVALID_REQ_FORMAT'
    });
  }

  // Title length validation
  if (project.title?.hebrew && project.title.hebrew.length > 500) {
    warnings.push('Hebrew title is very long and may be truncated in UI');
  }

  if (project.title?.english && project.title.english.length > 500) {
    warnings.push('English title is very long and may be truncated in UI');
  }

  // Date validation
  if (project.startDate && project.endDate) {
    if (project.endDate < project.startDate) {
      errors.push({
        field: 'dates',
        message: 'End date cannot be before start date',
        code: 'INVALID_DATE_ORDER'
      });
    }

    // Check for extreme dates
    const minDate = new Date(1900, 0, 1);
    const maxDate = new Date(2100, 11, 31);
    
    if (project.startDate < minDate || project.startDate > maxDate) {
      warnings.push('Start date is outside normal range (1900-2100)');
    }
    
    if (project.endDate < minDate || project.endDate > maxDate) {
      warnings.push('End date is outside normal range (1900-2100)');
    }

    // Check for very long projects (over 5 years)
    const yearsDiff = (project.endDate.getTime() - project.startDate.getTime()) / (1000 * 60 * 60 * 24 * 365);
    if (yearsDiff > 5) {
      warnings.push('Project duration exceeds 5 years - consider breaking into phases');
    }
  }

  // Progress validation
  if (project.progress !== undefined) {
    if (project.progress < 0 || project.progress > 100) {
      errors.push({
        field: 'progress',
        message: 'Progress must be between 0 and 100',
        code: 'INVALID_PROGRESS'
      });
    }
  }

  // Status validation
  const validStatuses: Status[] = ['active', 'completed', 'pending', 'planning', 'hold', 'delayed'];
  if (project.status && !validStatuses.includes(project.status)) {
    errors.push({
      field: 'status',
      message: `Status must be one of: ${validStatuses.join(', ')}`,
      code: 'INVALID_STATUS'
    });
  }

  // Priority validation
  const validPriorities: Priority[] = ['low', 'medium', 'high'];
  if (project.priority && !validPriorities.includes(project.priority)) {
    errors.push({
      field: 'priority',
      message: `Priority must be one of: ${validPriorities.join(', ')}`,
      code: 'INVALID_PRIORITY'
    });
  }

  // Team members validation
  if (project.teamMembers && project.teamMembers.length === 0) {
    warnings.push('Project has no team members assigned');
  }

  // Description validation
  if (!project.description?.hebrew && !project.description?.english) {
    warnings.push('Project has no description');
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings
  };
}

// REQ number validation
export function isValidReqNumber(reqNumber: string): boolean {
  const reqPattern = /^REQ-\d{4}-\d{3}$/;
  return reqPattern.test(reqNumber);
}

// Generate next REQ number
export function generateNextReqNumber(existingProjects: IProject[]): string {
  const currentYear = new Date().getFullYear();
  const prefix = `REQ-${currentYear}-`;
  
  const existingNumbers = existingProjects
    .map(p => p.reqNumber)
    .filter(req => req.startsWith(prefix))
    .map(req => parseInt(req.replace(prefix, ''), 10))
    .filter(num => !isNaN(num));

  const nextNumber = existingNumbers.length > 0 ? Math.max(...existingNumbers) + 1 : 1;
  return `${prefix}${String(nextNumber).padStart(3, '0')}`;
}

// JSON import validation
export function validateJsonImport(jsonString: string): { isValid: boolean; data?: any; error?: string } {
  try {
    const data = JSON.parse(jsonString);
    
    // Check if it's an array of projects
    if (!Array.isArray(data)) {
      return {
        isValid: false,
        error: 'JSON must contain an array of projects'
      };
    }

    // Validate each project in the array
    for (let i = 0; i < data.length; i++) {
      const projectData = data[i];
      const validation = validateProject(projectData);
      
      if (!validation.isValid) {
        return {
          isValid: false,
          error: `Project ${i + 1}: ${validation.errors[0].message}`
        };
      }
    }

    return {
      isValid: true,
      data
    };
    
  } catch (error) {
    return {
      isValid: false,
      error: `Invalid JSON format: ${(error as Error).message}`
    };
  }
}

// Special characters validation
export function validateSpecialCharacters(text: string): { isValid: boolean; issues: string[] } {
  const issues: string[] = [];
  
  // Check for potentially problematic characters
  const problematicPatterns = [
    { pattern: /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/, message: 'Contains control characters' },
    { pattern: /[\uFFF0-\uFFFF]/, message: 'Contains non-character codepoints' },
    { pattern: /[\uD800-\uDFFF]/, message: 'Contains unpaired surrogate characters' }
  ];

  for (const { pattern, message } of problematicPatterns) {
    if (pattern.test(text)) {
      issues.push(message);
    }
  }

  // Check for extremely long text
  if (text.length > 10000) {
    issues.push('Text is extremely long and may cause performance issues');
  }

  // Check for mixed text directions (could cause layout issues)
  const hasRTL = /[\u0590-\u05FF\u0600-\u06FF\u0750-\u077F]/.test(text);
  const hasLTR = /[A-Za-z]/.test(text);
  
  if (hasRTL && hasLTR) {
    issues.push('Mixed RTL/LTR text may cause layout issues');
  }

  return {
    isValid: issues.length === 0,
    issues
  };
}

// Error boundary utility
export class ProjectError extends Error {
  public code: string;
  public field?: string;
  
  constructor(message: string, code: string, field?: string) {
    super(message);
    this.name = 'ProjectError';
    this.code = code;
    this.field = field;
  }
}

// Safe data transformation utilities
export function sanitizeProjectData(data: any): Partial<IProject> {
  const sanitized: any = {};

  // Safely extract and validate each field
  if (data.id && typeof data.id === 'string') {
    sanitized.id = data.id.trim();
  }

  if (data.reqNumber && typeof data.reqNumber === 'string') {
    sanitized.reqNumber = data.reqNumber.trim().toUpperCase();
  }

  if (data.title) {
    sanitized.title = {
      hebrew: typeof data.title.hebrew === 'string' ? data.title.hebrew.trim() : '',
      english: typeof data.title.english === 'string' ? data.title.english.trim() : ''
    };
  }

  if (data.description) {
    sanitized.description = {
      hebrew: typeof data.description.hebrew === 'string' ? data.description.hebrew.trim() : '',
      english: typeof data.description.english === 'string' ? data.description.english.trim() : ''
    };
  }

  if (data.status && typeof data.status === 'string') {
    sanitized.status = data.status.toLowerCase() as Status;
  }

  if (data.priority && typeof data.priority === 'string') {
    sanitized.priority = data.priority.toLowerCase() as Priority;
  }

  if (data.progress !== undefined) {
    const progress = Number(data.progress);
    if (!isNaN(progress)) {
      sanitized.progress = Math.max(0, Math.min(100, progress));
    }
  }

  // Safe date parsing
  if (data.startDate) {
    const startDate = new Date(data.startDate);
    if (!isNaN(startDate.getTime())) {
      sanitized.startDate = startDate;
    }
  }

  if (data.endDate) {
    const endDate = new Date(data.endDate);
    if (!isNaN(endDate.getTime())) {
      sanitized.endDate = endDate;
    }
  }

  // Safe array handling
  if (Array.isArray(data.teamMembers)) {
    sanitized.teamMembers = data.teamMembers
      .filter((member: any) => typeof member === 'string')
      .map((member: any) => member.trim())
      .filter((member: any) => member.length > 0);
  }

  if (Array.isArray(data.tags)) {
    sanitized.tags = data.tags
      .filter((tag: any) => typeof tag === 'string')
      .map((tag: any) => tag.trim())
      .filter((tag: any) => tag.length > 0);
  }

  // Default arrays for required fields
  sanitized.tasks = Array.isArray(data.tasks) ? data.tasks : [];
  sanitized.risks = Array.isArray(data.risks) ? data.risks : [];
  sanitized.milestones = Array.isArray(data.milestones) ? data.milestones : [];

  // Default dates
  sanitized.createdAt = data.createdAt ? new Date(data.createdAt) : new Date();
  sanitized.updatedAt = new Date();

  return sanitized;
}

// Memory usage monitoring
export function checkMemoryUsage(): { isHigh: boolean; usage: number; warning?: string } {
  if ('memory' in performance) {
    const memory = (performance as any).memory;
    const usedMB = memory.usedJSHeapSize / 1024 / 1024;
    const limitMB = memory.jsHeapSizeLimit / 1024 / 1024;
    const percentage = (usedMB / limitMB) * 100;

    return {
      isHigh: percentage > 80,
      usage: percentage,
      warning: percentage > 80 ? 'Memory usage is high. Consider clearing data or refreshing the page.' : undefined
    };
  }

  return { isHigh: false, usage: 0 };
}

// Performance monitoring for large datasets
export function measureDatasetPerformance<T>(
  operation: () => T,
  threshold: number = 1000
): { result: T; duration: number; isSlowPerformance: boolean } {
  const start = performance.now();
  const result = operation();
  const duration = performance.now() - start;

  return {
    result,
    duration,
    isSlowPerformance: duration > threshold
  };
}