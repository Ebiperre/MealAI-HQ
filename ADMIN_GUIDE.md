# Admin Dashboard Guide

## 🔐 Accessing the Admin Panel

1. **URL:** http://localhost:3001/admin
2. **Admin Token:** `temp-admin-secret-key-change-in-production`

> ⚠️ **Security Note:** Change this token in production! Update in `.env.local`

---

## 📋 Getting Started

### First Time Setup

1. **Access admin panel** at `/admin`
2. **Login** with admin token
3. **Navigate to "Database Setup"** tab
4. **Click "Seed Database"** to populate with 8 sample Nigerian meals
5. **Go to "Meals"** tab to view all meals

---

## 🍽️ Managing Meals

### View All Meals

The **Meals** tab shows:
- Meal name and description
- Category (traditional, quick-fix, street-food, etc.)
- Price range in Naira
- Preparation time
- Edit and Delete buttons

### Add New Meal

Click **"+ Add New Meal"** button (coming soon - UI in development)

For now, use the API:
```bash
curl -X POST http://localhost:3001/api/admin/meals \
  -H "Authorization: Bearer temp-admin-secret-key-change-in-production" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Pounded Yam and Egusi",
    "description": "Traditional Nigerian swallow with egusi soup",
    "category": "traditional",
    "estimatedCost": {"min": 2500, "max": 5000, "currency": "NGN"},
    "prepTime": 30,
    "cookTime": 45,
    "totalTime": 75,
    "cookingLevel": "intermediate",
    "servings": 4,
    "tags": ["traditional", "dinner", "heavy"],
    "spicyLevel": 4,
    "isVegetarian": false,
    "isVegan": false,
    "ingredients": [
      {"name": "Yam tuber", "quantity": "1 medium", "estimatedCost": 1500},
      {"name": "Egusi", "quantity": "2 cups", "estimatedCost": 800},
      {"name": "Assorted meat", "quantity": "½ kg", "estimatedCost": 1500}
    ],
    "popularity": 85
  }'
```

### Edit Meal Prices

To update meal prices (common task):

```bash
curl -X PUT http://localhost:3001/api/admin/meals \
  -H "Authorization: Bearer temp-admin-secret-key-change-in-production" \
  -H "Content-Type: application/json" \
  -d '{
    "id": "jollof-rice-001",
    "estimatedCost": {"min": 1800, "max": 3500, "currency": "NGN"}
  }'
```

### Delete Meal

Click the **Delete** button on any meal card, or use API:

```bash
curl -X DELETE "http://localhost:3001/api/admin/meals?id=jollof-rice-001" \
  -H "Authorization: Bearer temp-admin-secret-key-change-in-production"
```

---

## 🏪 Managing Restaurants

### Add Restaurant

```bash
curl -X POST http://localhost:3001/api/admin/restaurants \
  -H "Authorization: Bearer temp-admin-secret-key-change-in-production" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Mama Put Lagos",
    "description": "Authentic Nigerian home-style cooking",
    "type": "restaurant",
    "location": {
      "city": "Lagos",
      "state": "Lagos",
      "address": "123 Herbert Macaulay Way, Yaba"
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
  }'
```

### Link Restaurants to Meals

When creating/updating a restaurant, include the `mealIds` array with meal IDs they offer.

---

## 🗄️ Database Management

### Seed Database

**Purpose:** Populate empty database with 8 sample Nigerian meals

**When to use:**
- First time setup
- After database reset
- Testing with sample data

**Steps:**
1. Go to "Database Setup" tab
2. Click "Seed Database with Sample Meals"
3. Confirm the action (⚠️ This deletes existing meals)

**Included Meals:**
- Jollof Rice
- Indomie Special
- Eba and Egusi Soup
- Akara (Bean Cakes)
- Nigerian Fried Rice
- Bread and Scrambled Eggs
- Suya
- Garri and Groundnut

### Check Database Status

MongoDB Atlas Dashboard: https://cloud.mongodb.com/

**Connection String:**
```
mongodb+srv://iyorop:wlTSZz4ihoSWbeSH@mealhq.xoftoyu.mongodb.net/mealai-hq
```

---

## 📊 Common Admin Tasks

### 1. Update Food Prices Weekly

Create a script or manually update via API:

```javascript
const meals = [
  { id: 'jollof-rice-001', min: 1800, max: 3500 },
  { id: 'eba-egusi-001', min: 2200, max: 4500 },
  // ... more meals
];

for (const meal of meals) {
  await fetch('http://localhost:3001/api/admin/meals', {
    method: 'PUT',
    headers: {
      'Authorization': 'Bearer temp-admin-secret-key-change-in-production',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      id: meal.id,
      estimatedCost: { min: meal.min, max: meal.max, currency: 'NGN' }
    }),
  });
}
```

### 2. Add Seasonal Meals

When a new season arrives (e.g., December party season):

1. Create meals via API with seasonal tags
2. Set high popularity scores
3. Add relevant ingredients

Example:
```json
{
  "name": "Christmas Jollof Rice Special",
  "tags": ["party", "christmas", "special", "december"],
  "popularity": 95
}
```

### 3. Bulk Import Restaurants

Prepare a JSON file with restaurants:

```javascript
const restaurants = require('./restaurants.json');

for (const restaurant of restaurants) {
  await fetch('http://localhost:3001/api/admin/restaurants', {
    method: 'POST',
    headers: {
      'Authorization': 'Bearer temp-admin-secret-key-change-in-production',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(restaurant),
  });
}
```

---

## 🔍 Monitoring

### Check What Users Are Searching

(Coming soon: Analytics dashboard)

For now, check server logs in terminal for:
```
POST /api/suggestions 200
```

### Most Popular Meals

Sort by `popularity` field in Meals tab (auto-sorted)

---

## 🚨 Troubleshooting

### "Unauthorized" Error

- Check admin token matches `.env.local`
- Clear browser cache/localStorage
- Re-login to admin panel

### "No meals found"

- Database is empty - use "Seed Database"
- Check MongoDB Atlas connection

### Changes Not Reflecting

- Hard refresh browser (Cmd/Ctrl + Shift + R)
- Check API response in Network tab
- Verify MongoDB connection

---

## 📱 Mobile App Admin Features

When building mobile admin app, implement:

1. **Secure token storage** (encrypted)
2. **Offline meal creation** (sync when online)
3. **Image upload** for meal photos
4. **Barcode scanning** for ingredient prices
5. **Voice input** for descriptions

---

## 🔒 Security Best Practices

### Production Checklist

- [ ] Change `ADMIN_SECRET` to strong random token
- [ ] Implement proper authentication (JWT, OAuth)
- [ ] Add rate limiting
- [ ] Enable CORS only for trusted domains
- [ ] Use HTTPS only
- [ ] Implement admin user roles
- [ ] Add audit logs for all admin actions
- [ ] Set up database backups

### Environment Variables

Production `.env`:
```bash
MONGODB_URI=mongodb+srv://...
ADMIN_SECRET=<strong-random-token-here>
NEXT_PUBLIC_API_URL=https://your-domain.com/api
NODE_ENV=production
```

---

## 📈 Future Admin Features

Coming soon:
- [ ] Meal edit form UI
- [ ] Image upload for meals
- [ ] Analytics dashboard
- [ ] User management
- [ ] Restaurant approval workflow
- [ ] Bulk operations
- [ ] Export/Import CSV
- [ ] Meal scheduling (featured meals)
- [ ] Price history tracking

---

## 💡 Tips

1. **Regular Price Updates:** Set a weekly reminder to update prices
2. **Seasonal Content:** Add seasonal meals during holidays
3. **Monitor Popularity:** Adjust popularity based on actual usage
4. **Tag Consistently:** Use consistent tags for better filtering
5. **Test Before Deploy:** Always test meal suggestions after changes

---

**Need help?** Check API.md for endpoint details or SETUP.md for configuration.
