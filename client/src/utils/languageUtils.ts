// Language and RTL utility functions

export function detectTextDirection(text: string): 'rtl' | 'ltr' | 'mixed' {
  const rtlChars = /[\u0590-\u05FF\u0600-\u06FF\u0750-\u077F]/;
  const ltrChars = /[A-Za-z]/;
  
  const hasRTL = rtlChars.test(text);
  const hasLTR = ltrChars.test(text);
  
  if (hasRTL && hasLTR) return 'mixed';
  if (hasRTL) return 'rtl';
  if (hasLTR) return 'ltr';
  return 'ltr'; // default
}

export function isHebrewText(text: string): boolean {
  return /[\u0590-\u05FF]/.test(text);
}

export function isArabicText(text: string): boolean {
  return /[\u0600-\u06FF\u0750-\u077F]/.test(text);
}

export function containsRTLText(text: string): boolean {
  return isHebrewText(text) || isArabicText(text);
}

export function sanitizeTextForDirection(text: string): string {
  // Remove any direction override characters that might cause issues
  return text.replace(/[\u202A-\u202E\u2066-\u2069]/g, '');
}

export function getTextAlignment(text: string, currentLanguage: 'he' | 'en'): 'left' | 'right' | 'start' | 'end' {
  const direction = detectTextDirection(text);
  
  if (direction === 'mixed') {
    // For mixed content, use the current language setting
    return currentLanguage === 'he' ? 'right' : 'left';
  }
  
  if (direction === 'rtl') {
    return 'right';
  }
  
  return 'left';
}

export function formatMixedText(text: string): string {
  // Add proper Unicode direction markers for mixed content
  const rtlPattern = /[\u0590-\u05FF\u0600-\u06FF\u0750-\u077F]/;
  const ltrPattern = /[A-Za-z]/;
  
  if (rtlPattern.test(text) && ltrPattern.test(text)) {
    // For mixed content, wrap RTL segments with direction markers
    return text.replace(/([\u0590-\u05FF\u0600-\u06FF\u0750-\u077F]+)/g, '\u202B$1\u202C');
  }
  
  return text;
}

export function validateHebrewInput(text: string): { isValid: boolean; error?: string } {
  // Check for common Hebrew input issues
  if (text.includes('???')) {
    return {
      isValid: false,
      error: 'Invalid Hebrew characters detected. Please check your keyboard layout.'
    };
  }
  
  // Check for reversed text (common issue with RTL input)
  const words = text.split(' ');
  const hasReversedNumbers = words.some(word => {
    const numbers = word.match(/\d+/g);
    return numbers && numbers.some(num => num.split('').reverse().join('') !== num);
  });
  
  if (hasReversedNumbers) {
    return {
      isValid: false,
      error: 'Numbers appear to be reversed. Please check text direction.'
    };
  }
  
  return { isValid: true };
}

export function normalizeHebrewText(text: string): string {
  // Remove common Hebrew input artifacts
  return text
    .replace(/\u200F/g, '') // Remove right-to-left marks
    .replace(/\u200E/g, '') // Remove left-to-right marks
    .replace(/\u202D/g, '') // Remove left-to-right overrides
    .replace(/\u202E/g, '') // Remove right-to-left overrides
    .trim();
}

export function getLanguageFromContent(text: string): 'he' | 'en' | 'mixed' {
  const hebrewChars = (text.match(/[\u0590-\u05FF]/g) || []).length;
  const englishChars = (text.match(/[A-Za-z]/g) || []).length;
  
  if (hebrewChars === 0 && englishChars === 0) return 'en'; // default
  if (hebrewChars === 0) return 'en';
  if (englishChars === 0) return 'he';
  
  // If both exist, determine majority
  const total = hebrewChars + englishChars;
  const hebrewPercentage = hebrewChars / total;
  
  if (hebrewPercentage > 0.6) return 'he';
  if (hebrewPercentage < 0.4) return 'en';
  return 'mixed';
}

export function formatDateByLanguage(date: Date, language: 'he' | 'en', format: 'short' | 'long' | 'full' = 'short'): string {
  const locale = language === 'he' ? 'he-IL' : 'en-US';
  
  switch (format) {
    case 'short':
      return new Intl.DateTimeFormat(locale, {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      }).format(date);
      
    case 'long':
      return new Intl.DateTimeFormat(locale, {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      }).format(date);
      
    case 'full':
      return new Intl.DateTimeFormat(locale, {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }).format(date);
      
    default:
      return date.toLocaleDateString(locale);
  }
}

export function formatNumberByLanguage(num: number, language: 'he' | 'en'): string {
  const locale = language === 'he' ? 'he-IL' : 'en-US';
  return new Intl.NumberFormat(locale).format(num);
}

export function getSuggestedInputDirection(text: string): 'ltr' | 'rtl' {
  const direction = detectTextDirection(text);
  return direction === 'rtl' ? 'rtl' : 'ltr';
}