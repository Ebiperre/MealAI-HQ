# MealAI HQ - API Documentation

Base URL: `http://localhost:3001/api` (development)

---

## 🔓 Public Endpoints

### 1. Get Meal Suggestions

**Endpoint:** `POST /api/suggestions`

Get personalized meal recommendations based on budget, time, and preferences.

**Request Body:**
```json
{
  "budget": 2000,              // Optional: Budget in Naira
  "timeAvailable": "15-30",    // Optional: "under-15", "15-30", "30-60", "over-60"
  "cookingLevel": "basic",     // Optional: "cant-cook", "basic", "intermediate", "chef"
  "location": "home",          // Optional: "home", "work", "outside"
  "mood": ["spicy", "light"],  // Optional: Array of moods
  "maxResults": 3,             // Optional: Default 3
  "excludeMealIds": [],        // Optional: Array of meal IDs to exclude
  "mealType": "lunch"          // Optional: "breakfast", "lunch", "dinner", "snack"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "suggestions": [
      {
        "meal": {
          "id": "jollof-rice-001",
          "name": "Jollof Rice",
          "description": "Classic Nigerian party jollof rice",
          "category": "traditional",
          "estimatedCost": {
            "min": 1500,
            "max": 3000,
            "currency": "NGN"
          },
          "prepTime": 15,
          "cookTime": 45,
          "totalTime": 60,
          "cookingLevel": "intermediate",
          "servings": 4,
          "tags": ["main-meal", "lunch", "dinner", "popular"],
          "spicyLevel": 3,
          "isVegetarian": false,
          "isVegan": false,
          "ingredients": [
            {
              "name": "Rice",
              "quantity": "4 cups",
              "estimatedCost": 800
            }
          ],
          "popularity": 95,
          "rating": 4.8,
          "reviewCount": 1250
        },
        "matchScore": 85,
        "reasoning": [
          "Fits your ₦2,000 budget",
          "Very popular right now"
        ],
        "whereToGet": [
          {
            "type": "market",
            "name": "Local Market",
            "estimatedCost": 1500
          }
        ]
      }
    ],
    "meta": {
      "totalAvailable": 8,
      "filters": {
        "budget": 2000,
        "maxResults": 3
      },
      "timestamp": "2024-10-24T12:00:00.000Z"
    }
  },
  "timestamp": "2024-10-24T12:00:00.000Z"
}
```

---

### 2. Get All Meals

**Endpoint:** `GET /api/meals`

Retrieve all available meals.

**Query Parameters:**
- `q` (optional): Search query for meal name, description, or tags

**Examples:**
```bash
# Get all meals
GET /api/meals

# Search for jollof
GET /api/meals?q=jollof
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "jollof-rice-001",
      "name": "Jollof Rice",
      // ... full meal object
    }
  ],
  "timestamp": "2024-10-24T12:00:00.000Z"
}
```

---

### 3. Get Single Meal

**Endpoint:** `GET /api/meals/:id`

Get detailed information for a specific meal.

**Example:**
```bash
GET /api/meals/jollof-rice-001
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "jollof-rice-001",
    "name": "Jollof Rice",
    // ... full meal object
  },
  "timestamp": "2024-10-24T12:00:00.000Z"
}
```

---

## 🔐 Admin Endpoints

All admin endpoints require authentication header:
```
Authorization: Bearer <ADMIN_SECRET>
```

### 4. Seed Database

**Endpoint:** `POST /api/admin/seed`

Initialize database with sample Nigerian meals. **Warning:** Deletes all existing meals.

**Example:**
```bash
curl -X POST http://localhost:3001/api/admin/seed \
  -H "Authorization: Bearer temp-admin-secret-key-change-in-production"
```

**Response:**
```json
{
  "success": true,
  "data": {
    "count": 8
  },
  "timestamp": "2024-10-24T12:00:00.000Z"
}
```

---

### 5. Admin - Get All Meals

**Endpoint:** `GET /api/admin/meals`

Get all meals (admin view with full details).

**Example:**
```bash
curl http://localhost:3001/api/admin/meals \
  -H "Authorization: Bearer temp-admin-secret-key-change-in-production"
```

---

### 6. Admin - Create Meal

**Endpoint:** `POST /api/admin/meals`

Create a new meal.

**Request Body:**
```json
{
  "name": "Amala and Ewedu",
  "description": "Traditional Yoruba meal",
  "category": "traditional",
  "region": "yoruba",
  "estimatedCost": {
    "min": 1500,
    "max": 3000,
    "currency": "NGN"
  },
  "prepTime": 20,
  "cookTime": 30,
  "totalTime": 50,
  "cookingLevel": "intermediate",
  "servings": 4,
  "tags": ["traditional", "lunch", "dinner", "yoruba"],
  "spicyLevel": 3,
  "isVegetarian": false,
  "isVegan": false,
  "ingredients": [
    {
      "name": "Yam flour",
      "quantity": "2 cups",
      "estimatedCost": 500
    }
  ],
  "popularity": 85
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "traditional-1729771200000",
    // ... full created meal object
  },
  "timestamp": "2024-10-24T12:00:00.000Z"
}
```

---

### 7. Admin - Update Meal

**Endpoint:** `PUT /api/admin/meals`

Update an existing meal.

**Request Body:**
```json
{
  "id": "jollof-rice-001",
  "estimatedCost": {
    "min": 1800,
    "max": 3500,
    "currency": "NGN"
  },
  "popularity": 98
}
```

---

### 8. Admin - Delete Meal

**Endpoint:** `DELETE /api/admin/meals?id=<meal-id>`

Delete a meal by ID.

**Example:**
```bash
curl -X DELETE "http://localhost:3001/api/admin/meals?id=jollof-rice-001" \
  -H "Authorization: Bearer temp-admin-secret-key-change-in-production"
```

**Response:**
```json
{
  "success": true,
  "data": {
    "deleted": true
  },
  "timestamp": "2024-10-24T12:00:00.000Z"
}
```

---

### 9. Admin - Restaurant Management

**Endpoints:**
- `GET /api/admin/restaurants` - Get all restaurants
- `POST /api/admin/restaurants` - Create restaurant
- `PUT /api/admin/restaurants` - Update restaurant
- `DELETE /api/admin/restaurants?id=<id>` - Delete restaurant

**Restaurant Object:**
```json
{
  "name": "Mama Put Restaurant",
  "type": "restaurant",
  "location": {
    "city": "Lagos",
    "state": "Lagos",
    "address": "123 Ikeja Way"
  },
  "phoneNumber": "+234 801 234 5678",
  "hasDelivery": true,
  "deliveryPlatforms": ["jumia-food", "bolt-food"],
  "mealIds": ["jollof-rice-001", "eba-egusi-001"],
  "priceRange": {
    "min": 1000,
    "max": 5000
  },
  "isActive": true
}
```

---

## 📊 Response Formats

### Success Response
```json
{
  "success": true,
  "data": { /* response data */ },
  "timestamp": "2024-10-24T12:00:00.000Z"
}
```

### Error Response
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable error message"
  },
  "timestamp": "2024-10-24T12:00:00.000Z"
}
```

### Error Codes
- `UNAUTHORIZED` - Invalid or missing admin credentials
- `NOT_FOUND` - Resource not found
- `INVALID_BUDGET` - Budget must be positive
- `MISSING_ID` - Required ID parameter missing
- `INTERNAL_ERROR` - Server error

---

## 🔄 Integration Examples

### JavaScript/TypeScript (Fetch)
```typescript
// Get suggestions
const response = await fetch('http://localhost:3001/api/suggestions', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    budget: 2000,
    maxResults: 3,
  }),
});
const data = await response.json();
console.log(data.data.suggestions);
```

### React Native
```typescript
const getMealSuggestions = async (budget: number) => {
  try {
    const response = await fetch('https://your-api.com/api/suggestions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ budget, maxResults: 3 }),
    });
    const result = await response.json();
    return result.data.suggestions;
  } catch (error) {
    console.error('Error:', error);
  }
};
```

### cURL
```bash
# Get suggestions
curl -X POST http://localhost:3001/api/suggestions \
  -H "Content-Type: application/json" \
  -d '{"budget": 2000, "maxResults": 3}'

# Search meals
curl "http://localhost:3001/api/meals?q=jollof"
```

---

## 🚀 Rate Limiting

Currently no rate limiting in development. Production deployment should implement:
- Public endpoints: 100 requests/minute per IP
- Admin endpoints: 20 requests/minute per token

---

## 📱 Mobile App Integration

Perfect for mobile apps! All endpoints return JSON and support CORS.

**Recommended setup:**
1. Use environment variable for API base URL
2. Implement token refresh for admin features
3. Cache meal data locally for offline support
4. Use pagination for large meal lists (coming soon)

---

**Questions?** Check SETUP.md or README.md
