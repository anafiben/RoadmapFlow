import { describe, it, expect } from 'vitest';
import { 
  validateProject, 
  isValidReqNumber, 
  generateNextReqNumber,
  validateJsonImport,
  validateSpecialCharacters,
  sanitizeProjectData,
  ProjectError
} from '@/utils/errorHandling';
import { IProject } from '@/types';

describe('Validation Utilities', () => {
  const validProject: Partial<IProject> = {
    id: 'test-1',
    reqNumber: 'REQ-2024-001',
    title: {
      hebrew: 'פרויקט בדיקה',
      english: 'Test Project'
    },
    description: {
      hebrew: 'תיאור הפרויקט',
      english: 'Project description'
    },
    status: 'active',
    priority: 'medium',
    progress: 50,
    startDate: new Date('2024-01-01'),
    endDate: new Date('2024-12-31'),
    teamMembers: ['John Doe'],
    tasks: [],
    tags: ['test'],
    risks: [],
    milestones: []
  };

  describe('validateProject', () => {
    it('should validate a correct project', () => {
      const result = validateProject(validProject);
      
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should reject project without required titles', () => {
      const invalidProject = { ...validProject };
      delete invalidProject.title;
      
      const result = validateProject(invalidProject);
      
      expect(result.isValid).toBe(false);
      expect(result.errors.some(e => e.code === 'TITLE_REQUIRED')).toBe(true);
    });

    it('should reject project without REQ number', () => {
      const invalidProject = { ...validProject };
      delete invalidProject.reqNumber;
      
      const result = validateProject(invalidProject);
      
      expect(result.isValid).toBe(false);
      expect(result.errors.some(e => e.code === 'REQ_NUMBER_REQUIRED')).toBe(true);
    });

    it('should reject invalid REQ number format', () => {
      const invalidProject = { 
        ...validProject, 
        reqNumber: 'INVALID-FORMAT' 
      };
      
      const result = validateProject(invalidProject);
      
      expect(result.isValid).toBe(false);
      expect(result.errors.some(e => e.code === 'INVALID_REQ_FORMAT')).toBe(true);
    });

    it('should reject invalid date order', () => {
      const invalidProject = { 
        ...validProject,
        startDate: new Date('2024-12-31'),
        endDate: new Date('2024-01-01')
      };
      
      const result = validateProject(invalidProject);
      
      expect(result.isValid).toBe(false);
      expect(result.errors.some(e => e.code === 'INVALID_DATE_ORDER')).toBe(true);
    });

    it('should reject invalid progress values', () => {
      const invalidProject = { 
        ...validProject, 
        progress: 150 
      };
      
      const result = validateProject(invalidProject);
      
      expect(result.isValid).toBe(false);
      expect(result.errors.some(e => e.code === 'INVALID_PROGRESS')).toBe(true);
    });

    it('should reject invalid status', () => {
      const invalidProject = { 
        ...validProject, 
        status: 'invalid-status' as any
      };
      
      const result = validateProject(invalidProject);
      
      expect(result.isValid).toBe(false);
      expect(result.errors.some(e => e.code === 'INVALID_STATUS')).toBe(true);
    });

    it('should generate warnings for very long titles', () => {
      const longTitleProject = { 
        ...validProject,
        title: {
          hebrew: 'א'.repeat(600),
          english: 'A'.repeat(600)
        }
      };
      
      const result = validateProject(longTitleProject);
      
      expect(result.warnings.length).toBeGreaterThan(0);
      expect(result.warnings.some(w => w.includes('very long'))).toBe(true);
    });

    it('should warn about very long projects (over 5 years)', () => {
      const longProject = { 
        ...validProject,
        startDate: new Date('2024-01-01'),
        endDate: new Date('2030-01-01') // 6 years
      };
      
      const result = validateProject(longProject);
      
      expect(result.warnings.some(w => w.includes('exceeds 5 years'))).toBe(true);
    });
  });

  describe('isValidReqNumber', () => {
    it('should validate correct REQ number format', () => {
      expect(isValidReqNumber('REQ-2024-001')).toBe(true);
      expect(isValidReqNumber('REQ-2025-999')).toBe(true);
    });

    it('should reject invalid REQ number formats', () => {
      expect(isValidReqNumber('REQ-24-001')).toBe(false);
      expect(isValidReqNumber('REQ-2024-01')).toBe(false);
      expect(isValidReqNumber('req-2024-001')).toBe(false);
      expect(isValidReqNumber('REQ2024001')).toBe(false);
      expect(isValidReqNumber('PROJECT-2024-001')).toBe(false);
    });
  });

  describe('generateNextReqNumber', () => {
    it('should generate next REQ number correctly', () => {
      const existingProjects: IProject[] = [
        { ...validProject as IProject, reqNumber: 'REQ-2024-001' },
        { ...validProject as IProject, reqNumber: 'REQ-2024-003' },
        { ...validProject as IProject, reqNumber: 'REQ-2024-002' }
      ];
      
      const nextReq = generateNextReqNumber(existingProjects, 2024);
      expect(nextReq).toBe('REQ-2024-004');
    });

    it('should start from 001 for empty project list', () => {
      const nextReq = generateNextReqNumber([], 2024);
      expect(nextReq).toBe('REQ-2024-001');
    });

    it('should handle mixed years correctly', () => {
      const existingProjects: IProject[] = [
        { ...validProject as IProject, reqNumber: 'REQ-2023-999' },
        { ...validProject as IProject, reqNumber: 'REQ-2024-001' }
      ];
      
      const nextReq = generateNextReqNumber(existingProjects, 2024);
      expect(nextReq).toBe('REQ-2024-002');
    });
  });

  describe('validateJsonImport', () => {
    it('should validate correct JSON array', () => {
      const testProject = {
        ...validProject,
        startDate: '2024-01-01',
        endDate: '2024-12-31',
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z'
      };
      const validJson = JSON.stringify([testProject]);
      const result = validateJsonImport(validJson);
      
      expect(result.isValid).toBe(true);
      expect(result.data).toBeDefined();
    });

    it('should reject malformed JSON', () => {
      const invalidJson = '{"invalid": json}';
      const result = validateJsonImport(invalidJson);
      
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('Invalid JSON format');
    });

    it('should reject non-array JSON', () => {
      const nonArrayJson = JSON.stringify(validProject);
      const result = validateJsonImport(nonArrayJson);
      
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('must contain an array');
    });

    it('should reject array with invalid projects', () => {
      const invalidProject = { ...validProject, reqNumber: undefined };
      delete invalidProject.reqNumber;
      const invalidProjectArray = JSON.stringify([invalidProject]);
      const result = validateJsonImport(invalidProjectArray);
      
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('validation failed');
    });
  });

  describe('validateSpecialCharacters', () => {
    it('should validate normal text', () => {
      const result = validateSpecialCharacters('Normal text');
      expect(result.isValid).toBe(true);
      expect(result.issues).toHaveLength(0);
    });

    it('should detect control characters', () => {
      const textWithControlChars = 'Text with \x00 control';
      const result = validateSpecialCharacters(textWithControlChars);
      
      expect(result.isValid).toBe(false);
      expect(result.issues.some(i => i.includes('control characters'))).toBe(true);
    });

    it('should warn about extremely long text', () => {
      const longText = 'A'.repeat(15000);
      const result = validateSpecialCharacters(longText);
      
      expect(result.isValid).toBe(false);
      expect(result.issues.some(i => i.includes('extremely long'))).toBe(true);
    });

    it('should detect mixed text directions', () => {
      const mixedText = 'English עברית mixed';
      const result = validateSpecialCharacters(mixedText);
      
      expect(result.isValid).toBe(false);
      expect(result.issues.some(i => i.includes('Mixed RTL/LTR'))).toBe(true);
    });
  });

  describe('sanitizeProjectData', () => {
    it('should sanitize and clean project data', () => {
      const dirtyData = {
        id: '  test-id  ',
        reqNumber: 'req-2024-001',
        title: {
          hebrew: '  פרויקט בדיקה  ',
          english: '  Test Project  '
        },
        progress: '75',
        teamMembers: ['  John Doe  ', '', '  Jane Smith  '],
        tags: ['  tag1  ', '', '  tag2  ']
      };
      
      const sanitized = sanitizeProjectData(dirtyData);
      
      expect(sanitized.id).toBe('test-id');
      expect(sanitized.reqNumber).toBe('REQ-2024-001');
      expect(sanitized.title?.hebrew).toBe('פרויקט בדיקה');
      expect(sanitized.progress).toBe(75);
      expect(sanitized.teamMembers).toEqual(['John Doe', 'Jane Smith']);
      expect(sanitized.tags).toEqual(['tag1', 'tag2']);
    });

    it('should handle missing or invalid data gracefully', () => {
      const incompleteData = {
        title: { hebrew: 'עברית' },
        progress: 'invalid',
        startDate: 'invalid-date'
      };
      
      const sanitized = sanitizeProjectData(incompleteData);
      
      expect(sanitized.title?.english).toBe('');
      expect(sanitized.progress).toBeUndefined();
      expect(sanitized.startDate).toBeUndefined();
      expect(sanitized.tasks).toEqual([]);
      expect(sanitized.createdAt).toBeInstanceOf(Date);
      expect(sanitized.updatedAt).toBeInstanceOf(Date);
    });

    it('should clamp progress values to valid range', () => {
      const dataWithInvalidProgress = {
        progress: '150'
      };
      
      const sanitized = sanitizeProjectData(dataWithInvalidProgress);
      expect(sanitized.progress).toBe(100);
      
      const dataWithNegativeProgress = {
        progress: '-50'
      };
      
      const sanitized2 = sanitizeProjectData(dataWithNegativeProgress);
      expect(sanitized2.progress).toBe(0);
    });
  });

  describe('ProjectError', () => {
    it('should create error with proper properties', () => {
      const error = new ProjectError('Test error', 'TEST_ERROR', 'testField');
      
      expect(error.message).toBe('Test error');
      expect(error.code).toBe('TEST_ERROR');
      expect(error.field).toBe('testField');
      expect(error.name).toBe('ProjectError');
    });

    it('should be throwable and catchable', () => {
      expect(() => {
        throw new ProjectError('Test', 'CODE');
      }).toThrow(ProjectError);
      
      try {
        throw new ProjectError('Test error', 'TEST_CODE');
      } catch (error) {
        expect(error instanceof ProjectError).toBe(true);
        expect((error as ProjectError).code).toBe('TEST_CODE');
      }
    });
  });
});