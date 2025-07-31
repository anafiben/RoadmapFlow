export interface SearchPattern {
  pattern: string;
  type: 'status' | 'priority' | 'date' | 'combined';
  value: any;
  description: string;
}

export interface SearchSuggestion {
  type: 'pattern' | 'project' | 'history' | 'saved';
  text: string;
  description: string;
  icon: string;
  pattern?: SearchPattern;
  project?: any;
}

export interface ParsedQuery {
  textQuery: string;
  patterns: { pattern: SearchPattern; match: string }[];
}

/**
 * Parse a search query to extract patterns and text
 */
export function parseSearchQuery(query: string, patterns: SearchPattern[]): ParsedQuery {
  let remainingQuery = query.toLowerCase();
  const foundPatterns: { pattern: SearchPattern; match: string }[] = [];

  // Find all matching patterns
  patterns.forEach(pattern => {
    const patternLower = pattern.pattern.toLowerCase();
    if (remainingQuery.includes(patternLower)) {
      foundPatterns.push({ pattern, match: pattern.pattern });
      // Remove the pattern from the remaining query
      remainingQuery = remainingQuery.replace(patternLower, '').trim();
    }
  });

  return {
    textQuery: remainingQuery.trim(),
    patterns: foundPatterns
  };
}

/**
 * Highlight search terms in text
 */
export function highlightSearchTerms(text: string, terms: string[]): string {
  if (!terms.length) return text;
  
  let highlightedText = text;
  
  terms.forEach(term => {
    const regex = new RegExp(`(${escapeRegExp(term)})`, 'gi');
    highlightedText = highlightedText.replace(regex, '<mark class="bg-yellow-400/30 text-yellow-200 px-1 rounded">$1</mark>');
  });
  
  return highlightedText;
}

/**
 * Escape special regex characters
 */
function escapeRegExp(string: string): string {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Get search suggestions based on user input and context
 */
export function getSearchSuggestions(
  input: string,
  projects: any[],
  searchHistory: string[],
  savedSearches: { name: string; query: string }[],
  patterns: SearchPattern[],
  isRTL: boolean
): SearchSuggestion[] {
  const suggestions: SearchSuggestion[] = [];
  const inputLower = input.toLowerCase();

  if (!input.trim()) return suggestions;

  // Pattern suggestions
  patterns.forEach(pattern => {
    if (pattern.pattern.toLowerCase().includes(inputLower) || 
        pattern.description.toLowerCase().includes(inputLower)) {
      suggestions.push({
        type: 'pattern',
        text: pattern.pattern,
        description: pattern.description,
        icon: '🔍',
        pattern
      });
    }
  });

  // Project suggestions
  projects.forEach(project => {
    const titleHe = project.title.hebrew.toLowerCase();
    const titleEn = project.title.english.toLowerCase();
    const reqNumber = project.reqNumber.toLowerCase();
    
    if (titleHe.includes(inputLower) || titleEn.includes(inputLower) || reqNumber.includes(inputLower)) {
      suggestions.push({
        type: 'project',
        text: isRTL ? project.title.hebrew : project.title.english,
        description: `${project.reqNumber} • ${project.status}`,
        icon: '📋',
        project
      });
    }
  });

  // History suggestions
  searchHistory.forEach(historyItem => {
    if (historyItem.toLowerCase().includes(inputLower) && historyItem !== input) {
      suggestions.push({
        type: 'history',
        text: historyItem,
        description: isRTL ? 'חיפוש קודם' : 'Previous search',
        icon: '🕒'
      });
    }
  });

  // Saved search suggestions
  savedSearches.forEach(saved => {
    if (saved.query.toLowerCase().includes(inputLower) || saved.name.toLowerCase().includes(inputLower)) {
      suggestions.push({
        type: 'saved',
        text: saved.name,
        description: saved.query,
        icon: '⭐'
      });
    }
  });

  return suggestions.slice(0, 8);
}

/**
 * Build regex pattern from search terms
 */
export function buildSearchRegex(terms: string[], options: { caseSensitive?: boolean; wholeWord?: boolean } = {}): RegExp {
  const { caseSensitive = false, wholeWord = false } = options;
  
  const escapedTerms = terms.map(term => escapeRegExp(term));
  const pattern = wholeWord 
    ? `\\b(${escapedTerms.join('|')})\\b`
    : `(${escapedTerms.join('|')})`;
  
  const flags = caseSensitive ? 'g' : 'gi';
  
  return new RegExp(pattern, flags);
}

/**
 * Extract search context from project data
 */
export function extractSearchableText(project: any): string[] {
  return [
    project.title.hebrew,
    project.title.english,
    project.description.hebrew,
    project.description.english,
    project.reqNumber,
    project.status,
    project.priority,
    ...(project.teamMembers || []),
    ...(project.tags || [])
  ].filter(Boolean);
}

/**
 * Score search relevance
 */
export function calculateRelevanceScore(project: any, searchTerms: string[], fieldWeights: Record<string, number> = {}): number {
  const defaultWeights = {
    'title.hebrew': 3,
    'title.english': 3,
    'reqNumber': 2.5,
    'description.hebrew': 1,
    'description.english': 1,
    'status': 1.5,
    'priority': 1.5,
    ...fieldWeights
  };

  let score = 0;
  const searchTermsLower = searchTerms.map(term => term.toLowerCase());

  Object.entries(defaultWeights).forEach(([field, weight]) => {
    const fieldValue = getNestedValue(project, field);
    if (fieldValue && typeof fieldValue === 'string') {
      const fieldLower = fieldValue.toLowerCase();
      searchTermsLower.forEach(term => {
        if (fieldLower.includes(term)) {
          // Exact match gets higher score
          if (fieldLower === term) {
            score += weight * 2;
          } else if (fieldLower.startsWith(term)) {
            score += weight * 1.5;
          } else {
            score += weight;
          }
        }
      });
    }
  });

  return score;
}

/**
 * Get nested object value by string path
 */
function getNestedValue(obj: any, path: string): any {
  return path.split('.').reduce((current, key) => current?.[key], obj);
}