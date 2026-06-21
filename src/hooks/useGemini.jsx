/**
 * useGemini Hook
 * Manages Gemini API calls with debouncing, rate limiting, and error handling.
 * Falls back to curated tips when the API is unavailable.
 */

import { useState, useRef, useCallback } from 'react';
import {
  getPersonalizedInsights,
  getWhatIfAnalysis,
  getCategoryAdvice,
  isGeminiConfigured,
} from '../services/geminiService.jsx';
import { getRandomTips } from '../data/tips.jsx';

const ERROR_MESSAGES = {
  RATE_LIMITED: 'Too many requests. Please try again in a few minutes.',
  API_KEY_INVALID: 'API key is invalid. Please check your configuration.',
  EMPTY_RESPONSE: 'No response received. Using fallback tips.',
  GEMINI_API_KEY_MISSING: 'Gemini API key is not configured.',
};

/**
 * Custom hook for Gemini API interaction.
 * @returns {Object} { loading, error, lastResponse, fetchInsights, fetchWhatIfAnalysis, fetchCategoryAdvice }
 */
export function useGemini() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastResponse, setLastResponse] = useState(null);
  const debounceTimer = useRef(null);
  // Track requests per hour: { count: number, timestamp: number }
  const requestCount = useRef({ count: 0, timestamp: 0 });

  const MAX_REQUESTS_PER_HOUR = 10;

  /**
   * Check client-side rate limit.
   * @returns {boolean} true if within limit
   */
  const checkRateLimit = useCallback(() => {
    const now = Date.now();
    const hourAgo = now - 60 * 60 * 1000;

    if (requestCount.current.timestamp < hourAgo) {
      // Reset counter — last request was over an hour ago
      requestCount.current = { count: 0, timestamp: now };
    }

    if (requestCount.current.count >= MAX_REQUESTS_PER_HOUR) {
      return false;
    }

    requestCount.current.count += 1;
    requestCount.current.timestamp = now;
    return true;
  }, []);

  /**
   * Create a fallback response from curated tips.
   * @returns {Object}
   */
  const getFallbackResponse = useCallback(() => {
    const tips = getRandomTips(3);
    return {
      insights: tips.map(tip => ({
        title: tip.title,
        description: tip.description,
        potentialSavingKg: tip.potentialSavingKg,
        category: tip.category,
        difficulty: tip.difficulty,
        indianContext: tip.indianContext,
      })),
      overallAssessment: 'AI analysis unavailable — showing curated sustainability tips for India.',
      isFallback: true,
    };
  }, []);

  /**
   * Fetch personalized insights (debounced, rate-limited).
   */
  const fetchInsights = useCallback(async (profile, categoryBreakdown, topContributors) => {
    if (debounceTimer.current) clearTimeout(debounceTimer.current);

    return new Promise((resolve) => {
      debounceTimer.current = setTimeout(async () => {
        setLoading(true);
        setError(null);

        if (!isGeminiConfigured()) {
          const fallback = getFallbackResponse();
          setLastResponse(fallback);
          setLoading(false);
          resolve(fallback);
          return;
        }

        if (!checkRateLimit()) {
          setError('Rate limit reached. Try again later.');
          const fallback = getFallbackResponse();
          setLastResponse(fallback);
          setLoading(false);
          resolve(fallback);
          return;
        }

        try {
          const result = await getPersonalizedInsights(profile, categoryBreakdown, topContributors);
          setLastResponse(result);
          setLoading(false);
          resolve(result);
        } catch (err) {
          const message = ERROR_MESSAGES[err.message] || 'Failed to fetch insights.';
          setError(message);
          const fallback = getFallbackResponse();
          setLastResponse(fallback);
          setLoading(false);
          resolve(fallback);
        }
      }, 2000); // 2s debounce
    });
  }, [checkRateLimit, getFallbackResponse]);

  /**
   * Fetch what-if analysis.
   */
  const fetchWhatIfAnalysis = useCallback(async (currentFootprint, changes, simulationResult) => {
    setLoading(true);
    setError(null);

    if (!isGeminiConfigured() || !checkRateLimit()) {
      const fallback = {
        narrative: 'AI analysis unavailable. Based on your changes, you could see significant emission reductions.',
        implementationTips: ['Start with the easiest change first', 'Track your progress daily', 'Share your goals with friends'],
        isFallback: true,
      };
      setLastResponse(fallback);
      setLoading(false);
      return fallback;
    }

    try {
      const result = await getWhatIfAnalysis(currentFootprint, changes, simulationResult);
      setLastResponse(result);
      setLoading(false);
      return result;
    } catch (err) {
      const message = ERROR_MESSAGES[err.message] || 'Failed to run analysis.';
      setError(message);
      setLoading(false);
      return { narrative: message, isFallback: true };
    }
  }, [checkRateLimit]);

  /**
   * Fetch category-specific advice.
   */
  const fetchCategoryAdvice = useCallback(async (category, currentKg, city) => {
    setLoading(true);
    setError(null);

    if (!isGeminiConfigured() || !checkRateLimit()) {
      const fallback = getFallbackResponse();
      setLastResponse(fallback);
      setLoading(false);
      return fallback;
    }

    try {
      const result = await getCategoryAdvice(category, currentKg, city);
      setLastResponse(result);
      setLoading(false);
      return result;
    } catch (err) {
      const message = ERROR_MESSAGES[err.message] || 'Failed to get advice.';
      setError(message);
      const fallback = getFallbackResponse();
      setLastResponse(fallback);
      setLoading(false);
      return fallback;
    }
  }, [checkRateLimit, getFallbackResponse]);

  return {
    loading,
    error,
    lastResponse,
    fetchInsights,
    fetchWhatIfAnalysis,
    fetchCategoryAdvice,
  };
}

export default useGemini;
