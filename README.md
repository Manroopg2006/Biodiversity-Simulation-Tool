# ForestIQ

AI-powered forest planning and biodiversity visualization tool. Input a tree planting plan, get an AI biodiversity score, explore a living 3D forest, and discover how species depend on each other.

## Features

- **AI Biodiversity Scoring** — Powered by Gemini 2.5 Flash via a Supabase Edge Function
- **Live 3D Forest** — Three.js scene with species-specific tree shapes (conifers, deciduous, shrubs, groundcover) that visually respond to forest health
- **Species Dependency Web** — D3.js force graph showing ecological relationships (pollinator, mycorrhizal, shelter, nutrient, competition)
- **Recommendations** — Plain-English AI suggestions to improve your ecosystem

## Stack

- **Framework** — React 19 + TypeScript
- **Bundler** — Vite
- **Routing** — React Router DOM v7
- **Styling** — Tailwind CSS + Radix UI
- **3D Rendering** — Three.js
- **Data Viz** — D3.js
- **Backend** — Supabase Edge Functions (Deno)
- **AI** — Google Gemini 2.5 Flash
- **Database/Auth** — Supabase

## Project Structure

```
src/
  pages/
    HomePage.tsx          # Landing page
    PlanInputPage.tsx      # Tree species input form
    Visualize.tsx          # 3D forest + analysis results
    DisclaimerPage.tsx     # Educational disclaimer
  components/
    forest/
      ForestScene.tsx      # Three.js 3D forest renderer
      BiodiversityScore.tsx
      DependencyWebChart.tsx
      Reccomendations.tsx
    ui/                    # Radix UI components
  db/
    superbase.ts           # Supabase client
  types/
    types.ts               # Shared TypeScript types

superbase/
  functions/
    analyze-biodiversity/  # Supabase Edge Function (Gemini API call)
```

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Set up environment variables

Create a `.env.local` file in the project root:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 3. Deploy the Edge Function

```bash
npx supabase secrets set GEMINI_API_KEY=your_gemini_api_key --project-ref your_project_ref
npx supabase functions deploy analyze-biodiversity --project-ref your_project_ref --use-api
```

Get a free Gemini API key at [aistudio.google.com](https://aistudio.google.com).

### 4. Run the dev server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).
