// Meal Planning Types

export interface MealPlanEntry {
  id: string;
  mealId: string;
  userId?: string;
  date: Date;
  mealTime: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  servings?: number;
  notes?: string;
  isPrepared?: boolean;
  actualCost?: number;
}

export interface WeeklyMealPlan {
  id: string;
  userId?: string;
  weekStartDate: Date;
  weekEndDate: Date;
  entries: MealPlanEntry[];
  totalBudget?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface MealPlanTemplate {
  id: string;
  name: string;
  description?: string;
  entries: Omit<MealPlanEntry, 'id' | 'userId' | 'date'>[];
  isPublic: boolean;
  createdBy?: string;
  tags?: string[];
}
