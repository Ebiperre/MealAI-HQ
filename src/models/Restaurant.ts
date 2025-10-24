import mongoose, { Schema, Model } from 'mongoose';

export interface Restaurant {
  id: string;
  name: string;
  description?: string;
  type: 'restaurant' | 'food-delivery' | 'street-vendor' | 'market';

  // Location
  location: {
    address?: string;
    city: string;
    state: string;
    coordinates?: {
      lat: number;
      lng: number;
    };
  };

  // Contact
  phoneNumber?: string;
  email?: string;
  website?: string;

  // Services
  hasDelivery: boolean;
  deliveryPlatforms?: ('jumia-food' | 'bolt-food' | 'glovo' | 'chowdeck')[];

  // Menu items (reference to meals they offer)
  mealIds: string[];

  // Pricing info
  priceRange: {
    min: number;
    max: number;
  };

  // Operating hours
  operatingHours?: {
    [key: string]: { // day of week
      open: string;
      close: string;
      isOpen: boolean;
    };
  };

  // Metadata
  rating?: number;
  reviewCount?: number;
  imageUrl?: string;
  isActive: boolean;

  createdAt: Date;
  updatedAt: Date;
}

const RestaurantSchema = new Schema<Restaurant>(
  {
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    description: String,
    type: {
      type: String,
      required: true,
      enum: ['restaurant', 'food-delivery', 'street-vendor', 'market'],
    },
    location: {
      address: String,
      city: { type: String, required: true },
      state: { type: String, required: true },
      coordinates: {
        lat: Number,
        lng: Number,
      },
    },
    phoneNumber: String,
    email: String,
    website: String,
    hasDelivery: { type: Boolean, default: false },
    deliveryPlatforms: [{
      type: String,
      enum: ['jumia-food', 'bolt-food', 'glovo', 'chowdeck'],
    }],
    mealIds: [String],
    priceRange: {
      min: { type: Number, required: true },
      max: { type: Number, required: true },
    },
    operatingHours: {
      type: Map,
      of: new Schema({
        open: String,
        close: String,
        isOpen: Boolean,
      }),
    },
    rating: Number,
    reviewCount: Number,
    imageUrl: String,
    isActive: { type: Boolean, default: true },
  },
  {
    timestamps: true,
  }
);

// Indexes
RestaurantSchema.index({ name: 'text', description: 'text' });
RestaurantSchema.index({ 'location.city': 1 });
RestaurantSchema.index({ type: 1 });
RestaurantSchema.index({ isActive: 1 });

const RestaurantModel: Model<Restaurant> =
  mongoose.models.Restaurant || mongoose.model<Restaurant>('Restaurant', RestaurantSchema);

export default RestaurantModel;
