import { describe, it, expect } from 'vitest';
import {
  detectTextDirection,
  isHebrewText,
  isArabicText,
  containsRTLText,
  sanitizeTextForDirection,
  getTextAlignment,
  formatMixedText,
  validateHebrewInput,
  normalizeHebrewText,
  getLanguageFromContent,
  formatNumberByLanguage
} from '@/utils/languageUtils';

describe('Language Utilities', () => {
  describe('detectTextDirection', () => {
    it('should detect Hebrew text as RTL', () => {
      expect(detectTextDirection('שלום עולם')).toBe('rtl');
      expect(detectTextDirection('פרויקט חדש')).toBe('rtl');
    });

    it('should detect English text as LTR', () => {
      expect(detectTextDirection('Hello World')).toBe('ltr');
      expect(detectTextDirection('New Project')).toBe('ltr');
    });

    it('should detect mixed text', () => {
      expect(detectTextDirection('Hello שלום')).toBe('mixed');
      expect(detectTextDirection('Project פרויקט')).toBe('mixed');
    });

    it('should default to LTR for neutral text', () => {
      expect(detectTextDirection('123456')).toBe('ltr');
      expect(detectTextDirection('!@#$%')).toBe('ltr');
      expect(detectTextDirection('')).toBe('ltr');
    });
  });

  describe('isHebrewText', () => {
    it('should correctly identify Hebrew text', () => {
      expect(isHebrewText('שלום')).toBe(true);
      expect(isHebrewText('אבגדהוזחטיכלמנסעפצקרשת')).toBe(true);
      expect(isHebrewText('Hello שלום')).toBe(true);
    });

    it('should reject non-Hebrew text', () => {
      expect(isHebrewText('Hello')).toBe(false);
      expect(isHebrewText('123')).toBe(false);
      expect(isHebrewText('')).toBe(false);
    });
  });

  describe('isArabicText', () => {
    it('should correctly identify Arabic text', () => {
      expect(isArabicText('السلام')).toBe(true);
      expect(isArabicText('Hello السلام')).toBe(true);
    });

    it('should reject non-Arabic text', () => {
      expect(isArabicText('Hello')).toBe(false);
      expect(isArabicText('שלום')).toBe(false);
      expect(isArabicText('123')).toBe(false);
    });
  });

  describe('containsRTLText', () => {
    it('should detect RTL languages', () => {
      expect(containsRTLText('שלום')).toBe(true);
      expect(containsRTLText('السلام')).toBe(true);
      expect(containsRTLText('Hello שלום')).toBe(true);
    });

    it('should reject LTR-only text', () => {
      expect(containsRTLText('Hello World')).toBe(false);
      expect(containsRTLText('123')).toBe(false);
    });
  });

  describe('sanitizeTextForDirection', () => {
    it('should remove direction override characters', () => {
      const textWithOverrides = 'Hello\u202Aשלום\u202C';
      const sanitized = sanitizeTextForDirection(textWithOverrides);
      
      expect(sanitized).toBe('Helloשלום');
      expect(sanitized).not.toContain('\u202A');
      expect(sanitized).not.toContain('\u202C');
    });

    it('should preserve normal text', () => {
      const normalText = 'Hello שלום World';
      const sanitized = sanitizeTextForDirection(normalText);
      
      expect(sanitized).toBe(normalText);
    });
  });

  describe('getTextAlignment', () => {
    it('should return right alignment for Hebrew text', () => {
      expect(getTextAlignment('שלום עולם', 'he')).toBe('right');
    });

    it('should return left alignment for English text', () => {
      expect(getTextAlignment('Hello World', 'en')).toBe('left');
    });

    it('should use language preference for mixed text', () => {
      const mixedText = 'Hello שלום';
      expect(getTextAlignment(mixedText, 'he')).toBe('right');
      expect(getTextAlignment(mixedText, 'en')).toBe('left');
    });
  });

  describe('formatMixedText', () => {
    it('should add direction markers to mixed content', () => {
      const mixedText = 'Hello שלום World';
      const formatted = formatMixedText(mixedText);
      
      expect(formatted).toContain('\u202B');
      expect(formatted).toContain('\u202C');
    });

    it('should preserve single-direction text', () => {
      expect(formatMixedText('Hello World')).toBe('Hello World');
      expect(formatMixedText('שלום עולם')).toBe('שלום עולם');
    });
  });

  describe('validateHebrewInput', () => {
    it('should validate correct Hebrew input', () => {
      const result = validateHebrewInput('שלום עולם');
      expect(result.isValid).toBe(true);
      expect(result.error).toBeUndefined();
    });

    it('should detect invalid Hebrew characters', () => {
      const result = validateHebrewInput('Hello ???');
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('Invalid Hebrew characters');
    });

    it('should handle empty input', () => {
      const result = validateHebrewInput('');
      expect(result.isValid).toBe(true);
    });
  });

  describe('normalizeHebrewText', () => {
    it('should remove Hebrew input artifacts', () => {
      const textWithArtifacts = '\u200Fשלום\u200E עולם\u202D';
      const normalized = normalizeHebrewText(textWithArtifacts);
      
      expect(normalized).toBe('שלום עולם');
      expect(normalized).not.toContain('\u200F');
      expect(normalized).not.toContain('\u200E');
      expect(normalized).not.toContain('\u202D');
    });

    it('should trim whitespace', () => {
      const textWithWhitespace = '  שלום עולם  ';
      const normalized = normalizeHebrewText(textWithWhitespace);
      
      expect(normalized).toBe('שלום עולם');
    });
  });

  describe('getLanguageFromContent', () => {
    it('should detect Hebrew majority', () => {
      expect(getLanguageFromContent('שלום עולם A')).toBe('he');
    });

    it('should detect English majority', () => {
      expect(getLanguageFromContent('Hello World ש')).toBe('en');
    });

    it('should detect mixed content', () => {
      expect(getLanguageFromContent('Hello שלום World עולם')).toBe('mixed');
    });

    it('should default to English for neutral content', () => {
      expect(getLanguageFromContent('123 !@#')).toBe('en');
      expect(getLanguageFromContent('')).toBe('en');
    });

    it('should handle pure Hebrew content', () => {
      expect(getLanguageFromContent('שלום עולם חדש')).toBe('he');
    });

    it('should handle pure English content', () => {
      expect(getLanguageFromContent('Hello New World')).toBe('en');
    });
  });

  describe('formatNumberByLanguage', () => {
    it('should format numbers in Hebrew locale', () => {
      const formatted = formatNumberByLanguage(1234.56, 'he');
      // Hebrew locale might use different separators
      expect(formatted).toContain('1');
      expect(formatted).toContain('2');
      expect(formatted).toContain('3');
      expect(formatted).toContain('4');
    });

    it('should format numbers in English locale', () => {
      const formatted = formatNumberByLanguage(1234.56, 'en');
      expect(formatted).toContain('1,234');
    });

    it('should handle zero and negative numbers', () => {
      expect(formatNumberByLanguage(0, 'he')).toBe('0');
      expect(formatNumberByLanguage(0, 'en')).toBe('0');
      
      const negativeHe = formatNumberByLanguage(-123, 'he');
      const negativeEn = formatNumberByLanguage(-123, 'en');
      
      expect(negativeHe).toContain('-');
      expect(negativeEn).toContain('-');
    });

    it('should handle large numbers', () => {
      const largeNumber = 1000000;
      const hebrewFormatted = formatNumberByLanguage(largeNumber, 'he');
      const englishFormatted = formatNumberByLanguage(largeNumber, 'en');
      
      expect(englishFormatted).toContain('1,000,000');
      expect(hebrewFormatted).toContain('1');
    });
  });

  describe('Edge Cases', () => {
    it('should handle emoji and special Unicode characters', () => {
      expect(detectTextDirection('Hello 🚀 שלום')).toBe('mixed');
      expect(containsRTLText('🚀 Test')).toBe(false);
      expect(isHebrewText('🚀 שלום')).toBe(true);
    });

    it('should handle very long texts', () => {
      const longHebrew = 'שלום '.repeat(1000);
      expect(detectTextDirection(longHebrew)).toBe('rtl');
      expect(getLanguageFromContent(longHebrew)).toBe('he');
    });

    it('should handle mixed scripts with numbers', () => {
      expect(detectTextDirection('שלום 123 Hello')).toBe('mixed');
      expect(getLanguageFromContent('Project 2024 פרויקט')).toBe('mixed');
    });

    it('should handle empty and whitespace-only strings', () => {
      expect(detectTextDirection('')).toBe('ltr');
      expect(detectTextDirection('   ')).toBe('ltr');
      expect(getLanguageFromContent('')).toBe('en');
      expect(containsRTLText('')).toBe(false);
    });
  });
});