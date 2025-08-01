import DOMPurify from 'dompurify';
import { JSDOM } from 'jsdom';
import validator from 'validator';
import crypto from 'crypto';

// Initialize DOMPurify for server-side use
const window = new JSDOM('').window;
const purify = DOMPurify(window as any);

// Input sanitization utilities
export class SecurityUtils {
  /**
   * Sanitize HTML input to prevent XSS attacks
   */
  static sanitizeHtml(input: string): string {
    if (!input || typeof input !== 'string') return '';
    
    return purify.sanitize(input, {
      ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'p', 'br'],
      ALLOWED_ATTR: [],
      FORBID_TAGS: ['script', 'object', 'embed', 'iframe', 'form', 'input'],
      FORBID_ATTR: ['onclick', 'onload', 'onerror', 'onmouseover']
    });
  }

  /**
   * Sanitize text input - removes all HTML and dangerous characters
   */
  static sanitizeText(input: string): string {
    if (!input || typeof input !== 'string') return '';
    
    // Remove all HTML tags and decode entities
    const cleaned = purify.sanitize(input, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] });
    
    // Additional cleaning for text inputs
    return cleaned
      .replace(/[<>\"']/g, '') // Remove remaining dangerous characters
      .trim()
      .substring(0, 1000); // Limit length
  }

  /**
   * Validate and sanitize email
   */
  static sanitizeEmail(email: string): string | null {
    if (!email || typeof email !== 'string') return null;
    
    const cleaned = email.trim().toLowerCase();
    return validator.isEmail(cleaned) ? cleaned : null;
  }

  /**
   * Validate and sanitize URL
   */
  static sanitizeUrl(url: string): string | null {
    if (!url || typeof url !== 'string') return null;
    
    const cleaned = url.trim();
    return validator.isURL(cleaned, { 
      protocols: ['http', 'https'],
      require_protocol: true 
    }) ? cleaned : null;
  }

  /**
   * Generate secure random token
   */
  static generateSecureToken(length: number = 32): string {
    return crypto.randomBytes(length).toString('hex');
  }

  /**
   * Hash sensitive data
   */
  static hashData(data: string): string {
    return crypto.createHash('sha256').update(data).digest('hex');
  }

  /**
   * Validate request origin to prevent CSRF
   */
  static validateOrigin(origin: string, allowedOrigins: string[]): boolean {
    if (!origin) return false;
    return allowedOrigins.includes(origin);
  }

  /**
   * Rate limiting check (simple in-memory implementation)
   */
  private static rateLimitStore = new Map<string, { count: number; resetTime: number }>();

  static checkRateLimit(
    identifier: string, 
    maxRequests: number = 100, 
    windowMs: number = 15 * 60 * 1000 // 15 minutes
  ): { allowed: boolean; remaining: number; resetTime: number } {
    const now = Date.now();
    const key = identifier;
    
    let record = this.rateLimitStore.get(key);
    
    if (!record || now > record.resetTime) {
      record = { count: 0, resetTime: now + windowMs };
      this.rateLimitStore.set(key, record);
    }
    
    record.count++;
    
    const allowed = record.count <= maxRequests;
    const remaining = Math.max(0, maxRequests - record.count);
    
    return { allowed, remaining, resetTime: record.resetTime };
  }

  /**
   * Clean up rate limit store periodically
   */
  static cleanupRateLimit(): void {
    const now = Date.now();
    for (const [key, record] of this.rateLimitStore.entries()) {
      if (now > record.resetTime) {
        this.rateLimitStore.delete(key);
      }
    }
  }

  /**
   * Detect suspicious patterns in user input
   */
  static detectSuspiciousPatterns(input: string): string[] {
    const patterns = [
      { name: 'SQL_INJECTION', regex: /(union|select|insert|update|delete|drop|exec|script)/i },
      { name: 'XSS_ATTEMPT', regex: /<script|javascript:|data:|vbscript:/i },
      { name: 'PATH_TRAVERSAL', regex: /\.\.[\/\\]|\.\.%2f|\.\.%5c/i },
      { name: 'COMMAND_INJECTION', regex: /[;&|`$(){}]/g }
    ];

    const detected: string[] = [];
    
    for (const pattern of patterns) {
      if (pattern.regex.test(input)) {
        detected.push(pattern.name);
      }
    }
    
    return detected;
  }

  /**
   * Generate safe error messages that don't leak information
   */
  static getSafeErrorMessage(error: any, isProduction: boolean = process.env.NODE_ENV === 'production'): string {
    if (!isProduction) {
      return error.message || 'Unknown error occurred';
    }

    // In production, return generic messages to prevent information leakage
    const genericMessages: Record<string, string> = {
      'UNAUTHORIZED': 'Access denied',
      'FORBIDDEN': 'Insufficient permissions',
      'NOT_FOUND': 'Resource not found',
      'VALIDATION_ERROR': 'Invalid input provided',
      'RATE_LIMIT': 'Too many requests',
      'SERVER_ERROR': 'Server error occurred'
    };

    // Try to categorize the error
    const errorMessage = error.message?.toLowerCase() || '';
    
    if (errorMessage.includes('unauthorized') || errorMessage.includes('auth')) {
      return genericMessages.UNAUTHORIZED;
    }
    if (errorMessage.includes('forbidden') || errorMessage.includes('permission')) {
      return genericMessages.FORBIDDEN;
    }
    if (errorMessage.includes('not found') || errorMessage.includes('404')) {
      return genericMessages.NOT_FOUND;
    }
    if (errorMessage.includes('validation') || errorMessage.includes('invalid')) {
      return genericMessages.VALIDATION_ERROR;
    }
    if (errorMessage.includes('rate') || errorMessage.includes('limit')) {
      return genericMessages.RATE_LIMIT;
    }
    
    return genericMessages.SERVER_ERROR;
  }
}

// Middleware for input sanitization
export const sanitizeInput = (req: any, res: any, next: any) => {
  const sanitizeObject = (obj: any): any => {
    if (typeof obj === 'string') {
      return SecurityUtils.sanitizeText(obj);
    }
    if (Array.isArray(obj)) {
      return obj.map(sanitizeObject);
    }
    if (obj && typeof obj === 'object') {
      const sanitized: any = {};
      for (const key in obj) {
        if (obj.hasOwnProperty(key)) {
          sanitized[key] = sanitizeObject(obj[key]);
        }
      }
      return sanitized;
    }
    return obj;
  };

  // Sanitize request body
  if (req.body) {
    req.body = sanitizeObject(req.body);
  }

  // Sanitize query parameters
  if (req.query) {
    req.query = sanitizeObject(req.query);
  }

  next();
};

// Clean up rate limit store every 30 minutes
setInterval(() => {
  SecurityUtils.cleanupRateLimit();
}, 30 * 60 * 1000);