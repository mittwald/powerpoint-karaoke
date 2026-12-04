# PowerPoint Karaoke Web App

## Overview
A web application that generates humorous PowerPoint karaoke presentations from three user-provided keywords. Uses OpenAI's LLM to create subtly funny presentation titles and Unsplash for random stock photos.

## Features
- Keyword input interface (3 keywords)
- Language selector (English/German, plus the Plattdeutsch, Bairisch, Ruhrpott-Deutsch and Scottish dialect variants)
- Difficulty selector (Easy/Medium/Hard) - controls narrative coherence
- **Loading screen with humorous messages**: Entertaining overlay during presentation generation
- AI-generated presentation titles and content using OpenAI
- Full-screen presentation mode
- Mix of photo slides (from Unsplash), text slides, quote slides, graph slides, and bio slide
- Manual navigation controls (previous, next, exit)
- Soft dissolve transition between slides (disabled with reduced-motion preference)
- **Presentation timer**: configurable presentation time (default 10 min) with total and per-slide remaining time; escalates visually towards the end (red and pulsing from 30 s); overtime escalates in four levels (glitching digits, snarky messages, heartbeat vignette, Comic Sans, seasick slides, roaming timer) while skulls and other debris rain down, from a single skull to a full downpour after one minute
- **Auto-advance** (optional): after the title slide, slides advance on their own so the closing slide is reached when time is up
- **Technical difficulties** (optional): while the presentation runs, random fake problems hit the slide every 20-50 s for 3-5 s (no signal, upside-down, spinning, video glitch, blue screen, keystone, dying lamp, buffering, leaked speaker notes, …), announced by a countdown pill above the slide counter; on easy absurdity level, the pill warns 3 s before each difficulty starts
- Keyboard shortcuts (arrow keys, space, escape)
- **Persistent presentations**: All generated presentations are saved to database
- **Shareable links**: Each presentation gets a unique URL that can be shared
- Thank you slide at the end

## Tech Stack
- **Frontend**: React 19, TypeScript, mittwald Flow (`@mittwald/flow-react-components`) with react-hook-form, CSS modules, Wouter (routing), TanStack Query
- **Backend**: Express.js, Node.js, Drizzle ORM
- **Database**: PostgreSQL (standard client - compatible with any PostgreSQL database)
- **APIs**: OpenAI (gpt-oss-120b via mittwald AI hosting), Unsplash

## Architecture
- **Database-backed persistence**: All presentations are saved to PostgreSQL
- **Shareable presentations**: Each presentation has a unique UUID-based URL
- **Frontend**: React SPA with client-side routing and presentation display
- **Backend**: API layer for OpenAI integration, photo fetching, and database operations

## Environment Variables
- `OPENAI_API_KEY`: Required for AI-generated titles and slide text
- `OPENAI_API_BASE_URL`: Optional - Override the OpenAI API base URL (default: mittwald AI hosting)
- `OPENAI_MODEL`: Optional - Override the default model (default: gpt-oss-120b)
- `DATABASE_URL`: PostgreSQL connection string (auto-configured)
- `UNSPLASH_ACCESS_KEY`: Unsplash API key for photo fetching
- `SESSION_SECRET`: Already configured

### OpenAI-Compatible APIs
The app supports any OpenAI-compatible API by setting the base URL:
- Set `OPENAI_API_BASE_URL` to point to your API endpoint
- Set `OPENAI_MODEL` to specify which model to use
- Example: Azure OpenAI, LocalAI, or any other compatible service

## Project Structure
```
client/
  src/
    components/
      FocusTaskLayout.tsx - App shell (Flow "Focus Task" template): mittwald + title lockup, content card, footer
      Footer.tsx - Two-row footer (credits, legal links); plain links on purpose, see comment in file
      KeywordForm.tsx - Flow form for keywords, presenter, difficulty, language, slide count; error modal
      GeneratingModal.tsx - Blocking modal with spinner and rotating humorous messages
      PresentationSlide.tsx - Individual slide renderer
      PresentationControls.tsx - Navigation controls
      PresentationTimer.tsx - Remaining-time display (total + per slide) with escalation stages
      OvertimeChaos.tsx - Full-screen overtime effects (debris rain, heartbeat vignette)
      TechnicalDifficulties.tsx - Technical difficulty effects (slide wrapper, overlays, status pill)
      slides/
        SlideFrame.tsx - Shared black slide frame with mittwald logo
        slides.module.css - Presentation-scale slide styling
        TitleSlide.tsx - Title slide with branding
        BioSlide.tsx - Presenter biography slide
        PhotoSlide.tsx - Photo slides with Unsplash attribution
        TextSlide.tsx - Text statement slides
        QuoteSlide.tsx - Fake expert quote slides
        GraphSlide.tsx - Bar chart slides (Flow CartesianChart)
    pages/
      Home.tsx - Keyword input form
      Presentation.tsx - Full-screen presentation viewer (loads from database, forces Flow dark theme)
      NotFound.tsx - 404 page
    hooks/
      usePresentationTimer.ts - Presentation clock, per-slide budgets, auto-advance
      useTechnicalDifficulties.ts - Random scheduling of technical difficulties
    lib/
      playbackSettings.ts - Playback settings (minutes, auto-advance, technical difficulties) as URL query parameters
      overtime.ts - Overtime levels, rain density and snarky messages
      technicalDifficulties.ts - List of technical difficulties and timing ranges
server/
  lib/
    openai.ts - OpenAI integration for narrative generation
    unsplash.ts - Unsplash photo fetching with duplicate prevention
  db.ts - Database connection (Drizzle + postgres)
  storage.ts - Database operations (create/get presentations)
  routes.ts - API endpoints
shared/
  schema.ts - TypeScript types, Zod schemas, and Drizzle database schema
```

## API Endpoints
- `POST /api/generate-presentation` - Generate and save presentation
  - Input: `{ keyword1, keyword2, keyword3, presenterName, difficulty, language }`
  - Output: `{ id, title, keywords, slides[] }`
  - Saves presentation to database with unique UUID
- `GET /api/presentations/:id` - Retrieve saved presentation by ID
  - Output: `{ id, title, keywords, difficulty, slides[] }`

## User Flow
1. User enters 1-3 keywords, presenter name, difficulty level, language, slide count, presentation time, auto-advance and technical difficulties
2. Clicks "Generate Presentation"
3. **Loading screen appears** with animated spinner and rotating humorous messages
4. Backend uses OpenAI to generate complete presentation structure with coherent narrative
5. Backend fetches photos from Unsplash (with duplicate prevention)
6. Backend saves presentation to database with unique UUID
7. User is redirected to `/presentation/{id}` (loading screen disappears)
8. Presentation loads from database and displays in full-screen mode
9. User can navigate manually or use keyboard shortcuts
10. **Shareable**: User can copy URL to share presentation with anyone
11. Presentations persist indefinitely in database
12. **Error handling**: If generation fails, the loading modal closes, form data is preserved, and an error modal offers "Try again"

## Development Notes
- **Narrative Generation**: LLM creates entire 13-slide story structure at once for coherence
- **Difficulty Levels**: 
  - Easy: Professional, coherent narrative
  - Medium: Moderately absurd, entertaining
  - Hard: Completely ridiculous, chaotic
- **Dark Mode Aesthetic**: All content slides use black backgrounds with white text
- **mittwald Branding**: Logo appears on all content slides (top-right corner)
- **Duplicate Prevention**: Photo IDs tracked to ensure unique images across presentation
- **Database Migrations**: 
  - Development: Use `npm run db:push` to sync schema changes
  - Production: SQL migrations in `/migrations` folder run automatically at startup
  - Migrations are idempotent and tracked in `drizzle.__drizzle_migrations` table

## Production Deployment
- **Database**: Connects to standard PostgreSQL on port 5432 (not Neon WebSocket)
- **Migrations**: Automatically run when container starts (fail-fast if errors occur)
- **Docker Build**: `docker build -t powerpoint-karaoke .`
- **Docker Run**: Requires DATABASE_URL pointing to PostgreSQL database
  ```bash
  docker run -p 5000:5000 \
    -e DATABASE_URL=postgresql://user:pass@host:5432/db \
    -e OPENAI_API_KEY=xxx \
    -e UNSPLASH_ACCESS_KEY=xxx \
    powerpoint-karaoke
  ```

## UI with Flow

Before you build or change UI with Flow:

1. Read the USAGE.md of the Flow package listed in package.json:
   - `@mittwald/flow-react-components` (application):
     node_modules/@mittwald/flow-react-components/USAGE.md
   - `@mittwald/flow-remote-react-components` (mStudio extension):
     node_modules/@mittwald/flow-remote-react-components/USAGE.md. In that
     case, always import from this package, even if the documentation's
     examples show `@mittwald/flow-react-components`.
   - `@mittwald/flow-remote-vue-components` (mStudio extension in Vue, beta):
     node_modules/@mittwald/flow-remote-vue-components/USAGE.md.
2. Read https://flow.mittwald.de/llms.txt and open the page linked there
   before you decide on a component, a layout or a piece of UI copy. Do not
   answer from memory.
3. If you are building a new app, page or flow, first pick the matching
   template from the "Templates" section in llms.txt: first the app shell,
   then the page template, then overlays and building blocks. Start from the
   template's example code. Only deviate from it if a different layout is
   explicitly requested – even for quick prototypes.
