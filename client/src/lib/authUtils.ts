export function isUnauthorizedError(error: Error): boolean {
  return /^401: .*Unauthorized/.test(error.message) || 
         error.message.includes('Authentication required') ||
         error.message.includes('Session expired');
}

export function isForbiddenError(error: Error): boolean {
  return /^403: .*Forbidden/.test(error.message) || 
         error.message.includes('Insufficient permissions') ||
         error.message.includes('Access denied');
}

export function isSessionExpired(error: Error): boolean {
  return error.message.includes('Session expired') ||
         error.message.includes('Token expired');
}

export function handleAuthError(error: Error, onRedirect?: () => void): string {
  if (isUnauthorizedError(error) || isSessionExpired(error)) {
    // Redirect to login after a short delay
    if (onRedirect) {
      setTimeout(onRedirect, 1000);
    } else {
      setTimeout(() => {
        window.location.href = '/api/login';
      }, 1000);
    }
    
    return 'Authentication required. Redirecting to login...';
  }
  
  if (isForbiddenError(error)) {
    return 'You do not have permission to perform this action.';
  }
  
  // Return a safe, generic message for other errors
  return 'An error occurred. Please try again.';
}