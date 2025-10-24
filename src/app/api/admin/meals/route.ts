import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import MealModel from '@/models/Meal';
import type { ApiResponse, Meal } from '@/types';

// Helper to check admin auth
function checkAdminAuth(request: NextRequest): boolean {
  const authHeader = request.headers.get('authorization');
  return authHeader === `Bearer ${process.env.ADMIN_SECRET}`;
}

// GET /api/admin/meals - Get all meals (admin view)
export async function GET(request: NextRequest) {
  if (!checkAdminAuth(request)) {
    return NextResponse.json({ success: false, error: { code: 'UNAUTHORIZED' } }, { status: 401 });
  }

  try {
    await connectDB();
    const meals = await MealModel.find({}).sort({ createdAt: -1 }).lean();

    return NextResponse.json<ApiResponse<Meal[]>>({
      success: true,
      data: meals as Meal[],
      timestamp: new Date(),
    });
  } catch (error) {
    console.error('Error fetching meals:', error);
    return NextResponse.json({ success: false, error: { code: 'INTERNAL_ERROR' } }, { status: 500 });
  }
}

// POST /api/admin/meals - Create new meal
export async function POST(request: NextRequest) {
  if (!checkAdminAuth(request)) {
    return NextResponse.json({ success: false, error: { code: 'UNAUTHORIZED' } }, { status: 401 });
  }

  try {
    const body = await request.json();
    await connectDB();

    // Generate unique ID
    const id = `${body.category}-${Date.now()}`;

    const meal = await MealModel.create({
      ...body,
      id,
    });

    return NextResponse.json<ApiResponse<Meal>>({
      success: true,
      data: meal.toObject() as Meal,
      timestamp: new Date(),
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating meal:', error);
    return NextResponse.json({ success: false, error: { code: 'INTERNAL_ERROR' } }, { status: 500 });
  }
}

// PUT /api/admin/meals - Update meal
export async function PUT(request: NextRequest) {
  if (!checkAdminAuth(request)) {
    return NextResponse.json({ success: false, error: { code: 'UNAUTHORIZED' } }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { id, ...updates } = body;

    await connectDB();
    const meal = await MealModel.findOneAndUpdate(
      { id },
      { $set: updates },
      { new: true }
    );

    if (!meal) {
      return NextResponse.json({ success: false, error: { code: 'NOT_FOUND' } }, { status: 404 });
    }

    return NextResponse.json<ApiResponse<Meal>>({
      success: true,
      data: meal.toObject() as Meal,
      timestamp: new Date(),
    });
  } catch (error) {
    console.error('Error updating meal:', error);
    return NextResponse.json({ success: false, error: { code: 'INTERNAL_ERROR' } }, { status: 500 });
  }
}

// DELETE /api/admin/meals - Delete meal
export async function DELETE(request: NextRequest) {
  if (!checkAdminAuth(request)) {
    return NextResponse.json({ success: false, error: { code: 'UNAUTHORIZED' } }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ success: false, error: { code: 'MISSING_ID' } }, { status: 400 });
    }

    await connectDB();
    const meal = await MealModel.findOneAndDelete({ id });

    if (!meal) {
      return NextResponse.json({ success: false, error: { code: 'NOT_FOUND' } }, { status: 404 });
    }

    return NextResponse.json<ApiResponse<{ deleted: boolean }>>({
      success: true,
      data: { deleted: true },
      timestamp: new Date(),
    });
  } catch (error) {
    console.error('Error deleting meal:', error);
    return NextResponse.json({ success: false, error: { code: 'INTERNAL_ERROR' } }, { status: 500 });
  }
}
