/**
 * Gemini API Service
 * Handles communication with Google Gemini API for personalized carbon insights.
 * Includes prompt engineering, response parsing, caching, and error handling.
 */

const GEMINI_MODEL = 'gemini-2.5-flash';
const CACHE_DURATION_MS = 60 * 60 * 1000; // 1 hour cache

/** In-memory response cache */
const responseCache = new Map();

/**
 * Get cached response if available and not expired
 * @param {string} cacheKey 
 * @returns {Object|null}
 */
function getCachedResponse(cacheKey) {
  const cached = responseCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION_MS) {
    return cached.data;
  }
  responseCache.delete(cacheKey);
  return null;
}

/**
 * Store response in cache
 * @param {string} cacheKey 
 * @param {Object} data 
 */
function setCachedResponse(cacheKey, data) {
  responseCache.set(cacheKey, { data, timestamp: Date.now() });
  // Limit cache size
  if (responseCache.size > 50) {
    const oldest = responseCache.keys().next().value;
    responseCache.delete(oldest);
  }
}

/**
 * Make a request to Gemini API
 * @param {string} prompt - The full prompt text
 * @param {string} cacheKey - Key for caching
 * @returns {Promise<Object>} Parsed JSON response
 */
async function callGemini(prompt, cacheKey = null) {
  // Check cache first
  if (cacheKey) {
    const cached = getCachedResponse(cacheKey);
    if (cached) return cached;
  }

  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY_MISSING');
  }

  // Key is passed as a header instead of a URL query param to avoid leaking
  // it in browser DevTools network tab URLs, server access logs, and browser history.
  // Note: for production, proxy calls through a backend to keep the key fully server-side.
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
    },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.7,
        topP: 0.9,
        maxOutputTokens: 2048,
        responseMimeType: 'application/json',
      },
    }),
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    if (response.status === 429) throw new Error('RATE_LIMITED');
    if (response.status === 403) throw new Error('API_KEY_INVALID');
    throw new Error(errData.error?.message || `API Error: ${response.status}`);
  }

  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!text) {
    throw new Error('EMPTY_RESPONSE');
  }

  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    // Try to extract JSON from markdown code block
    const jsonMatch = text.match(/```json\s*([\s\S]*?)\s*```/);
    if (jsonMatch) {
      parsed = JSON.parse(jsonMatch[1]);
    } else {
      parsed = { rawText: text };
    }
  }

  // Cache the result
  if (cacheKey) {
    setCachedResponse(cacheKey, parsed);
  }

  return parsed;
}

/**
 * Strip any PII from emission data before sending to API
 * @param {Object} data 
 * @returns {Object} Sanitized data
 */
function sanitizeDataForAPI(data) {
  const sanitized = { ...data };
  delete sanitized.name;
  delete sanitized.email;
  delete sanitized.phone;
  delete sanitized.address;
  // Keep only category-level aggregation, not individual entries
  return sanitized;
}

// ===============================
// PUBLIC API METHODS
// ===============================

/**
 * Get personalized emission reduction insights
 * @param {Object} profile - User profile (diet type, city, transport)
 * @param {Object} categoryBreakdown - { transport, energy, diet, waste } in kg
 * @param {Array} topContributors - Top emission sources
 * @returns {Promise<Object>} { insights: Array }
 */
export async function getPersonalizedInsights(profile, categoryBreakdown, topContributors) {
  const sanitizedProfile = sanitizeDataForAPI(profile);
  const cacheKey = `insights_${JSON.stringify(categoryBreakdown)}`;

  const prompt = `You are an expert sustainability advisor for India.

Analyze this user's carbon footprint data and provide 3-5 personalized, actionable tips to reduce emissions. Consider Indian context (monsoon seasons, festivals, local alternatives, Indian markets, and Indian lifestyle).

User Profile:
- City: ${sanitizedProfile.city || 'Indian city'}
- Household Size: ${sanitizedProfile.householdSize || 1}
- Primary Diet: ${sanitizedProfile.dietType || 'mixed'}
- Primary Transport: ${sanitizedProfile.primaryTransport || 'mixed'}

Monthly Carbon Footprint Breakdown (kg CO₂e):
- Transport: ${categoryBreakdown.transport || 0}
- Energy: ${categoryBreakdown.energy || 0}
- Diet: ${categoryBreakdown.diet || 0}
- Waste: ${categoryBreakdown.waste || 0}
- Total: ${Object.values(categoryBreakdown).reduce((a, b) => a + b, 0)}

Top Emission Sources: ${JSON.stringify(topContributors || [])}

Respond in this JSON format:
{
  "insights": [
    {
      "title": "Short actionable title",
      "description": "Detailed explanation with India-specific advice (2-3 sentences)",
      "potentialSavingKg": <number - estimated monthly kg CO2e saving>,
      "category": "transport|energy|diet|waste",
      "difficulty": "easy|medium|hard",
      "indianContext": "Why this is relevant in India"
    }
  ],
  "overallAssessment": "A brief 2-sentence overall assessment of the user's carbon footprint compared to India average (~177 kg/month per capita)"
}`;

  return callGemini(prompt, cacheKey);
}

/**
 * Run a what-if simulation with AI narrative
 * @param {Object} currentFootprint - Current breakdown by category
 * @param {Array} changes - Proposed lifestyle changes
 * @param {Object} simulationResult - Pre-calculated simulation numbers
 * @returns {Promise<Object>} AI-enhanced narrative and context
 */
export async function getWhatIfAnalysis(currentFootprint, changes, simulationResult) {
  const cacheKey = `whatif_${JSON.stringify(changes)}_${JSON.stringify(simulationResult)}`;

  const prompt = `You are a carbon footprint analyst for India.
The user wants to simulate lifestyle changes. Provide encouraging context and practical implementation advice.

Current Monthly Footprint (kg CO₂e):
${JSON.stringify(currentFootprint)}

Proposed Changes:
${JSON.stringify(changes)}

Pre-calculated Results:
- New Monthly Footprint: ${simulationResult.newMonthlyKg} kg CO₂e
- Reduction: ${simulationResult.savingKg} kg CO₂e (${simulationResult.savingPercent}%)
- Annual Saving: ${simulationResult.annualSavingKg} kg CO₂e

Respond in this JSON format:
{
  "narrative": "An encouraging 2-3 sentence narrative about the impact of these changes in Indian context",
  "equivalentTrees": <number of trees equivalent to annual CO2 saving>,
  "implementationTips": ["Practical tip 1 for Indian lifestyle", "Tip 2", "Tip 3"],
  "difficultyScore": <1-5 how difficult this change is>,
  "indianBenchmark": "How this compares to India average",
  "motivationalFact": "An interesting fact about this level of carbon reduction"
}`;

  return callGemini(prompt, cacheKey);
}

/**
 * Generate a weekly sustainability report
 * @param {Object} weeklyData - This week's emission data
 * @param {Array} newBadges - Badges earned this week
 * @param {number} streak - Current streak
 * @returns {Promise<Object>} Weekly report
 */
export async function getWeeklyReport(weeklyData, newBadges, streak) {
  const cacheKey = `weekly_${JSON.stringify(weeklyData)}`;

  const prompt = `Generate a brief, encouraging weekly sustainability report for an Indian user.
Highlight wins, identify improvement areas, and suggest one specific action for next week.

This week's data (kg CO₂e by category):
${JSON.stringify(weeklyData)}

Badges earned this week: ${JSON.stringify(newBadges.map(b => b.name))}
Current logging streak: ${streak} days

Respond in this JSON format:
{
  "summary": "A warm, encouraging 2-sentence summary of the week",
  "wins": ["Specific positive achievement 1", "Achievement 2"],
  "improvementAreas": ["Area with specific, gentle suggestion"],
  "weeklyChallenge": {
    "title": "Catchy challenge title",
    "description": "Specific, achievable challenge for next week relevant to Indian lifestyle",
    "targetReductionKg": <number>
  },
  "funFact": "An interesting sustainability fact about India"
}`;

  return callGemini(prompt, cacheKey);
}

/**
 * Get category-specific reduction advice
 * @param {string} category - transport | energy | diet | waste
 * @param {number} currentKg - Current monthly emissions for this category
 * @param {string} city - User's city
 * @returns {Promise<Object>} Category-specific tips
 */
export async function getCategoryAdvice(category, currentKg, city) {
  const cacheKey = `category_${category}_${Math.round(currentKg)}`;

  const prompt = `You are an Indian sustainability expert. Give 3 specific, actionable tips to reduce ${category} emissions for someone in ${city || 'India'} who currently emits ${currentKg} kg CO₂e per month in this category.

Focus on practical, affordable Indian alternatives. Reference local brands, services, or programs where helpful.

Respond in this JSON format:
{
  "tips": [
    {
      "title": "Actionable tip title",
      "description": "2-3 sentences with specific Indian context",
      "savingEstimate": "Estimated saving in kg CO₂e per month",
      "effort": "low|medium|high",
      "costImpact": "saves money|neutral|small investment"
    }
  ]
}`;

  return callGemini(prompt, cacheKey);
}

/**
 * Clear the response cache
 */
export function clearCache() {
  responseCache.clear();
}

/**
 * Check if Gemini API key is configured
 * @returns {boolean}
 */
export function isGeminiConfigured() {
  return !!import.meta.env.VITE_GEMINI_API_KEY;
}
