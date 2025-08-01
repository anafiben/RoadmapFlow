import { db } from '../db';
import { auditLogs, securityEvents, type InsertAuditLog, type InsertSecurityEvent } from '@shared/schema';
import type { Request } from 'express';

export class AuditLogger {
  /**
   * Log user actions for audit trail
   */
  static async logAction(params: {
    userId?: string;
    action: string;
    resource: string;
    resourceId?: string;
    details?: Record<string, any>;
    req?: Request;
  }): Promise<void> {
    try {
      const { userId, action, resource, resourceId, details, req } = params;
      
      await db.insert(auditLogs).values({
        userId,
        action: action.toUpperCase(),
        resource: resource.toLowerCase(),
        resourceId,
        details: details || {},
        ipAddress: req ? this.getClientIp(req) : undefined,
        userAgent: req?.get('User-Agent'),
      });
    } catch (error) {
      console.error('Failed to log audit action:', error);
      // Don't throw - audit logging failures shouldn't break the main functionality
    }
  }

  /**
   * Log security events for monitoring
   */
  static async logSecurityEvent(params: {
    eventType: string;
    userId?: string;
    severity?: 'low' | 'medium' | 'high' | 'critical';
    details?: Record<string, any>;
    req?: Request;
  }): Promise<void> {
    try {
      const { eventType, userId, severity = 'medium', details, req } = params;
      
      await db.insert(securityEvents).values({
        eventType: eventType.toUpperCase(),
        userId,
        severity,
        details: details || {},
        ipAddress: req ? this.getClientIp(req) : undefined,
        userAgent: req?.get('User-Agent'),
      });

      // Log to console for immediate attention if high severity
      if (severity === 'high' || severity === 'critical') {
        console.warn(`[SECURITY] ${severity.toUpperCase()}: ${eventType}`, {
          userId,
          ip: req ? this.getClientIp(req) : 'unknown',
          details
        });
      }
    } catch (error) {
      console.error('Failed to log security event:', error);
    }
  }

  /**
   * Get client IP address from request
   */
  private static getClientIp(req: Request): string {
    return (
      req.ip ||
      req.connection.remoteAddress ||
      req.socket.remoteAddress ||
      (req.connection as any)?.socket?.remoteAddress ||
      'unknown'
    );
  }

  /**
   * Middleware to automatically log certain actions
   */
  static middleware(action: string, resource: string) {
    return async (req: any, res: any, next: any) => {
      // Store the original json method
      const originalJson = res.json;
      
      // Override res.json to capture the response
      res.json = function(body: any) {
        // Log the action if it was successful (2xx status)
        if (res.statusCode >= 200 && res.statusCode < 300) {
          const userId = req.user?.claims?.sub || req.user?.id;
          const resourceId = body?.id || req.params?.id;
          
          AuditLogger.logAction({
            userId,
            action,
            resource,
            resourceId,
            details: {
              method: req.method,
              url: req.originalUrl,
              statusCode: res.statusCode
            },
            req
          });
        }
        
        // Call the original json method
        return originalJson.call(this, body);
      };
      
      next();
    };
  }

  /**
   * Log authentication events
   */
  static async logAuthEvent(params: {
    eventType: 'LOGIN_SUCCESS' | 'LOGIN_FAILED' | 'LOGOUT' | 'SESSION_EXPIRED' | 'ACCOUNT_LOCKED';
    userId?: string;
    email?: string;
    reason?: string;
    req?: Request;
  }): Promise<void> {
    const { eventType, userId, email, reason, req } = params;
    
    const severity = eventType === 'LOGIN_FAILED' || eventType === 'ACCOUNT_LOCKED' ? 'medium' : 'low';
    
    await this.logSecurityEvent({
      eventType,
      userId,
      severity,
      details: {
        email,
        reason,
        timestamp: new Date().toISOString()
      },
      req
    });

    // Also log to audit log for successful authentications
    if (eventType === 'LOGIN_SUCCESS' || eventType === 'LOGOUT') {
      await this.logAction({
        userId,
        action: eventType,
        resource: 'authentication',
        details: { email },
        req
      });
    }
  }

  /**
   * Log suspicious activity
   */
  static async logSuspiciousActivity(params: {
    activityType: string;
    userId?: string;
    details: Record<string, any>;
    req?: Request;
  }): Promise<void> {
    const { activityType, userId, details, req } = params;
    
    await this.logSecurityEvent({
      eventType: 'SUSPICIOUS_ACTIVITY',
      userId,
      severity: 'high',
      details: {
        activityType,
        ...details,
        timestamp: new Date().toISOString()
      },
      req
    });
  }
}

// Export middleware functions
export const auditMiddleware = {
  createProject: AuditLogger.middleware('CREATE', 'project'),
  updateProject: AuditLogger.middleware('UPDATE', 'project'),
  deleteProject: AuditLogger.middleware('DELETE', 'project'),
  createTask: AuditLogger.middleware('CREATE', 'task'),
  updateTask: AuditLogger.middleware('UPDATE', 'task'),
  deleteTask: AuditLogger.middleware('DELETE', 'task'),
  updateUser: AuditLogger.middleware('UPDATE', 'user'),
  deleteUser: AuditLogger.middleware('DELETE', 'user'),
};