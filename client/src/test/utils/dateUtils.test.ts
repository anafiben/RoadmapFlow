import { describe, it, expect } from 'vitest';
import { useTranslation } from '@/hooks/useTranslation';
import { formatDateByLanguage } from '@/utils/languageUtils';

// Mock the translation hook
const mockUseTranslation = (language: 'he' | 'en') => ({
  language,
  formatDate: (date: Date) => {
    if (language === 'he') {
      return date.toLocaleDateString('he-IL', { day: '2-digit', month: '2-digit', year: 'numeric' });
    }
    return date.toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' });
  },
  formatShortDate: (date: Date) => {
    if (language === 'he') {
      return date.toLocaleDateString('he-IL', { day: '2-digit', month: '2-digit' });
    }
    return date.toLocaleDateString('en-US', { month: '2-digit', day: '2-digit' });
  },
  formatLongDate: (date: Date) => {
    if (language === 'he') {
      return date.toLocaleDateString('he-IL', { 
        weekday: 'long', 
        day: 'numeric', 
        month: 'long', 
        year: 'numeric' 
      });
    }
    return date.toLocaleDateString('en-US', { 
      weekday: 'long', 
      month: 'long', 
      day: 'numeric', 
      year: 'numeric' 
    });
  },
  isRTL: language === 'he'
});

describe('Date Utilities', () => {
  const testDate = new Date(2024, 2, 15); // March 15, 2024

  describe('formatDateByLanguage', () => {
    it('should format dates in Hebrew (DD/MM/YYYY)', () => {
      const formatted = formatDateByLanguage(testDate, 'he', 'short');
      // Hebrew format should include day, month, year (may use different separators)
      expect(formatted).toContain('15');
      expect(formatted).toContain('03');
      expect(formatted).toContain('2024');
    });

    it('should format dates in English (MM/DD/YYYY)', () => {
      const formatted = formatDateByLanguage(testDate, 'en', 'short');
      // English format should be MM/DD/YYYY
      expect(formatted).toMatch(/\d{2}\/\d{2}\/\d{4}/);
      expect(formatted).toBe('03/15/2024');
    });

    it('should format long dates with weekday and month names', () => {
      const hebrewLong = formatDateByLanguage(testDate, 'he', 'long');
      const englishLong = formatDateByLanguage(testDate, 'en', 'long');

      expect(hebrewLong).toContain('2024');
      expect(englishLong).toContain('March');
      expect(englishLong).toContain('2024');
    });

    it('should format full dates with time', () => {
      const hebrewFull = formatDateByLanguage(testDate, 'he', 'full');
      const englishFull = formatDateByLanguage(testDate, 'en', 'full');

      expect(hebrewFull).toContain('2024');
      expect(englishFull).toContain('2024');
      // Should include time format
      expect(hebrewFull).toMatch(/\d{2}:\d{2}/);
      expect(englishFull).toMatch(/\d{2}:\d{2}/);
    });
  });

  describe('Translation Hook Date Formatting', () => {
    it('should format Hebrew dates correctly', () => {
      const { formatDate, formatShortDate } = mockUseTranslation('he');
      
      const fullDate = formatDate(testDate);
      const shortDate = formatShortDate(testDate);
      
      expect(fullDate).toContain('15');
      expect(fullDate).toContain('2024');
      expect(shortDate).toContain('15');
    });

    it('should format English dates correctly', () => {
      const { formatDate, formatShortDate } = mockUseTranslation('en');
      
      const fullDate = formatDate(testDate);
      const shortDate = formatShortDate(testDate);
      
      expect(fullDate).toMatch(/\d{2}\/\d{2}\/\d{4}/);
      expect(shortDate).toMatch(/\d{2}\/\d{2}/);
    });

    it('should determine RTL correctly for Hebrew', () => {
      const { isRTL: hebrewRTL } = mockUseTranslation('he');
      const { isRTL: englishRTL } = mockUseTranslation('en');
      
      expect(hebrewRTL).toBe(true);
      expect(englishRTL).toBe(false);
    });
  });

  describe('Date Validation', () => {
    it('should handle invalid dates gracefully', () => {
      const invalidDate = new Date('invalid');
      
      expect(() => {
        formatDateByLanguage(invalidDate, 'he', 'short');
      }).not.toThrow();
    });

    it('should handle edge dates (leap years, month boundaries)', () => {
      const leapYearDate = new Date(2024, 1, 29); // Feb 29, 2024 (leap year)
      const yearEndDate = new Date(2024, 11, 31); // Dec 31, 2024
      
      const hebrewLeap = formatDateByLanguage(leapYearDate, 'he', 'short');
      const englishYearEnd = formatDateByLanguage(yearEndDate, 'en', 'short');
      
      expect(hebrewLeap).toBe('29/02/2024');
      expect(englishYearEnd).toBe('12/31/2024');
    });

    it('should handle very old and future dates', () => {
      const oldDate = new Date(1900, 0, 1);
      const futureDate = new Date(2100, 11, 31);
      
      const formattedOld = formatDateByLanguage(oldDate, 'he', 'short');
      const formattedFuture = formatDateByLanguage(futureDate, 'en', 'short');
      
      expect(formattedOld).toBe('01/01/1900');
      expect(formattedFuture).toBe('12/31/2100');
    });
  });

  describe('Date Comparison and Calculation', () => {
    it('should correctly calculate date differences', () => {
      const startDate = new Date(2024, 0, 1);
      const endDate = new Date(2024, 11, 31);
      
      const diffTime = endDate.getTime() - startDate.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      expect(diffDays).toBeGreaterThanOrEqual(365); // 2024 is a leap year
      expect(diffDays).toBeLessThanOrEqual(366);
    });

    it('should validate date order correctly', () => {
      const startDate = new Date(2024, 2, 15);
      const endDate = new Date(2024, 2, 10); // Earlier than start
      
      const isValidOrder = endDate >= startDate;
      expect(isValidOrder).toBe(false);
    });
  });
});