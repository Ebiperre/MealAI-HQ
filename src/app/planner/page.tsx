'use client';

import { useState, useEffect } from 'react';
import type { Meal } from '@/types';
import Link from 'next/link';

interface DayPlan {
  date: string;
  dayName: string;
  breakfast?: Meal;
  lunch?: Meal;
  dinner?: Meal;
}

export default function MealPlannerPage() {
  const [meals, setMeals] = useState<Meal[]>([]);
  const [weekPlan, setWeekPlan] = useState<DayPlan[]>([]);
  const [totalCost, setTotalCost] = useState(0);
  const [showMealSelector, setShowMealSelector] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<{ dayIndex: number; mealTime: 'breakfast' | 'lunch' | 'dinner' } | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [quickMealName, setQuickMealName] = useState('');
  const [quickMealCost, setQuickMealCost] = useState('');

  useEffect(() => {
    // Initialize week
    const today = new Date();
    const weekDays: DayPlan[] = [];

    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);

      weekDays.push({
        date: date.toISOString().split('T')[0],
        dayName: date.toLocaleDateString('en-US', { weekday: 'long' }),
      });
    }

    setWeekPlan(weekDays);

    // Fetch meals
    fetchMeals();
  }, []);

  const fetchMeals = async () => {
    try {
      const response = await fetch('/api/meals');
      const data = await response.json();
      if (data.success) {
        setMeals(data.data);
      }
    } catch (error) {
      console.error('Error fetching meals:', error);
    }
  };

  const openMealSelector = (dayIndex: number, mealTime: 'breakfast' | 'lunch' | 'dinner') => {
    setSelectedSlot({ dayIndex, mealTime });
    setShowMealSelector(true);
  };

  const selectMeal = (meal: Meal) => {
    if (!selectedSlot) return;

    const newWeekPlan = [...weekPlan];
    newWeekPlan[selectedSlot.dayIndex] = {
      ...newWeekPlan[selectedSlot.dayIndex],
      [selectedSlot.mealTime]: meal,
    };

    setWeekPlan(newWeekPlan);
    setShowMealSelector(false);
    setSearchQuery('');
    calculateTotalCost(newWeekPlan);
  };

  const quickAddMeal = () => {
    if (!quickMealName || !quickMealCost || !selectedSlot) return;

    // Create a quick meal object
    const quickMeal: Meal = {
      id: `quick-${Date.now()}`,
      name: quickMealName,
      description: 'Custom meal',
      category: 'quick-fix',
      estimatedCost: { min: parseInt(quickMealCost), max: parseInt(quickMealCost), currency: 'NGN' },
      prepTime: 0,
      cookTime: 0,
      totalTime: 0,
      cookingLevel: 'basic',
      servings: 1,
      tags: ['custom'],
      spicyLevel: 1,
      isVegetarian: false,
      isVegan: false,
      ingredients: [],
      popularity: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    selectMeal(quickMeal);
    setShowQuickAdd(false);
    setQuickMealName('');
    setQuickMealCost('');
  };

  const filteredMeals = meals.filter(meal =>
    meal.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    meal.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    meal.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const removeMeal = (dayIndex: number, mealTime: 'breakfast' | 'lunch' | 'dinner') => {
    const newWeekPlan = [...weekPlan];
    newWeekPlan[dayIndex] = {
      ...newWeekPlan[dayIndex],
      [mealTime]: undefined,
    };

    setWeekPlan(newWeekPlan);
    calculateTotalCost(newWeekPlan);
  };

  const calculateTotalCost = (plan: DayPlan[]) => {
    let total = 0;
    plan.forEach(day => {
      if (day.breakfast) total += day.breakfast.estimatedCost.min;
      if (day.lunch) total += day.lunch.estimatedCost.min;
      if (day.dinner) total += day.dinner.estimatedCost.min;
    });
    setTotalCost(total);
  };

  const generateShoppingList = () => {
    const ingredients: Record<string, { quantity: string; cost: number }> = {};

    weekPlan.forEach(day => {
      [day.breakfast, day.lunch, day.dinner].forEach(meal => {
        if (meal) {
          meal.ingredients.forEach(ing => {
            if (ingredients[ing.name]) {
              ingredients[ing.name].cost += ing.estimatedCost || 0;
            } else {
              ingredients[ing.name] = {
                quantity: ing.quantity,
                cost: ing.estimatedCost || 0,
              };
            }
          });
        }
      });
    });

    return Object.entries(ingredients);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50 p-4 sm:p-8">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">Weekly Meal Planner</h1>
            <p className="mt-2 text-gray-600">Plan your meals for the week and save time & money</p>
          </div>
          <div className="flex gap-3">
            <Link
              href="/"
              className="rounded bg-gray-600 px-4 py-2 text-white hover:bg-gray-700"
            >
              ← Back Home
            </Link>
            <Link
              href="/admin"
              className="rounded bg-gray-800 px-4 py-2 text-sm text-white hover:bg-gray-900"
            >
              Admin
            </Link>
          </div>
        </div>

        {/* Budget Summary */}
        <div className="mb-6 rounded-2xl bg-white p-6 shadow-lg">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <p className="text-sm text-gray-600">Total Meals Planned</p>
              <p className="text-3xl font-bold text-orange-600">
                {weekPlan.reduce((acc, day) =>
                  acc + (day.breakfast ? 1 : 0) + (day.lunch ? 1 : 0) + (day.dinner ? 1 : 0), 0
                )}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Estimated Weekly Cost</p>
              <p className="text-3xl font-bold text-green-600">₦{totalCost.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Average Per Day</p>
              <p className="text-3xl font-bold text-blue-600">
                ₦{Math.round(totalCost / 7).toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        {/* Weekly Calendar */}
        <div className="mb-6 space-y-4">
          {weekPlan.map((day, dayIndex) => (
            <div key={day.date} className="rounded-2xl bg-white p-6 shadow-lg">
              <h3 className="mb-4 text-xl font-bold text-gray-900">
                {day.dayName}
                <span className="ml-2 text-sm font-normal text-gray-500">{day.date}</span>
              </h3>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {/* Breakfast */}
                <div className="rounded-lg border-2 border-dashed border-gray-200 p-4 hover:border-orange-300">
                  <p className="mb-2 text-sm font-semibold text-gray-700">🌅 Breakfast</p>
                  {day.breakfast ? (
                    <div className="rounded bg-orange-50 p-3">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <p className="font-semibold text-gray-900">{day.breakfast.name}</p>
                          <p className="text-xs text-gray-600">₦{day.breakfast.estimatedCost.min.toLocaleString()}</p>
                        </div>
                        <button
                          onClick={() => removeMeal(dayIndex, 'breakfast')}
                          className="ml-2 text-red-500 hover:text-red-700"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={() => openMealSelector(dayIndex, 'breakfast')}
                      className="w-full rounded bg-gray-100 px-4 py-2 text-sm text-gray-600 hover:bg-orange-100 hover:text-orange-700"
                    >
                      + Add Meal
                    </button>
                  )}
                </div>

                {/* Lunch */}
                <div className="rounded-lg border-2 border-dashed border-gray-200 p-4 hover:border-orange-300">
                  <p className="mb-2 text-sm font-semibold text-gray-700">☀️ Lunch</p>
                  {day.lunch ? (
                    <div className="rounded bg-orange-50 p-3">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <p className="font-semibold text-gray-900">{day.lunch.name}</p>
                          <p className="text-xs text-gray-600">₦{day.lunch.estimatedCost.min.toLocaleString()}</p>
                        </div>
                        <button
                          onClick={() => removeMeal(dayIndex, 'lunch')}
                          className="ml-2 text-red-500 hover:text-red-700"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={() => openMealSelector(dayIndex, 'lunch')}
                      className="w-full rounded bg-gray-100 px-4 py-2 text-sm text-gray-600 hover:bg-orange-100 hover:text-orange-700"
                    >
                      + Add Meal
                    </button>
                  )}
                </div>

                {/* Dinner */}
                <div className="rounded-lg border-2 border-dashed border-gray-200 p-4 hover:border-orange-300">
                  <p className="mb-2 text-sm font-semibold text-gray-700">🌙 Dinner</p>
                  {day.dinner ? (
                    <div className="rounded bg-orange-50 p-3">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <p className="font-semibold text-gray-900">{day.dinner.name}</p>
                          <p className="text-xs text-gray-600">₦{day.dinner.estimatedCost.min.toLocaleString()}</p>
                        </div>
                        <button
                          onClick={() => removeMeal(dayIndex, 'dinner')}
                          className="ml-2 text-red-500 hover:text-red-700"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={() => openMealSelector(dayIndex, 'dinner')}
                      className="w-full rounded bg-gray-100 px-4 py-2 text-sm text-gray-600 hover:bg-orange-100 hover:text-orange-700"
                    >
                      + Add Meal
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Shopping List */}
        {totalCost > 0 && (
          <div className="rounded-2xl bg-white p-6 shadow-lg">
            <h3 className="mb-4 text-xl font-bold text-gray-900">🛒 Shopping List</h3>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3">
              {generateShoppingList().map(([name, data]) => (
                <div key={name} className="flex items-center justify-between rounded bg-gray-50 p-3">
                  <span className="text-sm text-gray-700">{name}</span>
                  <span className="text-sm font-semibold text-gray-900">
                    ₦{data.cost.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Meal Selector Modal */}
      {showMealSelector && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="max-h-[80vh] w-full max-w-3xl overflow-y-auto rounded-lg bg-white p-8 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900">Select a Meal</h2>
              <button
                onClick={() => {
                  setShowMealSelector(false);
                  setSearchQuery('');
                }}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>

            {/* Search Bar */}
            <div className="mb-4">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search meals by name, description, or category..."
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>

            {/* Quick Add Button */}
            <button
              onClick={() => setShowQuickAdd(!showQuickAdd)}
              className="mb-4 w-full rounded-lg border-2 border-dashed border-orange-300 bg-orange-50 px-4 py-3 text-orange-700 hover:bg-orange-100"
            >
              + Can't find your meal? Add a custom one
            </button>

            {/* Quick Add Form */}
            {showQuickAdd && (
              <div className="mb-4 rounded-lg bg-gray-50 p-4">
                <h3 className="mb-3 font-semibold text-gray-900">Quick Add Custom Meal</h3>
                <div className="grid gap-3">
                  <input
                    type="text"
                    value={quickMealName}
                    onChange={(e) => setQuickMealName(e.target.value)}
                    placeholder="Meal name (e.g., Mama's Special Stew)"
                    className="w-full rounded border border-gray-300 px-3 py-2 text-gray-900 focus:border-orange-500 focus:outline-none"
                  />
                  <input
                    type="number"
                    value={quickMealCost}
                    onChange={(e) => setQuickMealCost(e.target.value)}
                    placeholder="Estimated cost (₦)"
                    className="w-full rounded border border-gray-300 px-3 py-2 text-gray-900 focus:border-orange-500 focus:outline-none"
                  />
                  <button
                    onClick={quickAddMeal}
                    className="rounded bg-orange-600 px-4 py-2 text-white hover:bg-orange-700"
                  >
                    Add to Plan
                  </button>
                </div>
              </div>
            )}

            <div className="grid gap-4">
              {filteredMeals.length === 0 ? (
                <p className="py-8 text-center text-gray-500">
                  No meals found. Try a different search or add a custom meal above.
                </p>
              ) : (
                filteredMeals.map((meal) => (
                <button
                  key={meal.id}
                  onClick={() => selectMeal(meal)}
                  className="rounded-lg border border-gray-200 p-4 text-left transition-all hover:border-orange-500 hover:bg-orange-50"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-bold text-gray-900">{meal.name}</h3>
                      <p className="text-sm text-gray-600">{meal.description}</p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        <span className="rounded bg-orange-100 px-2 py-1 text-xs text-orange-800">
                          {meal.category}
                        </span>
                        <span className="rounded bg-blue-100 px-2 py-1 text-xs text-blue-800">
                          {meal.totalTime} mins
                        </span>
                      </div>
                    </div>
                    <div className="ml-4 text-right">
                      <p className="text-lg font-bold text-orange-600">
                        ₦{meal.estimatedCost.min.toLocaleString()}
                      </p>
                    </div>
                  </div>
                </button>
              )))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
