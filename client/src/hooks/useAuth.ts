import { useQuery } from "@tanstack/react-query";
import { User, UserRole } from "@shared/schema";

export interface AuthUser extends User {
  role: UserRole;
}

export function useAuth() {
  const { data: user, isLoading, error } = useQuery({
    queryKey: ["/api/auth/user"],
    retry: false,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });

  return {
    user: user as AuthUser | undefined,
    isLoading,
    isAuthenticated: !!user,
    error,
    // Helper functions
    hasRole: (role: UserRole) => user?.role === role,
    hasAnyRole: (roles: UserRole[]) => roles.includes(user?.role),
    isAdmin: () => user?.role === 'admin',
    canWrite: () => user?.role === 'admin' || user?.role === 'user',
    canRead: () => !!user, // All authenticated users can read
  };
}