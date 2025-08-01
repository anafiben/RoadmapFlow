// Test helper functions and utilities
import { IProject } from '@/types';

export function createMockProject(overrides: Partial<IProject> = {}): IProject {
  return {
    id: crypto.randomUUID(),
    reqNumber: 'REQ-2024-001',
    title: {
      hebrew: 'פרויקט בדיקה',
      english: 'Test Project'
    },
    description: {
      hebrew: 'תיאור פרויקט הבדיקה',
      english: 'Test project description'
    },
    status: 'active',
    priority: 'medium',
    progress: 50,
    startDate: new Date('2024-01-01'),
    endDate: new Date('2024-12-31'),
    teamMembers: ['John Doe', 'Jane Smith'],
    tasks: [],
    tags: ['test', 'demo'],
    risks: [],
    milestones: [],
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
    ...overrides
  };
}

export function createMockProjects(count: number): IProject[] {
  return Array.from({ length: count }, (_, index) => 
    createMockProject({
      id: `test-project-${index + 1}`,
      reqNumber: `REQ-2024-${String(index + 1).padStart(3, '0')}`,
      title: {
        hebrew: `פרויקט מספר ${index + 1}`,
        english: `Project Number ${index + 1}`
      }
    })
  );
}

export function mockLocalStorage() {
  const store: { [key: string]: string } = {};
  
  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => { store[key] = value; },
    removeItem: (key: string) => { delete store[key]; },
    clear: () => { Object.keys(store).forEach(key => delete store[key]); },
    get length() { return Object.keys(store).length; },
    key: (index: number) => Object.keys(store)[index] || null
  };
}

export function waitFor(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export function generateReqNumber(year: number, sequence: number): string {
  return `REQ-${year}-${String(sequence).padStart(3, '0')}`;
}

export function createValidationError(code: string, message: string, field?: string) {
  return { code, message, field };
}

export function expectToBeValidProject(project: any) {
  expect(project).toHaveProperty('id');
  expect(project).toHaveProperty('reqNumber');
  expect(project).toHaveProperty('title');
  expect(project.title).toHaveProperty('hebrew');
  expect(project.title).toHaveProperty('english');
  expect(project).toHaveProperty('status');
  expect(['active', 'completed', 'pending', 'planning', 'hold', 'delayed']).toContain(project.status);
}