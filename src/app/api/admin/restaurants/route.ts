import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import RestaurantModel, { type Restaurant } from '@/models/Restaurant';
import type { ApiResponse } from '@/types';

function checkAdminAuth(request: NextRequest): boolean {
  const authHeader = request.headers.get('authorization');
  return authHeader === `Bearer ${process.env.ADMIN_SECRET}`;
}

// GET /api/admin/restaurants
export async function GET(request: NextRequest) {
  if (!checkAdminAuth(request)) {
    return NextResponse.json({ success: false, error: { code: 'UNAUTHORIZED' } }, { status: 401 });
  }

  try {
    await connectDB();
    const restaurants = await RestaurantModel.find({}).sort({ createdAt: -1 }).lean();

    return NextResponse.json<ApiResponse<Restaurant[]>>({
      success: true,
      data: restaurants as Restaurant[],
      timestamp: new Date(),
    });
  } catch (error) {
    console.error('Error fetching restaurants:', error);
    return NextResponse.json({ success: false, error: { code: 'INTERNAL_ERROR' } }, { status: 500 });
  }
}

// POST /api/admin/restaurants
export async function POST(request: NextRequest) {
  if (!checkAdminAuth(request)) {
    return NextResponse.json({ success: false, error: { code: 'UNAUTHORIZED' } }, { status: 401 });
  }

  try {
    const body = await request.json();
    await connectDB();

    const id = `${body.type}-${Date.now()}`;

    const restaurant = await RestaurantModel.create({
      ...body,
      id,
    });

    return NextResponse.json<ApiResponse<Restaurant>>({
      success: true,
      data: restaurant.toObject() as Restaurant,
      timestamp: new Date(),
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating restaurant:', error);
    return NextResponse.json({ success: false, error: { code: 'INTERNAL_ERROR' } }, { status: 500 });
  }
}

// PUT /api/admin/restaurants
export async function PUT(request: NextRequest) {
  if (!checkAdminAuth(request)) {
    return NextResponse.json({ success: false, error: { code: 'UNAUTHORIZED' } }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { id, ...updates } = body;

    await connectDB();
    const restaurant = await RestaurantModel.findOneAndUpdate(
      { id },
      { $set: updates },
      { new: true }
    );

    if (!restaurant) {
      return NextResponse.json({ success: false, error: { code: 'NOT_FOUND' } }, { status: 404 });
    }

    return NextResponse.json<ApiResponse<Restaurant>>({
      success: true,
      data: restaurant.toObject() as Restaurant,
      timestamp: new Date(),
    });
  } catch (error) {
    console.error('Error updating restaurant:', error);
    return NextResponse.json({ success: false, error: { code: 'INTERNAL_ERROR' } }, { status: 500 });
  }
}

// DELETE /api/admin/restaurants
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
    const restaurant = await RestaurantModel.findOneAndDelete({ id });

    if (!restaurant) {
      return NextResponse.json({ success: false, error: { code: 'NOT_FOUND' } }, { status: 404 });
    }

    return NextResponse.json<ApiResponse<{ deleted: boolean }>>({
      success: true,
      data: { deleted: true },
      timestamp: new Date(),
    });
  } catch (error) {
    console.error('Error deleting restaurant:', error);
    return NextResponse.json({ success: false, error: { code: 'INTERNAL_ERROR' } }, { status: 500 });
  }
}
