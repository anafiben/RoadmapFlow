import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { 
  requireAuth, 
  requirePermission, 
  requireRole, 
  requireAdmin,
  type AuthenticatedRequest 
} from "./utils/permissions";
import { SecurityUtils, sanitizeInput } from "./utils/security";
import { AuditLogger, auditMiddleware } from "./utils/audit";
import { insertProjectSchema, insertTaskSchema } from "@shared/schema";

// Rate limiting configurations
const createAccountLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // limit each IP to 5 requests per windowMs
  message: {
    error: "Too many account creation attempts, please try again later.",
    code: "RATE_LIMIT_EXCEEDED"
  }
});

const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: {
    error: "Too many requests, please try again later.",
    code: "RATE_LIMIT_EXCEEDED"
  },
  skip: (req) => req.ip === '::1' || req.ip === '127.0.0.1', // Skip for localhost
  standardHeaders: true,
  legacyHeaders: false
});

const strictLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // limit each IP to 20 requests per windowMs
  message: {
    error: "Too many requests for this endpoint, please try again later.",
    code: "RATE_LIMIT_EXCEEDED"
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Security middleware
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'", "https://cdn.jsdelivr.net"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        fontSrc: ["'self'", "https://fonts.gstatic.com"],
        imgSrc: ["'self'", "data:", "https:"],
        connectSrc: ["'self'", "wss:", "ws:"],
      },
    },
    crossOriginEmbedderPolicy: false,
  }));

  // Apply rate limiting
  app.use(generalLimiter);
  
  // Input sanitization middleware
  app.use(sanitizeInput);

  // Auth middleware - temporarily disabled for testing
  // await setupAuth(app);

  // Error handling wrapper
  const asyncHandler = (fn: Function) => (req: Request, res: Response, next: Function) => {
    Promise.resolve(fn(req, res, next)).catch((error: any) => {
      console.error('Route error:', error);
      const safeMessage = SecurityUtils.getSafeErrorMessage(error);
      res.status(500).json({ 
        error: safeMessage,
        code: 'INTERNAL_SERVER_ERROR'
      });
    });
  };

  // Helper function to get user safely
  const getUserSafely = (req: AuthenticatedRequest) => {
    const user = req.user;
    if (!user || !user.claims) {
      throw new Error('User not properly authenticated');
    }
    return {
      id: user.claims.sub,
      email: user.claims.email,
      firstName: user.claims.first_name,
      lastName: user.claims.last_name,
      role: user.role || 'user'
    };
  };

  // Auth routes - temporarily return mock user
  app.get('/api/auth/user', asyncHandler(async (req: Request, res: Response) => {
    // Mock user for testing without authentication
    const mockUser = {
      id: 'test-user-1',
      email: 'test@example.com',
      firstName: 'Test',
      lastName: 'User',
      profileImageUrl: null,
      role: 'admin',
      lastLoginAt: new Date(),
      createdAt: new Date()
    };

    res.json(mockUser);
  }));

  // Projects routes
  app.get('/api/projects', asyncHandler(async (req: Request, res: Response) => {
    // Mock projects for testing
    const mockProjects = [
      {
        id: 'proj-1',
        title: 'Test Project 1',
        description: 'A test project for development',
        status: 'active',
        progress: 50,
        ownerId: 'test-user-1',
        startDate: new Date(),
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];
    res.json(mockProjects);
  }));

  app.get('/api/projects/:id', requireAuth, asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;
    const user = getUserSafely(req);
    
    const project = await storage.getProject(id);
    if (!project) {
      return res.status(404).json({ 
        error: 'Project not found',
        code: 'PROJECT_NOT_FOUND'
      });
    }

    // Check if user can access this project
    if (user.role !== 'admin' && project.ownerId !== user.id) {
      await AuditLogger.logSecurityEvent({
        eventType: 'UNAUTHORIZED_PROJECT_ACCESS',
        userId: user.id,
        severity: 'medium',
        details: { projectId: id, projectOwnerId: project.ownerId },
        req
      });
      
      return res.status(403).json({ 
        error: 'Access denied',
        code: 'ACCESS_DENIED'
      });
    }

    res.json(project);
  }));

  app.post('/api/projects', 
    requireAuth, 
    requirePermission('write'),
    auditMiddleware.createProject,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const user = getUserSafely(req);
      
      // Validate input
      const result = insertProjectSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ 
          error: 'Invalid project data',
          code: 'VALIDATION_ERROR',
          details: result.error.issues
        });
      }

      const project = await storage.createProject({
        ...result.data,
        ownerId: user.id,
      });

      res.status(201).json(project);
    })
  );

  app.put('/api/projects/:id', 
    requireAuth, 
    requirePermission('write'),
    auditMiddleware.updateProject,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const { id } = req.params;
      const user = getUserSafely(req);
      
      const existingProject = await storage.getProject(id);
      if (!existingProject) {
        return res.status(404).json({ 
          error: 'Project not found',
          code: 'PROJECT_NOT_FOUND'
        });
      }

      // Check ownership (admin can update any project)
      if (user.role !== 'admin' && existingProject.ownerId !== user.id) {
        return res.status(403).json({ 
          error: 'Access denied - not project owner',
          code: 'ACCESS_DENIED'
        });
      }

      // Validate input
      const result = insertProjectSchema.partial().safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ 
          error: 'Invalid project data',
          code: 'VALIDATION_ERROR',
          details: result.error.issues
        });
      }

      const project = await storage.updateProject(id, result.data);
      res.json(project);
    })
  );

  app.delete('/api/projects/:id', 
    requireAuth, 
    requirePermission('delete'),
    auditMiddleware.deleteProject,
    strictLimiter,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const { id } = req.params;
      const user = getUserSafely(req);
      
      const existingProject = await storage.getProject(id);
      if (!existingProject) {
        return res.status(404).json({ 
          error: 'Project not found',
          code: 'PROJECT_NOT_FOUND'
        });
      }

      // Check ownership (admin can delete any project)
      if (user.role !== 'admin' && existingProject.ownerId !== user.id) {
        return res.status(403).json({ 
          error: 'Access denied - not project owner',
          code: 'ACCESS_DENIED'
        });
      }

      const success = await storage.deleteProject(id);
      if (success) {
        res.json({ message: 'Project deleted successfully' });
      } else {
        res.status(500).json({ 
          error: 'Failed to delete project',
          code: 'DELETE_FAILED'
        });
      }
    })
  );

  // Tasks routes
  app.get('/api/tasks', requireAuth, asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const { projectId } = req.query;
    const user = getUserSafely(req);
    
    // If projectId is specified, check access to that project
    if (projectId && typeof projectId === 'string') {
      const project = await storage.getProject(projectId);
      if (!project) {
        return res.status(404).json({ 
          error: 'Project not found',
          code: 'PROJECT_NOT_FOUND'
        });
      }
      
      if (user.role !== 'admin' && project.ownerId !== user.id) {
        return res.status(403).json({ 
          error: 'Access denied',
          code: 'ACCESS_DENIED'
        });
      }
    }

    const tasks = await storage.getTasks(typeof projectId === 'string' ? projectId : undefined);
    
    // Filter tasks by user access if not admin
    if (user.role !== 'admin') {
      const userProjects = await storage.getProjects(user.id);
      const userProjectIds = userProjects.map(p => p.id);
      const filteredTasks = tasks.filter(task => 
        task.projectId && userProjectIds.includes(task.projectId)
      );
      return res.json(filteredTasks);
    }
    
    res.json(tasks);
  }));

  // Admin routes
  app.get('/api/admin/users', 
    requireAuth,
    requireAdmin,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      // This would need to be implemented in storage
      res.json({ message: 'Admin users endpoint - not implemented yet' });
    })
  );

  app.get('/api/admin/audit-logs', 
    requireAuth,
    requirePermission('view_audit_logs'),
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const { userId, limit = 100 } = req.query;
      const auditLogs = await storage.getAuditLogs(
        typeof userId === 'string' ? userId : undefined,
        parseInt(limit as string) || 100
      );
      res.json(auditLogs);
    })
  );

  app.get('/api/admin/security-events', 
    requireAuth,
    requireAdmin,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const { userId, severity, limit = 100 } = req.query;
      const events = await storage.getSecurityEvents(
        typeof userId === 'string' ? userId : undefined,
        typeof severity === 'string' ? severity : undefined,
        parseInt(limit as string) || 100
      );
      res.json(events);
    })
  );

  // Security monitoring endpoint
  app.get('/api/security/status', 
    requireAuth,
    requireAdmin,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const recentEvents = await storage.getSecurityEvents(undefined, undefined, 10);
      const criticalEvents = await storage.getSecurityEvents(undefined, 'critical', 5);
      
      res.json({
        status: 'operational',
        recentEvents: recentEvents.length,
        criticalEvents: criticalEvents.length,
        lastCheck: new Date().toISOString()
      });
    })
  );

  // Health check endpoint (public)
  app.get('/api/health', (req: Request, res: Response) => {
    res.json({ 
      status: 'healthy', 
      timestamp: new Date().toISOString(),
      version: process.env.npm_package_version || '1.0.0'
    });
  });

  const httpServer = createServer(app);
  return httpServer;
}