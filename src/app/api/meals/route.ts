import { NextRequest, NextResponse } from 'next/server';
import type { ApiResponse, Meal } from '@/types';
import { getMeals, searchMeals } from '@/lib/meals-db';

// GET /api/meals - Get all meals or search
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');

    let meals: Meal[];

    if (query) {
      meals = await searchMeals(query);
    } else {
      meals = await getMeals();
    }

    return NextResponse.json<ApiResponse<Meal[]>>(
      {
        success: true,
        data: meals,
        timestamp: new Date(),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error in meals API:', error);

    return NextResponse.json<ApiResponse<null>>(
      {
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to fetch meals',
        },
        timestamp: new Date(),
      },
      { status: 500 }
    );
  }
}
