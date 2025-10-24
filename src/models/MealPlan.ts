import mongoose, { Schema, Model } from 'mongoose';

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

const MealPlanEntrySchema = new Schema({
  id: { type: String, required: true },
  mealId: { type: String, required: true },
  userId: String,
  date: { type: Date, required: true },
  mealTime: {
    type: String,
    required: true,
    enum: ['breakfast', 'lunch', 'dinner', 'snack'],
  },
  servings: Number,
  notes: String,
  isPrepared: { type: Boolean, default: false },
  actualCost: Number,
});

const WeeklyMealPlanSchema = new Schema<WeeklyMealPlan>(
  {
    id: { type: String, required: true, unique: true },
    userId: String,
    weekStartDate: { type: Date, required: true },
    weekEndDate: { type: Date, required: true },
    entries: [MealPlanEntrySchema],
    totalBudget: Number,
  },
  {
    timestamps: true,
  }
);

// Indexes
WeeklyMealPlanSchema.index({ userId: 1, weekStartDate: 1 });
WeeklyMealPlanSchema.index({ weekStartDate: 1 });

const MealPlanModel: Model<WeeklyMealPlan> =
  mongoose.models.MealPlan || mongoose.model<WeeklyMealPlan>('MealPlan', WeeklyMealPlanSchema);

export default MealPlanModel;
