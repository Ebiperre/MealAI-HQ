import { NextRequest, NextResponse } from 'next/server';
import type { ApiResponse, SuggestionRequest, SuggestionResponse } from '@/types';
import { getSuggestions } from '@/lib/suggestion-engine';

export async function POST(request: NextRequest) {
  try {
    const body: SuggestionRequest = await request.json();

    // Validate request
    if (body.budget && body.budget < 0) {
      return NextResponse.json<ApiResponse<null>>(
        {
          success: false,
          error: {
            code: 'INVALID_BUDGET',
            message: 'Budget must be a positive number',
          },
          timestamp: new Date(),
        },
        { status: 400 }
      );
    }

    // Get suggestions
    const suggestions = await getSuggestions(body);

    return NextResponse.json<ApiResponse<SuggestionResponse>>(
      {
        success: true,
        data: suggestions,
        timestamp: new Date(),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error in suggestions API:', error);

    return NextResponse.json<ApiResponse<null>>(
      {
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to get meal suggestions',
        },
        timestamp: new Date(),
      },
      { status: 500 }
    );
  }
}
