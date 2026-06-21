/**
 * Unit Tests — Gemini API Service
 * Tests caching, error handling, and API interaction.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  getPersonalizedInsights,
  getWhatIfAnalysis,
  getCategoryAdvice,
  clearCache,
  isGeminiConfigured,
} from '../../services/geminiService';

// Mock the API key
vi.stubEnv('VITE_GEMINI_API_KEY', 'test-key-123');

beforeEach(() => {
  clearCache();
  vi.restoreAllMocks();
});

describe('isGeminiConfigured', () => {
  it('returns true when API key is set', () => {
    expect(isGeminiConfigured()).toBe(true);
  });
});

describe('getPersonalizedInsights', () => {
  it('returns parsed response on success', async () => {
    const mockResponse = {
      insights: [
        { title: 'Test Tip', description: 'Reduce emissions', potentialSavingKg: 10 },
      ],
      overallAssessment: 'Good progress',
    };

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({
        candidates: [{ content: { parts: [{ text: JSON.stringify(mockResponse) }] } }],
      }),
    });

    const result = await getPersonalizedInsights(
      { city: 'Mumbai', dietType: 'vegetarian' },
      { transport: 30, energy: 40, diet: 20, waste: 5 },
      [{ subcategory: 'petrol_car', totalKg: 30 }]
    );

    expect(result).toBeTruthy();
    expect(result.insights || result.overallAssessment).toBeTruthy();
  });

  it('throws on API error', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: false,
      status: 403,
      statusText: 'Forbidden',
    });

    await expect(
      getPersonalizedInsights({}, {}, [])
    ).rejects.toThrow();
  });
});

describe('getWhatIfAnalysis', () => {
  it('returns analysis on success', async () => {
    const mockResponse = {
      narrative: 'Great changes!',
      implementationTips: ['Tip 1', 'Tip 2'],
    };

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({
        candidates: [{ content: { parts: [{ text: JSON.stringify(mockResponse) }] } }],
      }),
    });

    const result = await getWhatIfAnalysis(
      { transport: 30 },
      [{ id: 'test', from: 'car', to: 'metro' }],
      { newMonthlyKg: 50, savingKg: 10, savingPercent: 17, annualSavingKg: 120 }
    );

    expect(result).toBeTruthy();
  });
});

describe('getCategoryAdvice', () => {
  it('returns tips for category', async () => {
    const mockResponse = {
      tips: [{ title: 'Use metro', description: 'Take Delhi Metro', savingEstimate: '5 kg', effort: 'low', costImpact: 'saves money' }],
    };

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({
        candidates: [{ content: { parts: [{ text: JSON.stringify(mockResponse) }] } }],
      }),
    });

    const result = await getCategoryAdvice('transport', 50, 'Delhi');
    expect(result).toBeTruthy();
    expect(result.tips).toBeDefined();
  });
});

describe('Cache management', () => {
  it('clears cache so subsequent identical requests go to network', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({
        candidates: [{ content: { parts: [{ text: JSON.stringify({ narrative: 'Test' }) }] } }],
      }),
    });

    clearCache();

    const changes = [{ id: 'cache-test' }];
    const simResult = { newMonthlyKg: 50, savingKg: 10, savingPercent: 17, annualSavingKg: 120 };

    await getWhatIfAnalysis({ transport: 30 }, changes, simResult);
    expect(fetchSpy).toHaveBeenCalledTimes(1);

    // Clear cache — next call must hit network again, not serve from cache
    clearCache();
    await getWhatIfAnalysis({ transport: 30 }, changes, simResult);
    expect(fetchSpy).toHaveBeenCalledTimes(2);

    fetchSpy.mockRestore();
  });
});

describe('Error handling', () => {
  it('handles network failure gracefully', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new Error('Network error'));

    await expect(
      getPersonalizedInsights({}, {}, [])
    ).rejects.toThrow();
  });
});
