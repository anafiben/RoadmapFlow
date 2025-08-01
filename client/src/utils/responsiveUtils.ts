import { useEffect, useState } from 'react';

export interface Breakpoint {
  name: string;
  minWidth: number;
  maxWidth?: number;
}

export const BREAKPOINTS: Breakpoint[] = [
  { name: 'xs', minWidth: 0, maxWidth: 639 },
  { name: 'sm', minWidth: 640, maxWidth: 767 },
  { name: 'md', minWidth: 768, maxWidth: 1023 },
  { name: 'lg', minWidth: 1024, maxWidth: 1279 },
  { name: 'xl', minWidth: 1280, maxWidth: 1535 },
  { name: '2xl', minWidth: 1536 }
];

// Hook for responsive design detection
export function useResponsive() {
  const [windowSize, setWindowSize] = useState({
    width: typeof window !== 'undefined' ? window.innerWidth : 1024,
    height: typeof window !== 'undefined' ? window.innerHeight : 768
  });

  const [currentBreakpoint, setCurrentBreakpoint] = useState<Breakpoint>(
    BREAKPOINTS.find(bp => 
      windowSize.width >= bp.minWidth && 
      (!bp.maxWidth || windowSize.width <= bp.maxWidth)
    ) || BREAKPOINTS[2]
  );

  useEffect(() => {
    function handleResize() {
      const newSize = {
        width: window.innerWidth,
        height: window.innerHeight
      };
      setWindowSize(newSize);

      const newBreakpoint = BREAKPOINTS.find(bp => 
        newSize.width >= bp.minWidth && 
        (!bp.maxWidth || newSize.width <= bp.maxWidth)
      );
      
      if (newBreakpoint) {
        setCurrentBreakpoint(newBreakpoint);
      }
    }

    window.addEventListener('resize', handleResize);
    handleResize(); // Initial call

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return {
    windowSize,
    currentBreakpoint,
    isMobile: currentBreakpoint.name === 'xs' || currentBreakpoint.name === 'sm',
    isTablet: currentBreakpoint.name === 'md',
    isDesktop: currentBreakpoint.name === 'lg' || currentBreakpoint.name === 'xl' || currentBreakpoint.name === '2xl'
  };
}

// Hook for touch device detection
export function useIsTouchDevice() {
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  useEffect(() => {
    const hasTouchSupport = () => {
      return (
        'ontouchstart' in window ||
        navigator.maxTouchPoints > 0 ||
        // @ts-ignore
        navigator.msMaxTouchPoints > 0
      );
    };

    setIsTouchDevice(hasTouchSupport());
  }, []);

  return isTouchDevice;
}

// Utility for calculating touch-friendly sizes
export function getTouchFriendlySize(baseSize: number, isTouchDevice: boolean): number {
  return isTouchDevice ? Math.max(baseSize, 44) : baseSize; // 44px minimum for touch
}

// Responsive text utilities
export function getResponsiveTextSize(baseSize: string, breakpoint: string): string {
  const sizeMap: Record<string, Record<string, string>> = {
    'text-sm': {
      'xs': 'text-xs',
      'sm': 'text-sm',
      'md': 'text-sm',
      'lg': 'text-base',
      'xl': 'text-base'
    },
    'text-base': {
      'xs': 'text-sm',
      'sm': 'text-base',
      'md': 'text-base',
      'lg': 'text-lg',
      'xl': 'text-lg'
    },
    'text-lg': {
      'xs': 'text-base',
      'sm': 'text-lg',
      'md': 'text-lg',
      'lg': 'text-xl',
      'xl': 'text-xl'
    },
    'text-xl': {
      'xs': 'text-lg',
      'sm': 'text-xl',
      'md': 'text-xl',
      'lg': 'text-2xl',
      'xl': 'text-2xl'
    }
  };

  return sizeMap[baseSize]?.[breakpoint] || baseSize;
}

// Responsive spacing utilities
export function getResponsiveSpacing(baseSpacing: string, breakpoint: string): string {
  const spacingMap: Record<string, Record<string, string>> = {
    'p-4': {
      'xs': 'p-2',
      'sm': 'p-3',
      'md': 'p-4',
      'lg': 'p-6',
      'xl': 'p-6'
    },
    'p-6': {
      'xs': 'p-3',
      'sm': 'p-4',
      'md': 'p-6',
      'lg': 'p-8',
      'xl': 'p-8'
    },
    'gap-4': {
      'xs': 'gap-2',
      'sm': 'gap-3',
      'md': 'gap-4',
      'lg': 'gap-6',
      'xl': 'gap-6'
    }
  };

  return spacingMap[baseSpacing]?.[breakpoint] || baseSpacing;
}

// Calculate optimal column count for responsive grids
export function getResponsiveColumns(breakpoint: string, maxColumns: number = 4): number {
  const columnMap: Record<string, number> = {
    'xs': 1,
    'sm': Math.min(2, maxColumns),
    'md': Math.min(3, maxColumns),
    'lg': Math.min(4, maxColumns),
    'xl': maxColumns,
    '2xl': maxColumns
  };

  return columnMap[breakpoint] || 1;
}

// Accessibility helpers
export function getAccessibleColorContrast(foreground: string, background: string): number {
  // Simplified contrast calculation
  // In production, use a proper contrast calculation library
  const getLuminance = (color: string): number => {
    // This is a simplified version - use a proper color library in production
    const hex = color.replace('#', '');
    const r = parseInt(hex.substr(0, 2), 16);
    const g = parseInt(hex.substr(2, 2), 16);
    const b = parseInt(hex.substr(4, 2), 16);
    
    const [rs, gs, bs] = [r, g, b].map(c => {
      c = c / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    
    return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
  };

  const l1 = getLuminance(foreground);
  const l2 = getLuminance(background);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  
  return (lighter + 0.05) / (darker + 0.05);
}

// Check if contrast meets WCAG standards
export function meetsWCAGContrast(contrast: number, level: 'AA' | 'AAA' = 'AA'): boolean {
  const minimumContrast = level === 'AAA' ? 7 : 4.5;
  return contrast >= minimumContrast;
}

// Generate responsive class names
export function generateResponsiveClasses(
  baseClasses: string,
  responsiveOverrides: Partial<Record<string, string>> = {}
): string {
  let classes = baseClasses;
  
  Object.entries(responsiveOverrides).forEach(([breakpoint, override]) => {
    if (breakpoint === 'xs') {
      classes += ` ${override}`;
    } else {
      classes += ` ${breakpoint}:${override}`;
    }
  });
  
  return classes;
}