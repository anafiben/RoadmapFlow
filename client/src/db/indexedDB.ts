import Dexie, { Table } from 'dexie';
import { IProject, ITask, IRisk, IMilestone } from '@/types';

export interface IComment {
  id: string;
  projectId: string;
  taskId?: string;
  userId: string;
  content: string;
  createdAt: Date;
  updatedAt?: Date;
}

// IndexedDB schema for large data storage
export interface IStoredProject extends IProject {
  lastSynced?: Date;
  version?: number;
}

export interface IStoredTask extends ITask {
  lastSynced?: Date;
  version?: number;
}

export interface IStoredComment extends IComment {
  lastSynced?: Date;
  version?: number;
}

export interface IStoredRisk extends IRisk {
  lastSynced?: Date;
  version?: number;
}

export interface IStoredMilestone extends IMilestone {
  lastSynced?: Date;
  version?: number;
}

export interface ICachedSearch {
  id?: number;
  query: string;
  results: string[]; // Project IDs
  timestamp: Date;
  ttl: number; // Time to live in milliseconds
}

export interface IPerformanceMetric {
  id?: number;
  name: string;
  value: number;
  timestamp: Date;
  metadata?: Record<string, any>;
}

class ProjectDatabase extends Dexie {
  projects!: Table<IStoredProject>;
  tasks!: Table<IStoredTask>;
  comments!: Table<IStoredComment>;
  risks!: Table<IStoredRisk>;
  milestones!: Table<IStoredMilestone>;
  cachedSearches!: Table<ICachedSearch>;
  performanceMetrics!: Table<IPerformanceMetric>;

  constructor() {
    super('ProjectManagementDB');
    
    this.version(1).stores({
      projects: 'id, status, priority, startDate, endDate, lastSynced, version, *teamMembers, *tags',
      tasks: 'id, projectId, status, priority, assignedTo, dueDate, lastSynced, version',
      comments: 'id, projectId, taskId, userId, createdAt, lastSynced, version',
      risks: 'id, projectId, status, priority, riskScore, lastSynced, version',
      milestones: 'id, projectId, status, dueDate, lastSynced, version',
      cachedSearches: '++id, query, timestamp, ttl',
      performanceMetrics: '++id, name, timestamp'
    });
  }

  // Bulk operations for better performance
  async bulkPutProjects(projects: IStoredProject[]): Promise<void> {
    const projectsWithSync = projects.map(project => ({
      ...project,
      lastSynced: new Date(),
      version: (project.version || 0) + 1
    }));

    await this.projects.bulkPut(projectsWithSync);
  }

  async bulkPutTasks(tasks: IStoredTask[]): Promise<void> {
    const tasksWithSync = tasks.map(task => ({
      ...task,
      lastSynced: new Date(),
      version: (task.version || 0) + 1
    }));

    await this.tasks.bulkPut(tasksWithSync);
  }

  // Efficient querying with indexes
  async getProjectsByStatus(status: string): Promise<IStoredProject[]> {
    return await this.projects.where('status').equals(status).toArray();
  }

  async getProjectsByPriority(priority: string): Promise<IStoredProject[]> {
    return await this.projects.where('priority').equals(priority).toArray();
  }

  async getProjectsByDateRange(startDate: Date, endDate: Date): Promise<IStoredProject[]> {
    return await this.projects
      .where('startDate')
      .between(startDate, endDate, true, true)
      .toArray();
  }

  async getProjectsWithTasks(projectIds: string[]): Promise<{
    projects: IStoredProject[],
    tasks: IStoredTask[]
  }> {
    const [projects, tasks] = await Promise.all([
      this.projects.where('id').anyOf(projectIds).toArray(),
      this.tasks.where('projectId').anyOf(projectIds).toArray()
    ]);

    return { projects, tasks };
  }

  // Search caching
  async getCachedSearch(query: string): Promise<ICachedSearch | null> {
    const cached = await this.cachedSearches
      .where('query')
      .equals(query)
      .first();

    if (!cached) return null;

    // Check if cache is still valid
    const now = new Date().getTime();
    if (now - cached.timestamp.getTime() > cached.ttl) {
      await this.cachedSearches.delete(cached.id!);
      return null;
    }

    return cached;
  }

  async setCachedSearch(query: string, projectIds: string[], ttl: number = 300000): Promise<void> {
    await this.cachedSearches.put({
      query,
      results: projectIds,
      timestamp: new Date(),
      ttl
    });
  }

  async clearExpiredSearchCache(): Promise<void> {
    const now = new Date().getTime();
    const expired = await this.cachedSearches
      .filter(cached => now - cached.timestamp.getTime() > cached.ttl)
      .toArray();

    const expiredIds = expired.map(item => item.id!);
    await this.cachedSearches.bulkDelete(expiredIds);
  }

  // Performance metrics storage
  async addPerformanceMetric(name: string, value: number, metadata?: Record<string, any>): Promise<void> {
    await this.performanceMetrics.add({
      name,
      value,
      timestamp: new Date(),
      metadata
    });
  }

  async getPerformanceMetrics(name: string, limit: number = 100): Promise<IPerformanceMetric[]> {
    return await this.performanceMetrics
      .where('name')
      .equals(name)
      .reverse()
      .limit(limit)
      .toArray();
  }

  // Data synchronization helpers
  async getProjectsModifiedSince(date: Date): Promise<IStoredProject[]> {
    return await this.projects
      .where('lastSynced')
      .above(date)
      .toArray();
  }

  async getConflictingProjects(serverProjects: IStoredProject[]): Promise<{
    conflicts: IStoredProject[],
    toUpdate: IStoredProject[]
  }> {
    const conflicts: IStoredProject[] = [];
    const toUpdate: IStoredProject[] = [];

    for (const serverProject of serverProjects) {
      const localProject = await this.projects.get(serverProject.id);
      
      if (!localProject) {
        toUpdate.push(serverProject);
      } else if (localProject.version !== serverProject.version) {
        if (localProject.lastSynced && serverProject.lastSynced && 
            localProject.lastSynced > serverProject.lastSynced) {
          conflicts.push(localProject);
        } else {
          toUpdate.push(serverProject);
        }
      }
    }

    return { conflicts, toUpdate };
  }

  // Database maintenance
  async cleanupOldData(daysToKeep: number = 30): Promise<void> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);

    // Clean up old performance metrics
    await this.performanceMetrics
      .where('timestamp')
      .below(cutoffDate)
      .delete();

    // Clean up old cached searches
    await this.clearExpiredSearchCache();
  }

  async getStorageInfo(): Promise<{
    totalSize: number,
    usedSize: number,
    tables: Record<string, number>
  }> {
    const tables = {
      projects: await this.projects.count(),
      tasks: await this.tasks.count(),
      comments: await this.comments.count(),
      risks: await this.risks.count(),
      milestones: await this.milestones.count(),
      cachedSearches: await this.cachedSearches.count(),
      performanceMetrics: await this.performanceMetrics.count()
    };

    // Estimate storage usage (rough calculation)
    const usedSize = Object.values(tables).reduce((sum, count) => sum + count, 0) * 1024; // Rough estimate

    return {
      totalSize: 0, // Would need Storage API for actual values
      usedSize,
      tables
    };
  }

  // Transaction helpers for better performance
  async performBatchUpdate(
    projects: IStoredProject[],
    tasks: IStoredTask[],
    comments: IStoredComment[]
  ): Promise<void> {
    await this.transaction('rw', [this.projects, this.tasks, this.comments], async () => {
      await this.bulkPutProjects(projects);
      await this.bulkPutTasks(tasks);
      
      const commentsWithSync = comments.map(comment => ({
        ...comment,
        lastSynced: new Date(),
        version: (comment.version || 0) + 1
      }));
      
      await this.comments.bulkPut(commentsWithSync);
    });
  }
}

// Singleton instance
export const db = new ProjectDatabase();

// Database management utilities
export class DatabaseManager {
  static async initialize(): Promise<void> {
    try {
      await db.open();
      console.log('IndexedDB initialized successfully');
      
      // Run maintenance tasks
      await db.cleanupOldData();
    } catch (error) {
      console.error('Failed to initialize IndexedDB:', error);
      throw error;
    }
  }

  static async clear(): Promise<void> {
    await db.delete();
    await db.open();
  }

  static async export(): Promise<string> {
    const data = {
      projects: await db.projects.toArray(),
      tasks: await db.tasks.toArray(),
      comments: await db.comments.toArray(),
      risks: await db.risks.toArray(),
      milestones: await db.milestones.toArray()
    };

    return JSON.stringify(data, null, 2);
  }

  static async import(jsonData: string): Promise<void> {
    const data = JSON.parse(jsonData);
    
    await db.transaction('rw', [db.projects, db.tasks, db.comments, db.risks, db.milestones], async () => {
      if (data.projects) await db.projects.bulkPut(data.projects);
      if (data.tasks) await db.tasks.bulkPut(data.tasks);
      if (data.comments) await db.comments.bulkPut(data.comments);
      if (data.risks) await db.risks.bulkPut(data.risks);
      if (data.milestones) await db.milestones.bulkPut(data.milestones);
    });
  }

  static async getHealthCheck(): Promise<{
    status: 'healthy' | 'degraded' | 'error',
    details: Record<string, any>
  }> {
    try {
      const storageInfo = await db.getStorageInfo();
      const isHealthy = storageInfo.usedSize < 50 * 1024 * 1024; // 50MB threshold
      
      return {
        status: isHealthy ? 'healthy' : 'degraded',
        details: {
          ...storageInfo,
          lastCleanup: new Date().toISOString()
        }
      };
    } catch (error) {
      return {
        status: 'error',
        details: { error: error instanceof Error ? error.message : 'Unknown error' }
      };
    }
  }
}