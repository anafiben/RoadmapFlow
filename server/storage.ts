import { 
  projects, 
  users, 
  tasks,
  auditLogs,
  securityEvents,
  type User, 
  type UpsertUser,
  type Project, 
  type Task,
  type AuditLog,
  type SecurityEvent,
  type InsertAuditLog,
  type InsertSecurityEvent
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, gte } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUserLastLogin(userId: string): Promise<void>;
  
  // Project operations
  getProjects(userId?: string): Promise<Project[]>;
  getProject(id: string): Promise<Project | undefined>;
  createProject(project: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>): Promise<Project>;
  updateProject(id: string, updates: Partial<Project>): Promise<Project | undefined>;
  deleteProject(id: string): Promise<boolean>;
  
  // Task operations
  getTasks(projectId?: string): Promise<Task[]>;
  getTask(id: string): Promise<Task | undefined>;
  createTask(task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): Promise<Task>;
  updateTask(id: string, updates: Partial<Task>): Promise<Task | undefined>;
  deleteTask(id: string): Promise<boolean>;
  
  // Audit log operations
  createAuditLog(log: InsertAuditLog): Promise<AuditLog>;
  getAuditLogs(userId?: string, limit?: number): Promise<AuditLog[]>;
  
  // Security event operations
  createSecurityEvent(event: InsertSecurityEvent): Promise<SecurityEvent>;
  getSecurityEvents(userId?: string, severity?: string, limit?: number): Promise<SecurityEvent[]>;
  
  // Security utilities
  incrementFailedLoginAttempts(userId: string): Promise<void>;
  resetFailedLoginAttempts(userId: string): Promise<void>;
  lockUserAccount(userId: string, lockDuration: number): Promise<void>;
  isUserAccountLocked(userId: string): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  // User operations (mandatory for Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    try {
      const [user] = await db.select().from(users).where(eq(users.id, id));
      return user;
    } catch (error) {
      console.error('Error getting user:', error);
      return undefined;
    }
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    try {
      const [user] = await db
        .insert(users)
        .values(userData)
        .onConflictDoUpdate({
          target: users.id,
          set: {
            ...userData,
            updatedAt: new Date(),
            lastLoginAt: new Date(),
          },
        })
        .returning();
      return user;
    } catch (error) {
      console.error('Error upserting user:', error);
      throw new Error('Failed to create or update user');
    }
  }

  async updateUserLastLogin(userId: string): Promise<void> {
    try {
      await db
        .update(users)
        .set({ 
          lastLoginAt: new Date(),
          updatedAt: new Date()
        })
        .where(eq(users.id, userId));
    } catch (error) {
      console.error('Error updating user last login:', error);
    }
  }

  // Project operations
  async getProjects(userId?: string): Promise<Project[]> {
    try {
      let query = db.select().from(projects);
      
      if (userId) {
        query = query.where(eq(projects.ownerId, userId));
      }
      
      return await query.orderBy(desc(projects.updatedAt));
    } catch (error) {
      console.error('Error getting projects:', error);
      return [];
    }
  }

  async getProject(id: string): Promise<Project | undefined> {
    try {
      const [project] = await db.select().from(projects).where(eq(projects.id, id));
      return project;
    } catch (error) {
      console.error('Error getting project:', error);
      return undefined;
    }
  }

  async createProject(projectData: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>): Promise<Project> {
    try {
      const [project] = await db
        .insert(projects)
        .values({
          ...projectData,
          createdAt: new Date(),
          updatedAt: new Date(),
        })
        .returning();
      return project;
    } catch (error) {
      console.error('Error creating project:', error);
      throw new Error('Failed to create project');
    }
  }

  async updateProject(id: string, updates: Partial<Project>): Promise<Project | undefined> {
    try {
      const [project] = await db
        .update(projects)
        .set({
          ...updates,
          updatedAt: new Date(),
        })
        .where(eq(projects.id, id))
        .returning();
      return project;
    } catch (error) {
      console.error('Error updating project:', error);
      return undefined;
    }
  }

  async deleteProject(id: string): Promise<boolean> {
    try {
      const result = await db.delete(projects).where(eq(projects.id, id));
      return result.rowCount > 0;
    } catch (error) {
      console.error('Error deleting project:', error);
      return false;
    }
  }

  // Task operations
  async getTasks(projectId?: string): Promise<Task[]> {
    try {
      let query = db.select().from(tasks);
      
      if (projectId) {
        query = query.where(eq(tasks.projectId, projectId));
      }
      
      return await query.orderBy(desc(tasks.updatedAt));
    } catch (error) {
      console.error('Error getting tasks:', error);
      return [];
    }
  }

  async getTask(id: string): Promise<Task | undefined> {
    try {
      const [task] = await db.select().from(tasks).where(eq(tasks.id, id));
      return task;
    } catch (error) {
      console.error('Error getting task:', error);
      return undefined;
    }
  }

  async createTask(taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): Promise<Task> {
    try {
      const [task] = await db
        .insert(tasks)
        .values({
          ...taskData,
          createdAt: new Date(),
          updatedAt: new Date(),
        })
        .returning();
      return task;
    } catch (error) {
      console.error('Error creating task:', error);
      throw new Error('Failed to create task');
    }
  }

  async updateTask(id: string, updates: Partial<Task>): Promise<Task | undefined> {
    try {
      const [task] = await db
        .update(tasks)
        .set({
          ...updates,
          updatedAt: new Date(),
        })
        .where(eq(tasks.id, id))
        .returning();
      return task;
    } catch (error) {
      console.error('Error updating task:', error);
      return undefined;
    }
  }

  async deleteTask(id: string): Promise<boolean> {
    try {
      const result = await db.delete(tasks).where(eq(tasks.id, id));
      return result.rowCount > 0;
    } catch (error) {
      console.error('Error deleting task:', error);
      return false;
    }
  }

  // Audit log operations
  async createAuditLog(logData: InsertAuditLog): Promise<AuditLog> {
    try {
      const [log] = await db
        .insert(auditLogs)
        .values(logData)
        .returning();
      return log;
    } catch (error) {
      console.error('Error creating audit log:', error);
      throw new Error('Failed to create audit log');
    }
  }

  async getAuditLogs(userId?: string, limit: number = 100): Promise<AuditLog[]> {
    try {
      let query = db.select().from(auditLogs);
      
      if (userId) {
        query = query.where(eq(auditLogs.userId, userId));
      }
      
      return await query
        .orderBy(desc(auditLogs.timestamp))
        .limit(limit);
    } catch (error) {
      console.error('Error getting audit logs:', error);
      return [];
    }
  }

  // Security event operations
  async createSecurityEvent(eventData: InsertSecurityEvent): Promise<SecurityEvent> {
    try {
      const [event] = await db
        .insert(securityEvents)
        .values(eventData)
        .returning();
      return event;
    } catch (error) {
      console.error('Error creating security event:', error);
      throw new Error('Failed to create security event');
    }
  }

  async getSecurityEvents(userId?: string, severity?: string, limit: number = 100): Promise<SecurityEvent[]> {
    try {
      let query = db.select().from(securityEvents);
      
      const conditions = [];
      if (userId) {
        conditions.push(eq(securityEvents.userId, userId));
      }
      if (severity) {
        conditions.push(eq(securityEvents.severity, severity));
      }
      
      if (conditions.length > 0) {
        query = query.where(and(...conditions));
      }
      
      return await query
        .orderBy(desc(securityEvents.timestamp))
        .limit(limit);
    } catch (error) {
      console.error('Error getting security events:', error);
      return [];
    }
  }

  // Security utilities
  async incrementFailedLoginAttempts(userId: string): Promise<void> {
    try {
      await db
        .update(users)
        .set({ 
          failedLoginAttempts: eq(users.failedLoginAttempts, null) ? 1 : users.failedLoginAttempts + 1,
          updatedAt: new Date()
        })
        .where(eq(users.id, userId));
    } catch (error) {
      console.error('Error incrementing failed login attempts:', error);
    }
  }

  async resetFailedLoginAttempts(userId: string): Promise<void> {
    try {
      await db
        .update(users)
        .set({ 
          failedLoginAttempts: 0,
          lockedUntil: null,
          updatedAt: new Date()
        })
        .where(eq(users.id, userId));
    } catch (error) {
      console.error('Error resetting failed login attempts:', error);
    }
  }

  async lockUserAccount(userId: string, lockDurationMinutes: number = 30): Promise<void> {
    try {
      const lockUntil = new Date(Date.now() + lockDurationMinutes * 60 * 1000);
      
      await db
        .update(users)
        .set({ 
          lockedUntil: lockUntil,
          updatedAt: new Date()
        })
        .where(eq(users.id, userId));
    } catch (error) {
      console.error('Error locking user account:', error);
    }
  }

  async isUserAccountLocked(userId: string): Promise<boolean> {
    try {
      const [user] = await db
        .select({ lockedUntil: users.lockedUntil })
        .from(users)
        .where(eq(users.id, userId));
      
      if (!user?.lockedUntil) return false;
      
      return new Date() < user.lockedUntil;
    } catch (error) {
      console.error('Error checking if user account is locked:', error);
      return false;
    }
  }
}

export const storage = new DatabaseStorage();