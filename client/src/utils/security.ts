import DOMPurify from 'dompurify';

/**
 * Client-side security utilities
 */
export class ClientSecurityUtils {
  /**
   * Sanitize HTML content to prevent XSS
   */
  static sanitizeHtml(input: string): string {
    if (!input || typeof input !== 'string') return '';
    
    return DOMPurify.sanitize(input, {
      ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'p', 'br', 'ul', 'ol', 'li'],
      ALLOWED_ATTR: [],
      FORBID_TAGS: ['script', 'object', 'embed', 'iframe', 'form', 'input'],
      FORBID_ATTR: ['onclick', 'onload', 'onerror', 'onmouseover', 'style']
    });
  }

  /**
   * Sanitize text input - removes all HTML
   */
  static sanitizeText(input: string): string {
    if (!input || typeof input !== 'string') return '';
    
    // Remove all HTML tags and decode entities
    const cleaned = DOMPurify.sanitize(input, { 
      ALLOWED_TAGS: [], 
      ALLOWED_ATTR: [] 
    });
    
    return cleaned.trim().substring(0, 1000); // Limit length
  }

  /**
   * Validate email format
   */
  static isValidEmail(email: string): boolean {
    if (!email || typeof email !== 'string') return false;
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email.trim());
  }

  /**
   * Validate URL format
   */
  static isValidUrl(url: string): boolean {
    if (!url || typeof url !== 'string') return false;
    
    try {
      const urlObj = new URL(url);
      return ['http:', 'https:'].includes(urlObj.protocol);
    } catch {
      return false;
    }
  }

  /**
   * Escape HTML characters
   */
  static escapeHtml(text: string): string {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  /**
   * Sanitize form data before submission
   */
  static sanitizeFormData(data: Record<string, any>): Record<string, any> {
    const sanitized: Record<string, any> = {};
    
    for (const [key, value] of Object.entries(data)) {
      if (typeof value === 'string') {
        // Determine if this field should allow HTML or be text-only
        const htmlFields = ['description', 'content', 'notes'];
        const isHtmlField = htmlFields.includes(key.toLowerCase());
        
        sanitized[key] = isHtmlField 
          ? this.sanitizeHtml(value)
          : this.sanitizeText(value);
      } else if (Array.isArray(value)) {
        sanitized[key] = value.map(item => 
          typeof item === 'string' ? this.sanitizeText(item) : item
        );
      } else {
        sanitized[key] = value;
      }
    }
    
    return sanitized;
  }

  /**
   * Check for suspicious patterns in input
   */
  static detectSuspiciousInput(input: string): boolean {
    if (!input || typeof input !== 'string') return false;
    
    const suspiciousPatterns = [
      /<script/i,
      /javascript:/i,
      /data:/i,
      /vbscript:/i,
      /on\w+\s*=/i, // event handlers
      /expression\s*\(/i, // CSS expressions
      /\.\.\/|\.\.\\/, // path traversal
      /union\s+select/i, // SQL injection
      /;\s*(drop|delete|insert|update)/i // SQL injection
    ];
    
    return suspiciousPatterns.some(pattern => pattern.test(input));
  }

  /**
   * Generate Content Security Policy nonce
   */
  static generateNonce(): string {
    const array = new Uint8Array(16);
    crypto.getRandomValues(array);
    return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
  }

  /**
   * Safely parse JSON with error handling
   */
  static safeJsonParse(json: string, fallback: any = null): any {
    try {
      return JSON.parse(json);
    } catch {
      console.warn('Failed to parse JSON, returning fallback value');
      return fallback;
    }
  }

  /**
   * Sanitize localStorage/sessionStorage data
   */
  static sanitizeStorageData(data: any): any {
    if (typeof data === 'string') {
      return this.sanitizeText(data);
    }
    if (typeof data === 'object' && data !== null) {
      if (Array.isArray(data)) {
        return data.map(item => this.sanitizeStorageData(item));
      }
      const sanitized: any = {};
      for (const [key, value] of Object.entries(data)) {
        sanitized[key] = this.sanitizeStorageData(value);
      }
      return sanitized;
    }
    return data;
  }

  /**
   * Session timeout warning
   */
  static startSessionTimeoutWarning(
    warningTimeMs: number,
    onWarning: () => void,
    onTimeout: () => void
  ): () => void {
    const warningTimer = setTimeout(onWarning, warningTimeMs);
    const timeoutTimer = setTimeout(onTimeout, warningTimeMs + 5 * 60 * 1000); // 5 min after warning
    
    return () => {
      clearTimeout(warningTimer);
      clearTimeout(timeoutTimer);
    };
  }
}

/**
 * Hook for handling session timeout
 */
export function useSessionTimeout(
  timeoutMinutes: number = 30,
  warningMinutes: number = 5
) {
  const warningTime = (timeoutMinutes - warningMinutes) * 60 * 1000;
  
  const startTimeout = (onWarning: () => void, onTimeout: () => void) => {
    return ClientSecurityUtils.startSessionTimeoutWarning(
      warningTime,
      onWarning,
      onTimeout
    );
  };
  
  return { startTimeout };
}

/**
 * Rate limiting utility for client-side
 */
export class ClientRateLimit {
  private static limits = new Map<string, { count: number; resetTime: number }>();
  
  static checkLimit(
    key: string, 
    maxRequests: number = 10, 
    windowMs: number = 60000
  ): boolean {
    const now = Date.now();
    let record = this.limits.get(key);
    
    if (!record || now > record.resetTime) {
      record = { count: 0, resetTime: now + windowMs };
      this.limits.set(key, record);
    }
    
    record.count++;
    return record.count <= maxRequests;
  }
  
  static cleanup(): void {
    const now = Date.now();
    for (const [key, record] of this.limits.entries()) {
      if (now > record.resetTime) {
        this.limits.delete(key);
      }
    }
  }
}

// Cleanup rate limits every minute
setInterval(() => {
  ClientRateLimit.cleanup();
}, 60000);