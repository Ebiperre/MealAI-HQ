import type {
  SuggestionRequest,
  SuggestionResponse,
  Meal,
  MealSuggestion,
} from '@/types';
import { getMeals } from './meals-db';

/**
 * Core suggestion engine - returns personalized meal suggestions
 * based on user context and preferences
 */
export async function getSuggestions(
  request: SuggestionRequest
): Promise<SuggestionResponse> {
  const {
    budget,
    timeAvailable,
    cookingLevel,
    mood,
    maxResults = 3,
    excludeMealIds = [],
    mealType,
    currentTime = new Date(),
  } = request;

  // Get all available meals
  let meals = await getMeals();

  // Filter by budget
  if (budget) {
    meals = meals.filter((meal) => meal.estimatedCost.min <= budget);
  }

  // Filter by time available
  if (timeAvailable) {
    const maxMinutes = getMaxMinutes(timeAvailable);
    meals = meals.filter((meal) => meal.totalTime <= maxMinutes);
  }

  // Filter by cooking level
  if (cookingLevel) {
    meals = meals.filter((meal) => {
      const levelRank = {
        'cant-cook': 1,
        basic: 2,
        intermediate: 3,
        chef: 4,
      };
      return levelRank[meal.cookingLevel] <= levelRank[cookingLevel];
    });
  }

  // Filter by meal type (auto-detect from time if not provided)
  const detectedMealType = mealType || detectMealType(currentTime);
  meals = filterByMealType(meals, detectedMealType);

  // Exclude recently suggested meals
  meals = meals.filter((meal) => !excludeMealIds.includes(meal.id));

  // Score and rank meals
  const scoredMeals = meals.map((meal) => ({
    meal,
    matchScore: calculateMatchScore(meal, request),
    reasoning: generateReasoning(meal, request),
  }));

  // Sort by match score and popularity
  scoredMeals.sort((a, b) => {
    const scoreA = a.matchScore + a.meal.popularity * 0.1;
    const scoreB = b.matchScore + b.meal.popularity * 0.1;
    return scoreB - scoreA;
  });

  // Take top results
  const suggestions: MealSuggestion[] = scoredMeals
    .slice(0, maxResults)
    .map((scored) => ({
      ...scored,
      whereToGet: generateVendorSuggestions(scored.meal),
    }));

  return {
    suggestions,
    meta: {
      totalAvailable: meals.length,
      filters: request,
      timestamp: new Date(),
    },
  };
}

function getMaxMinutes(timeRange: string): number {
  const ranges: Record<string, number> = {
    'under-15': 15,
    '15-30': 30,
    '30-60': 60,
    'over-60': 999,
  };
  return ranges[timeRange] || 999;
}

function detectMealType(time: Date): 'breakfast' | 'lunch' | 'dinner' | 'snack' {
  const hour = time.getHours();

  if (hour >= 6 && hour < 11) return 'breakfast';
  if (hour >= 11 && hour < 16) return 'lunch';
  if (hour >= 16 && hour < 22) return 'dinner';
  return 'snack';
}

function filterByMealType(
  meals: Meal[],
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack'
): Meal[] {
  const mealTypeTags: Record<string, string[]> = {
    breakfast: ['breakfast', 'morning'],
    lunch: ['lunch', 'afternoon', 'main-meal'],
    dinner: ['dinner', 'evening', 'main-meal'],
    snack: ['snack', 'quick-fix', 'light'],
  };

  return meals.filter((meal) =>
    meal.tags.some((tag) => mealTypeTags[mealType]?.includes(tag))
  );
}

function calculateMatchScore(meal: Meal, request: SuggestionRequest): number {
  let score = 50; // base score

  // Budget match (higher score for better budget fit)
  if (request.budget) {
    const budgetFit = 1 - (meal.estimatedCost.min / request.budget);
    score += budgetFit * 20;
  }

  // Mood match
  if (request.mood) {
    const moodTags = request.mood.map((m) => m.toLowerCase());
    const hasMatchingMood = meal.tags.some((tag) => moodTags.includes(tag));
    if (hasMatchingMood) score += 15;
  }

  // Popularity bonus
  score += Math.min(meal.popularity / 10, 15);

  return Math.min(Math.round(score), 100);
}

function generateReasoning(meal: Meal, request: SuggestionRequest): string[] {
  const reasons: string[] = [];

  if (request.budget && meal.estimatedCost.max <= request.budget) {
    reasons.push(`Fits your ₦${request.budget.toLocaleString()} budget`);
  }

  if (request.timeAvailable) {
    reasons.push(`Quick to prepare (${meal.totalTime} mins)`);
  }

  if (meal.popularity > 70) {
    reasons.push('Very popular right now');
  }

  if (meal.rating && meal.rating >= 4.0) {
    reasons.push(`Highly rated (${meal.rating}/5)`);
  }

  return reasons;
}

function generateVendorSuggestions(meal: Meal) {
  // This will be expanded with real vendor data
  // For now, return generic suggestions
  return [
    {
      type: 'market' as const,
      name: 'Local Market',
      location: 'Nearby',
      estimatedCost: meal.estimatedCost.min,
    },
  ];
}
