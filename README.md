# CoreFlow

CoreFlow builds workouts from your training goal, available equipment, focus areas, and session length. It tracks completed workouts and personal records over time.

## Features

- 🏋️ Rule-based workout planning
- 📊 Progress Tracking
- 💳 Subscription Management
- 📱 Responsive Design
- 🔒 User Authentication
- 📈 Analytics Dashboard

## Tech Stack

- **Frontend:**
  - Next.js 15 (App Router)
  - TypeScript
  - Tailwind CSS
  - React Query

- **Backend:**
  - Next.js API Routes
  - Prisma ORM
  - PostgreSQL

- **Authentication & Payments:**
  - NextAuth.js
  - Stripe

## Getting Started

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up environment variables:
   ```bash
   cp .env.example .env.local
   ```
4. Initialize the database:
   ```bash
   npx prisma generate
   npx prisma db push
   ```
5. Run the development server:
   ```bash
   npm run dev
   ```

## Environment Variables

Create a `.env.local` file with the following variables:

```env
DATABASE_URL="postgresql://..."
NEXTAUTH_SECRET="your-secret"
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_PUBLISHABLE_KEY="pk_test_..."
```

## Project Structure

```
src/
├── app/                 # App router pages
├── components/          # Reusable components
├── lib/                 # Utility functions
├── types/              # TypeScript types
└── styles/             # Global styles
```

## API Routes

- `POST /api/workouts/generate` - Build a workout using exercise filters and goal-specific rules for sets and reps
- `GET /api/progress` - View progress over time
- `GET/POST /api/subscription` - Handle subscription management

## License

[MIT](LICENSE)
