import type { Request, Response, NextFunction } from 'express';
import { ROLE_PERMISSIONS, type UserRole, type Permission } from '@shared/schema';
import { AuditLogger } from './audit';

export interface AuthenticatedUser {
  id: string;
  email?: string;
  role: UserRole;
  claims: {
    sub: string;
    email?: string;
    first_name?: string;
    last_name?: string;
    profile_image_url?: string;
  };
}

export interface AuthenticatedRequest extends Request {
  user: AuthenticatedUser;
}

/**
 * Permission checking utilities
 */
export class PermissionChecker {
  /**
   * Check if a user has a specific permission
   */
  static hasPermission(userRole: UserRole, permission: Permission): boolean {
    const rolePermissions = ROLE_PERMISSIONS[userRole];
    return rolePermissions.includes(permission);
  }

  /**
   * Check if user can access a resource
   */
  static canAccessResource(userRole: UserRole, action: 'read' | 'write' | 'delete', resourceOwnerId?: string, userId?: string): boolean {
    // Admin can do anything
    if (userRole === 'admin') return true;
    
    // Check basic permission for the action
    if (!this.hasPermission(userRole, action)) return false;
    
    // For write/delete operations, check ownership
    if ((action === 'write' || action === 'delete') && resourceOwnerId && userId) {
      return resourceOwnerId === userId;
    }
    
    return true;
  }

  /**
   * Get user role with fallback
   */
  static getUserRole(user: any): UserRole {
    if (!user || !user.role) return 'viewer';
    
    const validRoles: UserRole[] = ['admin', 'user', 'viewer'];
    return validRoles.includes(user.role) ? user.role : 'viewer';
  }
}

/**
 * Middleware to require authentication
 */
export const requireAuth = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.isAuthenticated() || !req.user) {
      await AuditLogger.logSecurityEvent({
        eventType: 'UNAUTHORIZED_ACCESS_ATTEMPT',
        severity: 'medium',
        details: {
          url: req.originalUrl,
          method: req.method
        },
        req
      });
      
      return res.status(401).json({ 
        error: 'Authentication required',
        code: 'UNAUTHORIZED'
      });
    }

    // Ensure user has the required fields
    req.user.role = PermissionChecker.getUserRole(req.user);
    
    next();
  } catch (error) {
    console.error('Authentication middleware error:', error);
    res.status(500).json({ 
      error: 'Authentication service unavailable',
      code: 'AUTH_SERVICE_ERROR'
    });
  }
};

/**
 * Middleware to require specific permission
 */
export const requirePermission = (permission: Permission) => {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        return res.status(401).json({ 
          error: 'Authentication required',
          code: 'UNAUTHORIZED'
        });
      }

      const userRole = PermissionChecker.getUserRole(req.user);
      
      if (!PermissionChecker.hasPermission(userRole, permission)) {
        await AuditLogger.logSecurityEvent({
          eventType: 'INSUFFICIENT_PERMISSIONS',
          userId: req.user.id,
          severity: 'medium',
          details: {
            requiredPermission: permission,
            userRole,
            url: req.originalUrl,
            method: req.method
          },
          req
        });
        
        return res.status(403).json({ 
          error: 'Insufficient permissions',
          code: 'FORBIDDEN',
          required: permission
        });
      }

      next();
    } catch (error) {
      console.error('Permission middleware error:', error);
      res.status(500).json({ 
        error: 'Permission service unavailable',
        code: 'PERMISSION_SERVICE_ERROR'
      });
    }
  };
};

/**
 * Middleware to require specific role
 */
export const requireRole = (roles: UserRole | UserRole[]) => {
  const requiredRoles = Array.isArray(roles) ? roles : [roles];
  
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        return res.status(401).json({ 
          error: 'Authentication required',
          code: 'UNAUTHORIZED'
        });
      }

      const userRole = PermissionChecker.getUserRole(req.user);
      
      if (!requiredRoles.includes(userRole)) {
        await AuditLogger.logSecurityEvent({
          eventType: 'INSUFFICIENT_ROLE',
          userId: req.user.id,
          severity: 'medium',
          details: {
            requiredRoles,
            userRole,
            url: req.originalUrl,
            method: req.method
          },
          req
        });
        
        return res.status(403).json({ 
          error: 'Insufficient role',
          code: 'FORBIDDEN',
          required: requiredRoles
        });
      }

      next();
    } catch (error) {
      console.error('Role middleware error:', error);
      res.status(500).json({ 
        error: 'Role service unavailable',
        code: 'ROLE_SERVICE_ERROR'
      });
    }
  };
};

/**
 * Middleware to check resource ownership
 */
export const requireOwnership = (getResourceOwnerId: (req: AuthenticatedRequest) => string | Promise<string>) => {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        return res.status(401).json({ 
          error: 'Authentication required',
          code: 'UNAUTHORIZED'
        });
      }

      const userRole = PermissionChecker.getUserRole(req.user);
      
      // Admin can access any resource
      if (userRole === 'admin') {
        return next();
      }

      const resourceOwnerId = await getResourceOwnerId(req);
      
      if (resourceOwnerId !== req.user.id) {
        await AuditLogger.logSecurityEvent({
          eventType: 'UNAUTHORIZED_RESOURCE_ACCESS',
          userId: req.user.id,
          severity: 'high',
          details: {
            resourceOwnerId,
            url: req.originalUrl,
            method: req.method
          },
          req
        });
        
        return res.status(403).json({ 
          error: 'Access denied - not resource owner',
          code: 'FORBIDDEN'
        });
      }

      next();
    } catch (error) {
      console.error('Ownership middleware error:', error);
      res.status(500).json({ 
        error: 'Ownership service unavailable',
        code: 'OWNERSHIP_SERVICE_ERROR'
      });
    }
  };
};

/**
 * Middleware for admin-only routes
 */
export const requireAdmin = requireRole('admin');

/**
 * Middleware for user or admin roles
 */
export const requireUserOrAdmin = requireRole(['user', 'admin']);