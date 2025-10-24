# MealAI HQ 🍛

**Answer the age-old Nigerian question: "Wetin I wan chop?"**

MealAI HQ is an intelligent meal decision assistant that helps Nigerians decide what to eat based on budget, time, cooking ability, and personal preferences.

## 🎯 Problem Statement

Every day, millions of Nigerians face decision fatigue around meals - we're hungry but have no idea what to eat, leading to:
- Wasted time thinking about meals
- Repetitive eating habits
- Expensive impulse food decisions
- Meal planning stress

## ✨ Features

### Current (MVP)
- **Instant Meal Suggestions** - Get 3 personalized meal recommendations
- **Budget-Aware** - Filter meals by your available budget (₦)
- **Time-Context Detection** - Automatically suggests breakfast, lunch, or dinner based on current time
- **Nigerian Cuisine Focus** - Traditional, street food, quick fixes, and continental options
- **Detailed Meal Info** - Cost estimates, cooking time, spicy level, ingredients

### Coming Soon
- User profiles and preferences
- Meal history tracking
- Location-based vendor suggestions
- Shopping list generation
- Recipe instructions with videos
- Multi-language support (Pidgin, Yoruba, Igbo, Hausa)
- WhatsApp integration
- Mobile app (React Native)

## 🚀 Tech Stack

- **Frontend**: Next.js 16, React 19, TypeScript
- **Styling**: Tailwind CSS 4
- **API**: Next.js API Routes (RESTful)
- **Database**: Mock data (will migrate to PostgreSQL/MongoDB)

## 📦 Installation

```bash
# Clone the repository
git clone <repo-url>
cd MealAI-HQ

# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

## 🔌 API Endpoints

### POST `/api/suggestions`
Get personalized meal suggestions

**Request Body:**
```json
{
  "budget": 2000,
  "timeAvailable": "15-30",
  "cookingLevel": "basic",
  "maxResults": 3
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "suggestions": [
      {
        "meal": { /* Meal object */ },
        "matchScore": 85,
        "reasoning": ["Fits your ₦2,000 budget", "Quick to prepare"]
      }
    ],
    "meta": {
      "totalAvailable": 15,
      "timestamp": "2024-01-01T12:00:00Z"
    }
  }
}
```

### GET `/api/meals`
Get all meals or search

**Query Parameters:**
- `q` (optional) - Search query

### GET `/api/meals/:id`
Get single meal by ID

## 🎨 Design Principles

1. **Mobile-First** - Most Nigerians access the internet via mobile
2. **Fast & Lightweight** - Works on slower connections
3. **Localized** - Nigerian context, language, and culture
4. **Budget-Conscious** - Price transparency and affordability
5. **Simple UX** - One-tap to get suggestions

## 📊 Meal Database

Currently includes 8 popular Nigerian meals:
- Jollof Rice
- Indomie Special
- Eba & Egusi Soup
- Akara (Bean Cakes)
- Fried Rice
- Bread & Eggs
- Suya
- Garri & Groundnut

More meals being added continuously!

## 🤝 Contributing

We welcome contributions! Areas we need help:
- Adding more Nigerian meals to the database
- Regional cuisine specialties
- Vendor partnership integrations
- Mobile app development
- Translation (Pidgin, Yoruba, Igbo, Hausa)

## 📝 License

MIT

## 🙏 Acknowledgments

Built for Nigerians, by Nigerians. Solving real daily problems.

---

**MealAI HQ** - No more "I don't know what to eat" 🎯
