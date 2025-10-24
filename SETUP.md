# MealAI HQ - Setup Guide

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Setup
The `.env.local` file is already configured with your MongoDB Atlas credentials:
```
MONGODB_URI=mongodb+srv://iyorop:wlTSZz4ihoSWbeSH@mealhq.xoftoyu.mongodb.net/mealai-hq
ADMIN_SECRET=temp-admin-secret-key-change-in-production
```

### 3. Start Development Server
```bash
npm run dev
```

Access the app at: **http://localhost:3001**

---

## 📊 Seeding the Database

### Option 1: Via Admin Dashboard (Recommended)

1. Go to **http://localhost:3001/admin**
2. Login with admin token: `temp-admin-secret-key-change-in-production`
3. Navigate to "Database Setup" tab
4. Click "Seed Database with Sample Meals"
5. Confirm the action

This will populate your MongoDB with 8 Nigerian meals.

### Option 2: Via API (For Automation)

```bash
curl -X POST http://localhost:3001/api/admin/seed \
  -H "Authorization: Bearer temp-admin-secret-key-change-in-production"
```

---

## 🔐 Admin Dashboard

**URL:** http://localhost:3001/admin

**Login Token:** `temp-admin-secret-key-change-in-production`

### Features:
- ✅ View all meals in database
- ✅ Delete meals
- ✅ Seed database with sample data
- ✅ View restaurants (coming soon: full CRUD)
- 🚧 Add/Edit meals (UI coming soon)
- 🚧 Add/Edit restaurants (UI coming soon)

---

## 🔌 API Endpoints

### Public Endpoints

#### POST `/api/suggestions`
Get meal suggestions based on budget and preferences

**Request:**
```json
{
  "budget": 2000,
  "timeAvailable": "15-30",
  "cookingLevel": "basic",
  "maxResults": 3
}
```

#### GET `/api/meals`
Get all meals (or search with `?q=jollof`)

#### GET `/api/meals/:id`
Get single meal by ID

### Admin Endpoints
All require `Authorization: Bearer <ADMIN_SECRET>` header

#### POST `/api/admin/seed`
Seed database with sample meals

#### GET `/api/admin/meals`
Get all meals (admin view)

#### POST `/api/admin/meals`
Create new meal

#### PUT `/api/admin/meals`
Update existing meal

#### DELETE `/api/admin/meals?id=<meal-id>`
Delete meal by ID

#### GET `/api/admin/restaurants`
Get all restaurants

#### POST `/api/admin/restaurants`
Create new restaurant

---

## 📱 Testing the App

### 1. User Flow
1. Visit http://localhost:3001
2. Enter budget (e.g., ₦2000)
3. Click "I'm Hungry! 🍴"
4. View 3 personalized meal suggestions

### 2. Admin Flow
1. Visit http://localhost:3001/admin
2. Login with token
3. Seed database (if empty)
4. View/manage meals
5. View restaurants

---

## 🗄️ Database Structure

### Collections

**meals**
- Stores all Nigerian meals with ingredients, pricing, tags, etc.
- Indexed by: name, category, cost, popularity

**restaurants** (optional)
- Stores restaurant/vendor information
- Links to meals via `mealIds` array

---

## 🔧 Troubleshooting

### Database Connection Issues

Test MongoDB connection:
```bash
node test-mongodb.js
```

### Port Conflicts

If port 3001 is in use, Next.js will automatically use the next available port. Check terminal output for the actual port.

### "No meals found"

This means the database is empty. Use the admin dashboard to seed it with sample data.

---

## 🎨 Customization

### Change Admin Token
Update in `.env.local`:
```
ADMIN_SECRET=your-new-secret-token
```

### Add More Meals
Use the admin API or edit `src/lib/meals-db.ts` and re-seed.

---

## 📦 Production Deployment

### Environment Variables Required:
- `MONGODB_URI` - Your MongoDB connection string
- `ADMIN_SECRET` - Secure admin token
- `NEXT_PUBLIC_API_URL` - Your production API URL

### Recommended Platforms:
- **Vercel** (easiest for Next.js)
- **Railway**
- **Render**

---

## 🚧 Roadmap

### Immediate Next Steps:
- [ ] Complete admin meal form (add/edit UI)
- [ ] Complete restaurant CRUD
- [ ] Add image upload for meals
- [ ] User authentication
- [ ] Meal history tracking

### Future Features:
- [ ] Mobile app (React Native)
- [ ] WhatsApp bot integration
- [ ] Multi-language support
- [ ] Vendor partnerships
- [ ] Shopping list generation

---

## 💡 Tips

1. **First time setup?** Seed the database first before testing suggestions
2. **Making changes?** Next.js hot-reloads automatically
3. **API testing?** Use Postman or curl with the endpoints above
4. **Mobile testing?** Access via your local network IP (shown in terminal)

---

**Need help?** Check the main README.md or create an issue on GitHub.
