# Recipe Collector — Midnight Kitchen

A dark, editorial digital cookbook for saving recipes worth remembering. Midnight Kitchen pairs a cinematic recipe gallery with practical tools for organizing, cooking, and sharing a personal collection.

## Features

- Midnight Kitchen dashboard with a featured recipe, recent additions, and live collection counts.
- Eight starter recipes, each with a photo, ingredients, method, tags, timing, servings, and difficulty.
- Create, edit, view, print, favourite, and delete recipes.
- Search across recipe titles, descriptions, categories, tags, and ingredients.
- Combined category, difficulty, and cooking-time filters; sort by newest, name, or total time; grid and list layouts.
- Personal collections with create, rename, delete, and recipe membership controls.
- Built-in and custom recipe categories with create, rename, delete, recipe counts, and category assignment.
- Category browser and dedicated favourites page.
- Ingredient and cooking checklists, scalable ingredient quantities, and responsive print layout.
- JSON export/import, theme preference, clear data, and sample reset.
- LocalStorage persistence by default. Optional Supabase anonymous auth, database sync, and image uploads.

## Requirements

- Node.js 18 or newer
- npm

## Install and run

From this directory:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. Verify types and build a production bundle with:

```bash
npm run typecheck
npm run build
npm run preview
```

## Storage modes

### LocalStorage (default)

If Supabase credentials are not configured, the app stores the complete cookbook in browser LocalStorage. The eight starter recipes are added the first time the app opens. Data remains on that browser and origin; use **Settings → Export JSON** to make a portable backup.

Uploaded images are stored as data URLs in this mode and are limited to 2 MB to reduce LocalStorage quota errors. Use image URLs if you want to keep the browser storage footprint small. Supabase image uploads support files up to 5 MB.

### Supabase (optional)

1. Create a Supabase project and enable **Anonymous Sign-Ins** under Authentication settings.
2. Run [`supabase/schema.sql`](./supabase/schema.sql) in the Supabase SQL editor. It creates a row-per-user JSONB cookbook table with row-level security and a public recipe-image bucket restricted to authenticated uploads under each user's folder.
3. Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from the project's API settings.
4. Restart the Vite server.

The Supabase anon/publishable key is intended for browser use and protected by RLS; never put a service-role key in a `VITE_` variable. The app creates an anonymous Supabase session when needed. Clearing browser site data can remove that anonymous session and make its account inaccessible, so export a JSON backup before clearing site data. Supabase mode requires network access and a configured project; without credentials the app remains fully usable in LocalStorage mode.

## Project structure

```text
src/
  components/RecipeCard.tsx   Reusable recipe cards and actions
  components/RecipeForm.tsx   Validated recipe editor and image upload
  data/sampleRecipes.ts       Eight starter recipes
  hooks/useCookbook.ts        Cookbook state and persistence actions
  services/storage.ts         LocalStorage/Supabase storage abstraction
  types.ts                    Shared TypeScript domain types
  App.tsx                     Routes, page layouts, and recipe workflows
  main.tsx                    React entry point
  styles.css                  Midnight Kitchen design system and responsive layouts
supabase/schema.sql           Database, RLS, and image-bucket setup
```

## Technology

React 18, TypeScript, Vite, Tailwind CSS, React Router, Framer Motion, Lucide React, Supabase JS, and browser LocalStorage.

## Screenshots

- **Dashboard:** _Screenshot placeholder — add a current dashboard capture here._
- **Recipe collection:** _Screenshot placeholder — add the collection gallery capture here._
- **Recipe details:** _Screenshot placeholder — add a recipe detail capture here._

## Future improvements

- Add optional cloud sync accounts and shared cookbooks.
- Add meal planning and a weekly shopping list.
- Add automated accessibility and browser interaction tests.
