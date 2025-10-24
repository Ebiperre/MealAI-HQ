'use client';

import { useState } from 'react';
import type { SuggestionResponse } from '@/types';

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<SuggestionResponse | null>(null);
  const [budget, setBudget] = useState('2000');

  const getRandomSuggestions = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/suggestions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          budget: parseInt(budget) || undefined,
          maxResults: 3,
        }),
      });

      const data = await response.json();
      if (data.success) {
        setSuggestions(data.data);
      }
    } catch (error) {
      console.error('Error fetching suggestions:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50 p-4 sm:p-8">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="mb-4 flex justify-end gap-3">
            <a
              href="/planner"
              className="rounded bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
            >
              📅 Weekly Planner
            </a>
            <a
              href="/admin"
              className="rounded bg-gray-800 px-4 py-2 text-sm text-white hover:bg-gray-900"
            >
              Admin Dashboard
            </a>
          </div>
          <h1 className="mb-2 text-4xl font-bold text-gray-900 sm:text-5xl">
            MealAI HQ
          </h1>
          <p className="text-xl text-gray-600">
            Wetin you wan chop? 🍛
          </p>
        </div>

        {/* Input Section */}
        <div className="mb-8 rounded-2xl bg-white p-6 shadow-lg">
          <div className="mb-4">
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Your Budget (₦)
            </label>
            <input
              type="number"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              placeholder="e.g., 2000"
              className="w-full rounded-lg border border-gray-300 px-4 py-3 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>

          <button
            onClick={getRandomSuggestions}
            disabled={loading}
            className="w-full rounded-lg bg-gradient-to-r from-orange-500 to-red-500 px-6 py-4 text-lg font-semibold text-white transition-all hover:from-orange-600 hover:to-red-600 disabled:opacity-50"
          >
            {loading ? 'Finding meals...' : "I'm Hungry! 🍴"}
          </button>
        </div>

        {/* Results Section */}
        {suggestions && (
          <div className="space-y-4">
            <div className="mb-4 text-center">
              <p className="text-sm text-gray-600">
                Found {suggestions.meta.totalAvailable} meals for you
              </p>
            </div>

            {suggestions.suggestions.map((suggestion) => (
              <div
                key={suggestion.meal.id}
                className="rounded-2xl bg-white p-6 shadow-lg transition-transform hover:scale-[1.02]"
              >
                <div className="mb-3 flex items-start justify-between">
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900">
                      {suggestion.meal.name}
                    </h3>
                    <p className="mt-1 text-gray-600">
                      {suggestion.meal.description}
                    </p>
                  </div>
                  <div className="ml-4 flex-shrink-0 text-right">
                    <div className="text-2xl font-bold text-orange-600">
                      ₦{suggestion.meal.estimatedCost.min.toLocaleString()} -
                      ₦{suggestion.meal.estimatedCost.max.toLocaleString()}
                    </div>
                    <div className="text-sm text-gray-500">
                      {suggestion.meal.totalTime} mins
                    </div>
                  </div>
                </div>

                {/* Tags */}
                <div className="mb-3 flex flex-wrap gap-2">
                  <span className="rounded-full bg-orange-100 px-3 py-1 text-sm font-medium text-orange-800">
                    {suggestion.meal.category}
                  </span>
                  <span className="rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-800">
                    {suggestion.meal.cookingLevel}
                  </span>
                  <span className="rounded-full bg-red-100 px-3 py-1 text-sm font-medium text-red-800">
                    🌶️ {suggestion.meal.spicyLevel}/5
                  </span>
                  {suggestion.meal.isVegetarian && (
                    <span className="rounded-full bg-green-100 px-3 py-1 text-sm font-medium text-green-800">
                      Vegetarian
                    </span>
                  )}
                </div>

                {/* Match Score */}
                <div className="mb-3">
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-orange-500 to-red-500"
                        style={{ width: `${suggestion.matchScore}%` }}
                      />
                    </div>
                    <span className="text-sm font-medium text-gray-700">
                      {suggestion.matchScore}% match
                    </span>
                  </div>
                </div>

                {/* Reasoning */}
                {suggestion.reasoning && suggestion.reasoning.length > 0 && (
                  <div className="mb-3">
                    <p className="mb-1 text-sm font-medium text-gray-700">
                      Why this?
                    </p>
                    <ul className="list-inside list-disc space-y-1 text-sm text-gray-600">
                      {suggestion.reasoning.map((reason, i) => (
                        <li key={i}>{reason}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Ingredients */}
                <div>
                  <p className="mb-2 text-sm font-medium text-gray-700">
                    Ingredients:
                  </p>
                  <div className="grid grid-cols-2 gap-2 text-sm text-gray-600">
                    {suggestion.meal.ingredients.slice(0, 6).map((ingredient, i) => (
                      <div key={i} className="flex items-center gap-1">
                        <span>•</span>
                        <span>{ingredient.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!suggestions && !loading && (
          <div className="rounded-2xl bg-white p-12 text-center shadow-lg">
            <div className="mb-4 text-6xl">🍽️</div>
            <h3 className="mb-2 text-xl font-semibold text-gray-900">
              Ready to find your next meal?
            </h3>
            <p className="text-gray-600">
              Click the button above to get personalized meal suggestions
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
