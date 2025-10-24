'use client';

import { useState, useEffect } from 'react';
import type { Meal } from '@/types';
import type { Restaurant } from '@/models/Restaurant';

export default function AdminPage() {
  const [adminToken, setAdminToken] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState<'meals' | 'restaurants' | 'seed'>('meals');

  const [meals, setMeals] = useState<Meal[]>([]);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(false);

  // Edit modal state
  const [editingMeal, setEditingMeal] = useState<Meal | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [isCreatingNew, setIsCreatingNew] = useState(false);

  // Restaurant modal state
  const [editingRestaurant, setEditingRestaurant] = useState<Restaurant | null>(null);
  const [showRestaurantModal, setShowRestaurantModal] = useState(false);
  const [isCreatingNewRestaurant, setIsCreatingNewRestaurant] = useState(false);

  const authenticate = () => {
    if (adminToken === 'temp-admin-secret-key-change-in-production') {
      setIsAuthenticated(true);
      localStorage.setItem('adminToken', adminToken);
    } else {
      alert('Invalid admin token');
    }
  };

  const fetchMeals = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/admin/meals', {
        headers: {
          Authorization: `Bearer ${adminToken}`,
        },
      });
      const data = await response.json();
      if (data.success) {
        setMeals(data.data);
      }
    } catch (error) {
      console.error('Error fetching meals:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchRestaurants = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/admin/restaurants', {
        headers: {
          Authorization: `Bearer ${adminToken}`,
        },
      });
      const data = await response.json();
      if (data.success) {
        setRestaurants(data.data);
      }
    } catch (error) {
      console.error('Error fetching restaurants:', error);
    } finally {
      setLoading(false);
    }
  };

  const seedDatabase = async () => {
    if (!confirm('This will delete all existing meals and replace with seed data. Continue?')) {
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/admin/seed', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${adminToken}`,
        },
      });
      const data = await response.json();
      if (data.success) {
        alert(`Successfully seeded ${data.data.count} meals!`);
        fetchMeals();
      } else {
        alert('Failed to seed database');
      }
    } catch (error) {
      console.error('Error seeding database:', error);
      alert('Error seeding database');
    } finally {
      setLoading(false);
    }
  };

  const deleteMeal = async (id: string) => {
    if (!confirm('Are you sure you want to delete this meal?')) return;

    try {
      const response = await fetch(`/api/admin/meals?id=${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${adminToken}`,
        },
      });
      const data = await response.json();
      if (data.success) {
        alert('Meal deleted successfully');
        fetchMeals();
      }
    } catch (error) {
      console.error('Error deleting meal:', error);
    }
  };

  const openEditModal = (meal: Meal) => {
    setEditingMeal({ ...meal });
    setIsCreatingNew(false);
    setShowEditModal(true);
  };

  const openCreateModal = () => {
    setEditingMeal({
      id: '',
      name: '',
      description: '',
      category: 'traditional',
      estimatedCost: { min: 0, max: 0, currency: 'NGN' },
      prepTime: 0,
      cookTime: 0,
      totalTime: 0,
      cookingLevel: 'basic',
      servings: 1,
      tags: [],
      spicyLevel: 1,
      isVegetarian: false,
      isVegan: false,
      ingredients: [],
      popularity: 50,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as Meal);
    setIsCreatingNew(true);
    setShowEditModal(true);
  };

  const closeEditModal = () => {
    setEditingMeal(null);
    setShowEditModal(false);
    setIsCreatingNew(false);
  };

  const saveMeal = async () => {
    if (!editingMeal) return;

    setLoading(true);
    try {
      const method = isCreatingNew ? 'POST' : 'PUT';
      const response = await fetch('/api/admin/meals', {
        method,
        headers: {
          Authorization: `Bearer ${adminToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(editingMeal),
      });

      const data = await response.json();
      if (data.success) {
        alert(isCreatingNew ? 'Meal created successfully!' : 'Meal updated successfully!');
        closeEditModal();
        fetchMeals();
      } else {
        alert(isCreatingNew ? 'Failed to create meal' : 'Failed to update meal');
      }
    } catch (error) {
      console.error('Error saving meal:', error);
      alert('Error saving meal');
    } finally {
      setLoading(false);
    }
  };

  // Restaurant functions
  const openCreateRestaurantModal = () => {
    setEditingRestaurant({
      id: '',
      name: '',
      type: 'restaurant',
      location: { city: '', state: '', address: '' },
      hasDelivery: false,
      mealIds: [],
      priceRange: { min: 0, max: 0 },
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as Restaurant);
    setIsCreatingNewRestaurant(true);
    setShowRestaurantModal(true);
  };

  const openEditRestaurantModal = (restaurant: Restaurant) => {
    setEditingRestaurant({ ...restaurant });
    setIsCreatingNewRestaurant(false);
    setShowRestaurantModal(true);
  };

  const closeRestaurantModal = () => {
    setEditingRestaurant(null);
    setShowRestaurantModal(false);
    setIsCreatingNewRestaurant(false);
  };

  const saveRestaurant = async () => {
    if (!editingRestaurant) return;

    setLoading(true);
    try {
      const method = isCreatingNewRestaurant ? 'POST' : 'PUT';
      const response = await fetch('/api/admin/restaurants', {
        method,
        headers: {
          Authorization: `Bearer ${adminToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(editingRestaurant),
      });

      const data = await response.json();
      if (data.success) {
        alert(isCreatingNewRestaurant ? 'Restaurant created successfully!' : 'Restaurant updated successfully!');
        closeRestaurantModal();
        fetchRestaurants();
      } else {
        alert(isCreatingNewRestaurant ? 'Failed to create restaurant' : 'Failed to update restaurant');
      }
    } catch (error) {
      console.error('Error saving restaurant:', error);
      alert('Error saving restaurant');
    } finally {
      setLoading(false);
    }
  };

  const deleteRestaurant = async (id: string) => {
    if (!confirm('Are you sure you want to delete this restaurant?')) return;

    try {
      const response = await fetch(`/api/admin/restaurants?id=${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${adminToken}`,
        },
      });
      const data = await response.json();
      if (data.success) {
        alert('Restaurant deleted successfully');
        fetchRestaurants();
      }
    } catch (error) {
      console.error('Error deleting restaurant:', error);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (token) {
      setAdminToken(token);
      setIsAuthenticated(true);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      if (activeTab === 'meals') fetchMeals();
      if (activeTab === 'restaurants') fetchRestaurants();
    }
  }, [isAuthenticated, activeTab]);

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-100">
        <div className="w-full max-w-md rounded-lg bg-white p-8 shadow-lg">
          <h1 className="mb-6 text-2xl font-bold text-gray-900">Admin Login</h1>
          <input
            type="password"
            value={adminToken}
            onChange={(e) => setAdminToken(e.target.value)}
            placeholder="Enter admin token"
            className="mb-4 w-full rounded border border-gray-300 px-4 py-2 text-gray-900 focus:border-orange-500 focus:outline-none"
            onKeyDown={(e) => e.key === 'Enter' && authenticate()}
          />
          <button
            onClick={authenticate}
            className="w-full rounded bg-orange-600 px-4 py-2 font-semibold text-white hover:bg-orange-700"
          >
            Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-900">MealAI HQ - Admin Dashboard</h1>
          <button
            onClick={() => {
              localStorage.removeItem('adminToken');
              setIsAuthenticated(false);
            }}
            className="rounded bg-red-600 px-4 py-2 text-white hover:bg-red-700"
          >
            Logout
          </button>
        </div>

        {/* Tabs */}
        <div className="mb-6 flex gap-4 border-b border-gray-200">
          <button
            onClick={() => setActiveTab('meals')}
            className={`px-4 py-2 font-medium ${
              activeTab === 'meals'
                ? 'border-b-2 border-orange-600 text-orange-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Meals ({meals.length})
          </button>
          <button
            onClick={() => setActiveTab('restaurants')}
            className={`px-4 py-2 font-medium ${
              activeTab === 'restaurants'
                ? 'border-b-2 border-orange-600 text-orange-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Restaurants ({restaurants.length})
          </button>
          <button
            onClick={() => setActiveTab('seed')}
            className={`px-4 py-2 font-medium ${
              activeTab === 'seed'
                ? 'border-b-2 border-orange-600 text-orange-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Database Setup
          </button>
        </div>

        {/* Meals Tab */}
        {activeTab === 'meals' && (
          <div>
            <div className="mb-4 flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900">Meals</h2>
              <button
                onClick={openCreateModal}
                className="rounded bg-green-600 px-4 py-2 text-white font-semibold hover:bg-green-700"
              >
                + Add New Meal
              </button>
            </div>

            {loading ? (
              <p className="text-gray-600">Loading...</p>
            ) : meals.length === 0 ? (
              <div className="rounded-lg bg-white p-12 text-center shadow">
                <p className="mb-4 text-gray-600">No meals found. Seed the database to get started.</p>
                <button
                  onClick={() => setActiveTab('seed')}
                  className="rounded bg-orange-600 px-6 py-2 text-white hover:bg-orange-700"
                >
                  Go to Database Setup
                </button>
              </div>
            ) : (
              <div className="grid gap-4">
                {meals.map((meal) => (
                  <div key={meal.id} className="rounded-lg bg-white p-6 shadow">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-gray-900">{meal.name}</h3>
                        <p className="mt-1 text-gray-600">{meal.description}</p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          <span className="rounded bg-orange-100 px-2 py-1 text-xs font-medium text-orange-800">
                            {meal.category}
                          </span>
                          <span className="rounded bg-blue-100 px-2 py-1 text-xs font-medium text-blue-800">
                            ₦{meal.estimatedCost.min.toLocaleString()} - ₦{meal.estimatedCost.max.toLocaleString()}
                          </span>
                          <span className="rounded bg-green-100 px-2 py-1 text-xs font-medium text-green-800">
                            {meal.totalTime} mins
                          </span>
                        </div>
                      </div>
                      <div className="ml-4 flex gap-2">
                        <button
                          onClick={() => openEditModal(meal)}
                          className="rounded bg-blue-600 px-3 py-1 text-sm text-white hover:bg-blue-700"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => deleteMeal(meal.id)}
                          className="rounded bg-red-600 px-3 py-1 text-sm text-white hover:bg-red-700"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Restaurants Tab */}
        {activeTab === 'restaurants' && (
          <div>
            <div className="mb-4 flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900">Restaurants & Vendors</h2>
              <button
                onClick={openCreateRestaurantModal}
                className="rounded bg-green-600 px-4 py-2 text-white font-semibold hover:bg-green-700"
              >
                + Add Restaurant
              </button>
            </div>

            {loading ? (
              <p className="text-gray-600">Loading...</p>
            ) : restaurants.length === 0 ? (
              <div className="rounded-lg bg-white p-12 text-center shadow">
                <p className="mb-4 text-gray-600">No restaurants found. Add places where people can buy these meals.</p>
              </div>
            ) : (
              <div className="grid gap-4">
                {restaurants.map((restaurant) => (
                  <div key={restaurant.id} className="rounded-lg bg-white p-6 shadow">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-gray-900">{restaurant.name}</h3>
                        <p className="text-gray-600">{restaurant.location.city}, {restaurant.location.state}</p>
                        {restaurant.location.address && (
                          <p className="text-sm text-gray-500">{restaurant.location.address}</p>
                        )}
                        <div className="mt-3 flex flex-wrap gap-2">
                          <span className="rounded bg-purple-100 px-2 py-1 text-xs font-medium text-purple-800">
                            {restaurant.type}
                          </span>
                          <span className="rounded bg-blue-100 px-2 py-1 text-xs font-medium text-blue-800">
                            ₦{restaurant.priceRange.min.toLocaleString()} - ₦{restaurant.priceRange.max.toLocaleString()}
                          </span>
                          {restaurant.hasDelivery && (
                            <span className="rounded bg-green-100 px-2 py-1 text-xs font-medium text-green-800">
                              Delivery Available
                            </span>
                          )}
                          {restaurant.phoneNumber && (
                            <span className="rounded bg-gray-100 px-2 py-1 text-xs font-medium text-gray-800">
                              📞 {restaurant.phoneNumber}
                            </span>
                          )}
                        </div>
                        {restaurant.mealIds.length > 0 && (
                          <div className="mt-3">
                            <p className="text-xs font-medium text-gray-700 mb-1">Meals Available ({restaurant.mealIds.length}):</p>
                            <div className="flex flex-wrap gap-1">
                              {restaurant.mealIds.slice(0, 5).map((mealId) => {
                                const meal = meals.find(m => m.id === mealId);
                                return meal ? (
                                  <span key={mealId} className="rounded bg-orange-50 px-2 py-1 text-xs text-orange-700 border border-orange-200">
                                    {meal.name}
                                  </span>
                                ) : null;
                              })}
                              {restaurant.mealIds.length > 5 && (
                                <span className="text-xs text-gray-500">+{restaurant.mealIds.length - 5} more</span>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                      <div className="ml-4 flex gap-2">
                        <button
                          onClick={() => openEditRestaurantModal(restaurant)}
                          className="rounded bg-blue-600 px-3 py-1 text-sm text-white hover:bg-blue-700"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => deleteRestaurant(restaurant.id)}
                          className="rounded bg-red-600 px-3 py-1 text-sm text-white hover:bg-red-700"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Seed Tab */}
        {activeTab === 'seed' && (
          <div>
            <div className="rounded-lg bg-white p-8 shadow">
              <h2 className="mb-4 text-2xl font-bold text-gray-900">Database Setup</h2>
              <p className="mb-6 text-gray-600">
                Initialize the database with sample Nigerian meals. This will delete all existing meals
                and replace them with 8 seed meals.
              </p>

              <div className="rounded-lg bg-yellow-50 p-4 mb-6">
                <p className="text-sm text-yellow-800">
                  ⚠️ Warning: This action will delete all existing meals in the database!
                </p>
              </div>

              <button
                onClick={seedDatabase}
                disabled={loading}
                className="rounded bg-orange-600 px-6 py-3 font-semibold text-white hover:bg-orange-700 disabled:opacity-50"
              >
                {loading ? 'Seeding...' : 'Seed Database with Sample Meals'}
              </button>

              <div className="mt-8">
                <h3 className="mb-2 text-lg font-semibold text-gray-900">Database Connection</h3>
                <p className="text-sm text-gray-600">
                  Connected to MongoDB Atlas
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Edit/Create Modal */}
      {showEditModal && editingMeal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg bg-white p-8 shadow-xl">
            <h2 className="mb-6 text-2xl font-bold text-gray-900">
              {isCreatingNew ? 'Add New Meal' : 'Edit Meal'}
            </h2>

            <div className="space-y-4">
              {/* Name */}
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Name</label>
                <input
                  type="text"
                  value={editingMeal.name}
                  onChange={(e) => setEditingMeal({ ...editingMeal, name: e.target.value })}
                  className="w-full rounded border border-gray-300 px-3 py-2 text-gray-900 focus:border-orange-500 focus:outline-none"
                />
              </div>

              {/* Description */}
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Description</label>
                <textarea
                  value={editingMeal.description}
                  onChange={(e) => setEditingMeal({ ...editingMeal, description: e.target.value })}
                  className="w-full rounded border border-gray-300 px-3 py-2 text-gray-900 focus:border-orange-500 focus:outline-none"
                  rows={3}
                />
              </div>

              {/* Price Range */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">Min Price (₦)</label>
                  <input
                    type="number"
                    value={editingMeal.estimatedCost.min}
                    onChange={(e) =>
                      setEditingMeal({
                        ...editingMeal,
                        estimatedCost: { ...editingMeal.estimatedCost, min: parseInt(e.target.value) },
                      })
                    }
                    className="w-full rounded border border-gray-300 px-3 py-2 text-gray-900 focus:border-orange-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">Max Price (₦)</label>
                  <input
                    type="number"
                    value={editingMeal.estimatedCost.max}
                    onChange={(e) =>
                      setEditingMeal({
                        ...editingMeal,
                        estimatedCost: { ...editingMeal.estimatedCost, max: parseInt(e.target.value) },
                      })
                    }
                    className="w-full rounded border border-gray-300 px-3 py-2 text-gray-900 focus:border-orange-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Timing */}
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">Prep Time (mins)</label>
                  <input
                    type="number"
                    value={editingMeal.prepTime}
                    onChange={(e) => setEditingMeal({ ...editingMeal, prepTime: parseInt(e.target.value) })}
                    className="w-full rounded border border-gray-300 px-3 py-2 text-gray-900 focus:border-orange-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">Cook Time (mins)</label>
                  <input
                    type="number"
                    value={editingMeal.cookTime}
                    onChange={(e) => setEditingMeal({ ...editingMeal, cookTime: parseInt(e.target.value) })}
                    className="w-full rounded border border-gray-300 px-3 py-2 text-gray-900 focus:border-orange-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">Total Time (mins)</label>
                  <input
                    type="number"
                    value={editingMeal.totalTime}
                    onChange={(e) => setEditingMeal({ ...editingMeal, totalTime: parseInt(e.target.value) })}
                    className="w-full rounded border border-gray-300 px-3 py-2 text-gray-900 focus:border-orange-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Spicy Level & Popularity */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">Spicy Level (1-5)</label>
                  <input
                    type="number"
                    min="1"
                    max="5"
                    value={editingMeal.spicyLevel}
                    onChange={(e) => setEditingMeal({ ...editingMeal, spicyLevel: parseInt(e.target.value) as 1 | 2 | 3 | 4 | 5 })}
                    className="w-full rounded border border-gray-300 px-3 py-2 text-gray-900 focus:border-orange-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">Popularity (0-100)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={editingMeal.popularity}
                    onChange={(e) => setEditingMeal({ ...editingMeal, popularity: parseInt(e.target.value) })}
                    className="w-full rounded border border-gray-300 px-3 py-2 text-gray-900 focus:border-orange-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Category & Cooking Level */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">Category</label>
                  <select
                    value={editingMeal.category}
                    onChange={(e) => setEditingMeal({ ...editingMeal, category: e.target.value as any })}
                    className="w-full rounded border border-gray-300 px-3 py-2 text-gray-900 focus:border-orange-500 focus:outline-none"
                  >
                    <option value="traditional">Traditional</option>
                    <option value="quick-fix">Quick Fix</option>
                    <option value="street-food">Street Food</option>
                    <option value="continental">Continental</option>
                    <option value="healthy">Healthy</option>
                    <option value="regional">Regional</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">Cooking Level</label>
                  <select
                    value={editingMeal.cookingLevel}
                    onChange={(e) => setEditingMeal({ ...editingMeal, cookingLevel: e.target.value as any })}
                    className="w-full rounded border border-gray-300 px-3 py-2 text-gray-900 focus:border-orange-500 focus:outline-none"
                  >
                    <option value="cant-cook">Can't Cook</option>
                    <option value="basic">Basic</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="chef">Chef</option>
                  </select>
                </div>
              </div>

              {/* Servings */}
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Servings</label>
                <input
                  type="number"
                  min="1"
                  value={editingMeal.servings}
                  onChange={(e) => setEditingMeal({ ...editingMeal, servings: parseInt(e.target.value) })}
                  className="w-full rounded border border-gray-300 px-3 py-2 text-gray-900 focus:border-orange-500 focus:outline-none"
                />
              </div>

              {/* Ingredients */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">Ingredients</label>
                <div className="space-y-2">
                  {editingMeal.ingredients.map((ingredient, index) => (
                    <div key={index} className="flex gap-2 items-center p-3 bg-gray-50 rounded">
                      <div className="flex-1">
                        <input
                          type="text"
                          value={ingredient.name}
                          onChange={(e) => {
                            const newIngredients = [...editingMeal.ingredients];
                            newIngredients[index] = { ...ingredient, name: e.target.value };
                            setEditingMeal({ ...editingMeal, ingredients: newIngredients });
                          }}
                          placeholder="Ingredient name"
                          className="w-full rounded border border-gray-300 px-2 py-1 text-sm text-gray-900 focus:border-orange-500 focus:outline-none"
                        />
                      </div>
                      <div className="w-32">
                        <input
                          type="text"
                          value={ingredient.quantity}
                          onChange={(e) => {
                            const newIngredients = [...editingMeal.ingredients];
                            newIngredients[index] = { ...ingredient, quantity: e.target.value };
                            setEditingMeal({ ...editingMeal, ingredients: newIngredients });
                          }}
                          placeholder="Quantity"
                          className="w-full rounded border border-gray-300 px-2 py-1 text-sm text-gray-900 focus:border-orange-500 focus:outline-none"
                        />
                      </div>
                      <div className="w-24">
                        <input
                          type="number"
                          value={ingredient.estimatedCost || ''}
                          onChange={(e) => {
                            const newIngredients = [...editingMeal.ingredients];
                            newIngredients[index] = { ...ingredient, estimatedCost: parseInt(e.target.value) || 0 };
                            setEditingMeal({ ...editingMeal, ingredients: newIngredients });
                          }}
                          placeholder="Cost (₦)"
                          className="w-full rounded border border-gray-300 px-2 py-1 text-sm text-gray-900 focus:border-orange-500 focus:outline-none"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const newIngredients = editingMeal.ingredients.filter((_, i) => i !== index);
                          setEditingMeal({ ...editingMeal, ingredients: newIngredients });
                        }}
                        className="rounded bg-red-500 px-2 py-1 text-sm text-white hover:bg-red-600"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      setEditingMeal({
                        ...editingMeal,
                        ingredients: [...editingMeal.ingredients, { name: '', quantity: '', estimatedCost: 0 }],
                      });
                    }}
                    className="w-full rounded border-2 border-dashed border-gray-300 px-4 py-2 text-sm text-gray-600 hover:border-orange-500 hover:text-orange-600"
                  >
                    + Add Ingredient
                  </button>
                </div>
              </div>

              {/* Tags */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">Tags (comma separated)</label>
                <input
                  type="text"
                  value={editingMeal.tags.join(', ')}
                  onChange={(e) => {
                    const tags = e.target.value.split(',').map(t => t.trim()).filter(t => t);
                    setEditingMeal({ ...editingMeal, tags });
                  }}
                  placeholder="e.g., lunch, dinner, traditional, popular"
                  className="w-full rounded border border-gray-300 px-3 py-2 text-gray-900 focus:border-orange-500 focus:outline-none"
                />
                <p className="mt-1 text-xs text-gray-500">
                  Common tags: breakfast, lunch, dinner, snack, traditional, quick-fix, party, student-friendly
                </p>
              </div>

              {/* Checkboxes */}
              <div className="flex gap-6">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={editingMeal.isVegetarian}
                    onChange={(e) => setEditingMeal({ ...editingMeal, isVegetarian: e.target.checked })}
                    className="h-4 w-4 rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                  />
                  <span className="text-sm font-medium text-gray-700">Vegetarian</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={editingMeal.isVegan}
                    onChange={(e) => setEditingMeal({ ...editingMeal, isVegan: e.target.checked })}
                    className="h-4 w-4 rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                  />
                  <span className="text-sm font-medium text-gray-700">Vegan</span>
                </label>
              </div>
            </div>

            {/* Actions */}
            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={closeEditModal}
                className="rounded bg-gray-300 px-6 py-2 font-semibold text-gray-700 hover:bg-gray-400"
              >
                Cancel
              </button>
              <button
                onClick={saveMeal}
                disabled={loading}
                className="rounded bg-orange-600 px-6 py-2 font-semibold text-white hover:bg-orange-700 disabled:opacity-50"
              >
                {loading ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Restaurant Modal */}
      {showRestaurantModal && editingRestaurant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg bg-white p-8 shadow-xl">
            <h2 className="mb-6 text-2xl font-bold text-gray-900">
              {isCreatingNewRestaurant ? 'Add Restaurant/Vendor' : 'Edit Restaurant'}
            </h2>

            <div className="space-y-4">
              {/* Name */}
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Restaurant/Vendor Name *</label>
                <input
                  type="text"
                  value={editingRestaurant.name}
                  onChange={(e) => setEditingRestaurant({ ...editingRestaurant, name: e.target.value })}
                  placeholder="e.g., Mama Put Lagos, KFC Ikeja"
                  className="w-full rounded border border-gray-300 px-3 py-2 text-gray-900 focus:border-orange-500 focus:outline-none"
                />
              </div>

              {/* Description */}
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Description</label>
                <textarea
                  value={editingRestaurant.description || ''}
                  onChange={(e) => setEditingRestaurant({ ...editingRestaurant, description: e.target.value })}
                  placeholder="Brief description of the restaurant"
                  rows={2}
                  className="w-full rounded border border-gray-300 px-3 py-2 text-gray-900 focus:border-orange-500 focus:outline-none"
                />
              </div>

              {/* Type */}
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Type *</label>
                <select
                  value={editingRestaurant.type}
                  onChange={(e) => setEditingRestaurant({ ...editingRestaurant, type: e.target.value as any })}
                  className="w-full rounded border border-gray-300 px-3 py-2 text-gray-900 focus:border-orange-500 focus:outline-none"
                >
                  <option value="restaurant">Restaurant</option>
                  <option value="food-delivery">Food Delivery Service</option>
                  <option value="street-vendor">Street Vendor</option>
                  <option value="market">Market/Store</option>
                </select>
              </div>

              {/* Location */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">City *</label>
                  <input
                    type="text"
                    value={editingRestaurant.location.city}
                    onChange={(e) =>
                      setEditingRestaurant({
                        ...editingRestaurant,
                        location: { ...editingRestaurant.location, city: e.target.value },
                      })
                    }
                    placeholder="Lagos, Abuja, etc."
                    className="w-full rounded border border-gray-300 px-3 py-2 text-gray-900 focus:border-orange-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">State *</label>
                  <input
                    type="text"
                    value={editingRestaurant.location.state}
                    onChange={(e) =>
                      setEditingRestaurant({
                        ...editingRestaurant,
                        location: { ...editingRestaurant.location, state: e.target.value },
                      })
                    }
                    placeholder="Lagos, FCT, etc."
                    className="w-full rounded border border-gray-300 px-3 py-2 text-gray-900 focus:border-orange-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Address</label>
                <input
                  type="text"
                  value={editingRestaurant.location.address || ''}
                  onChange={(e) =>
                    setEditingRestaurant({
                      ...editingRestaurant,
                      location: { ...editingRestaurant.location, address: e.target.value },
                    })
                  }
                  placeholder="123 Herbert Macaulay Way, Yaba"
                  className="w-full rounded border border-gray-300 px-3 py-2 text-gray-900 focus:border-orange-500 focus:outline-none"
                />
              </div>

              {/* Contact */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">Phone Number</label>
                  <input
                    type="tel"
                    value={editingRestaurant.phoneNumber || ''}
                    onChange={(e) => setEditingRestaurant({ ...editingRestaurant, phoneNumber: e.target.value })}
                    placeholder="+234 801 234 5678"
                    className="w-full rounded border border-gray-300 px-3 py-2 text-gray-900 focus:border-orange-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">Website</label>
                  <input
                    type="url"
                    value={editingRestaurant.website || ''}
                    onChange={(e) => setEditingRestaurant({ ...editingRestaurant, website: e.target.value })}
                    placeholder="https://example.com"
                    className="w-full rounded border border-gray-300 px-3 py-2 text-gray-900 focus:border-orange-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Price Range */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">Min Price (₦) *</label>
                  <input
                    type="number"
                    value={editingRestaurant.priceRange.min}
                    onChange={(e) =>
                      setEditingRestaurant({
                        ...editingRestaurant,
                        priceRange: { ...editingRestaurant.priceRange, min: parseInt(e.target.value) || 0 },
                      })
                    }
                    className="w-full rounded border border-gray-300 px-3 py-2 text-gray-900 focus:border-orange-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">Max Price (₦) *</label>
                  <input
                    type="number"
                    value={editingRestaurant.priceRange.max}
                    onChange={(e) =>
                      setEditingRestaurant({
                        ...editingRestaurant,
                        priceRange: { ...editingRestaurant.priceRange, max: parseInt(e.target.value) || 0 },
                      })
                    }
                    className="w-full rounded border border-gray-300 px-3 py-2 text-gray-900 focus:border-orange-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Meals Available */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Meals Available Here
                </label>
                <div className="max-h-48 overflow-y-auto rounded border border-gray-300 p-3">
                  {meals.length === 0 ? (
                    <p className="text-sm text-gray-500">No meals available. Add meals first.</p>
                  ) : (
                    <div className="space-y-2">
                      {meals.map((meal) => (
                        <label key={meal.id} className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={editingRestaurant.mealIds.includes(meal.id)}
                            onChange={(e) => {
                              const mealIds = e.target.checked
                                ? [...editingRestaurant.mealIds, meal.id]
                                : editingRestaurant.mealIds.filter((id) => id !== meal.id);
                              setEditingRestaurant({ ...editingRestaurant, mealIds });
                            }}
                            className="h-4 w-4 rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                          />
                          <span className="text-sm text-gray-700">{meal.name}</span>
                          <span className="text-xs text-gray-500">
                            (₦{meal.estimatedCost.min.toLocaleString()}-₦{meal.estimatedCost.max.toLocaleString()})
                          </span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
                <p className="mt-1 text-xs text-gray-500">
                  Select all meals that this restaurant/vendor sells
                </p>
              </div>

              {/* Delivery */}
              <div>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={editingRestaurant.hasDelivery}
                    onChange={(e) => setEditingRestaurant({ ...editingRestaurant, hasDelivery: e.target.checked })}
                    className="h-4 w-4 rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                  />
                  <span className="text-sm font-medium text-gray-700">Delivery Available</span>
                </label>
              </div>

              {/* Active Status */}
              <div>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={editingRestaurant.isActive}
                    onChange={(e) => setEditingRestaurant({ ...editingRestaurant, isActive: e.target.checked })}
                    className="h-4 w-4 rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                  />
                  <span className="text-sm font-medium text-gray-700">Active (visible to users)</span>
                </label>
              </div>
            </div>

            {/* Actions */}
            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={closeRestaurantModal}
                className="rounded bg-gray-300 px-6 py-2 font-semibold text-gray-700 hover:bg-gray-400"
              >
                Cancel
              </button>
              <button
                onClick={saveRestaurant}
                disabled={loading}
                className="rounded bg-orange-600 px-6 py-2 font-semibold text-white hover:bg-orange-700 disabled:opacity-50"
              >
                {loading ? 'Saving...' : 'Save Restaurant'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
