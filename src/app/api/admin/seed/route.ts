import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import MealModel from '@/models/Meal';
import { MEALS_SEED_DATA } from '@/lib/meals-db';
import type { ApiResponse } from '@/types';

// POST /api/admin/seed - Seed database with initial data
export async function POST(request: NextRequest) {
  try {
    // Simple admin authentication (replace with proper auth later)
    const authHeader = request.headers.get('authorization');
    if (authHeader !== `Bearer ${process.env.ADMIN_SECRET}`) {
      return NextResponse.json<ApiResponse<null>>(
        {
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Invalid admin credentials',
          },
          timestamp: new Date(),
        },
        { status: 401 }
      );
    }

    await connectDB();

    // Clear existing meals
    await MealModel.deleteMany({});

    // Insert seed data
    const meals = await MealModel.insertMany(MEALS_SEED_DATA);

    return NextResponse.json<ApiResponse<{ count: number }>>(
      {
        success: true,
        data: {
          count: meals.length,
        },
        timestamp: new Date(),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error seeding database:', error);

    return NextResponse.json<ApiResponse<null>>(
      {
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to seed database',
        },
        timestamp: new Date(),
      },
      { status: 500 }
    );
  }
}
