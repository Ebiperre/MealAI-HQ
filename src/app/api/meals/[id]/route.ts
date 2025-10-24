import { NextRequest, NextResponse } from 'next/server';
import type { ApiResponse, Meal } from '@/types';
import { getMealById } from '@/lib/meals-db';

// GET /api/meals/:id - Get single meal by ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const meal = await getMealById(id);

    if (!meal) {
      return NextResponse.json<ApiResponse<null>>(
        {
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: `Meal with ID ${id} not found`,
          },
          timestamp: new Date(),
        },
        { status: 404 }
      );
    }

    return NextResponse.json<ApiResponse<Meal>>(
      {
        success: true,
        data: meal,
        timestamp: new Date(),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error in meal detail API:', error);

    return NextResponse.json<ApiResponse<null>>(
      {
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to fetch meal',
        },
        timestamp: new Date(),
      },
      { status: 500 }
    );
  }
}
