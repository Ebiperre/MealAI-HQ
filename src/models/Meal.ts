import mongoose, { Schema, Model } from 'mongoose';
import type { Meal as MealType } from '@/types';

const IngredientSchema = new Schema({
  name: { type: String, required: true },
  quantity: { type: String, required: true },
  estimatedCost: { type: Number },
  isOptional: { type: Boolean, default: false },
  alternatives: [String],
});

const MealSchema = new Schema<MealType>(
  {
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    description: { type: String, required: true },
    category: {
      type: String,
      required: true,
      enum: ['traditional', 'quick-fix', 'street-food', 'continental', 'healthy', 'regional'],
    },
    region: {
      type: String,
      enum: ['yoruba', 'igbo', 'hausa', 'general'],
    },
    estimatedCost: {
      min: { type: Number, required: true },
      max: { type: Number, required: true },
      currency: { type: String, default: 'NGN' },
    },
    prepTime: { type: Number, required: true },
    cookTime: { type: Number, required: true },
    totalTime: { type: Number, required: true },
    cookingLevel: {
      type: String,
      required: true,
      enum: ['cant-cook', 'basic', 'intermediate', 'chef'],
    },
    servings: { type: Number, required: true },
    nutrition: {
      calories: Number,
      protein: Number,
      carbs: Number,
      fat: Number,
    },
    tags: [{ type: String }],
    spicyLevel: { type: Number, min: 1, max: 5, required: true },
    isVegetarian: { type: Boolean, default: false },
    isVegan: { type: Boolean, default: false },
    ingredients: [IngredientSchema],
    instructions: [String],
    tips: [String],
    alternativeIngredients: { type: Map, of: [String] },
    imageUrl: String,
    videoUrl: String,
    popularity: { type: Number, default: 0 },
    rating: Number,
    reviewCount: Number,
  },
  {
    timestamps: true,
  }
);

// Create indexes
MealSchema.index({ name: 'text', description: 'text', tags: 'text' });
MealSchema.index({ category: 1 });
MealSchema.index({ 'estimatedCost.min': 1 });
MealSchema.index({ popularity: -1 });

const MealModel: Model<MealType> =
  mongoose.models.Meal || mongoose.model<MealType>('Meal', MealSchema);

export default MealModel;
