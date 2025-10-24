// Core domain types for MealAI HQ

export type MealCategory =
  | 'traditional'
  | 'quick-fix'
  | 'street-food'
  | 'continental'
  | 'healthy'
  | 'regional';

export type Region = 'yoruba' | 'igbo' | 'hausa' | 'general';

export type CookingLevel = 'cant-cook' | 'basic' | 'intermediate' | 'chef';

export type TimeRange = 'under-15' | '15-30' | '30-60' | 'over-60';

export type MoodType = 'light' | 'heavy' | 'spicy' | 'sweet' | 'comfort';

export type LocationContext = 'home' | 'work' | 'outside';

export interface Meal {
  id: string;
  name: string;
  description: string;
  category: MealCategory;
  region?: Region;

  // Cost information (in Naira)
  estimatedCost: {
    min: number;
    max: number;
    currency: 'NGN';
  };

  // Time information (in minutes)
  prepTime: number;
  cookTime: number;
  totalTime: number;

  // Difficulty and requirements
  cookingLevel: CookingLevel;
  servings: number;

  // Nutritional info (optional for MVP)
  nutrition?: {
    calories?: number;
    protein?: number;
    carbs?: number;
    fat?: number;
  };

  // Tags and filters
  tags: string[];
  spicyLevel: 1 | 2 | 3 | 4 | 5; // 1 = mild, 5 = very spicy
  isVegetarian: boolean;
  isVegan: boolean;

  // Recipe details
  ingredients: Ingredient[];
  instructions?: string[];
  tips?: string[];
  alternativeIngredients?: Record<string, string[]>; // substitutions

  // Media
  imageUrl?: string;
  videoUrl?: string;

  // Metadata
  popularity: number; // trending score
  rating?: number;
  reviewCount?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Ingredient {
  name: string;
  quantity: string;
  estimatedCost?: number;
  isOptional?: boolean;
  alternatives?: string[];
}

export interface UserProfile {
  id: string;
  email?: string;
  phoneNumber?: string;

  // Preferences
  preferences: UserPreferences;

  // Budget settings
  budget: {
    daily?: number;
    weekly?: number;
    monthly?: number;
  };

  // History
  mealHistory: MealHistory[];
  favoriteMeals: string[]; // meal IDs

  createdAt: Date;
  updatedAt: Date;
}

export interface UserPreferences {
  // Dietary restrictions
  isVegetarian: boolean;
  isVegan: boolean;
  allergies: string[];
  dislikes: string[];

  // Taste profile
  spiceToleranceLevel: 1 | 2 | 3 | 4 | 5;
  preferredCategories: MealCategory[];
  preferredRegions: Region[];

  // Context
  defaultCookingLevel: CookingLevel;
  typicalMealTime: Record<'breakfast' | 'lunch' | 'dinner', string>; // time strings

  // Location
  location?: {
    city: string;
    state: string;
  };
}

export interface MealHistory {
  mealId: string;
  consumedAt: Date;
  rating?: number;
  feedback?: 'loved' | 'liked' | 'neutral' | 'disliked';
  actualCost?: number;
}

export interface SuggestionRequest {
  userId?: string;

  // Context filters
  budget?: number;
  timeAvailable?: TimeRange;
  cookingLevel?: CookingLevel;
  location?: LocationContext;
  mood?: MoodType[];

  // Constraints
  maxResults?: number;
  excludeMealIds?: string[]; // recently suggested

  // Time context (auto-detected but can override)
  mealType?: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  currentTime?: Date;
}

export interface SuggestionResponse {
  suggestions: MealSuggestion[];
  meta: {
    totalAvailable: number;
    filters: Partial<SuggestionRequest>;
    timestamp: Date;
  };
}

export interface MealSuggestion {
  meal: Meal;
  matchScore: number; // 0-100, how well it matches user preferences
  reasoning?: string[]; // why this was suggested
  whereToGet?: VendorSuggestion[];
}

export interface VendorSuggestion {
  type: 'restaurant' | 'food-delivery' | 'street-vendor' | 'market';
  name: string;
  location?: string;
  estimatedCost?: number;
  deliveryAvailable?: boolean;
  deliveryPlatform?: 'jumia-food' | 'bolt-food' | 'glovo' | 'chowdeck';
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
  };
  timestamp: Date;
}
