# WorldSpin - GitHub Copilot Instructions

## 🧭 Project Overview
WorldSpin is an interactive 3D geography learning application built around exploration and progression. Users interact with a 3D globe to discover countries, mark them as visited, and build a personal journey over time. The application should feel like a guided experience rather than a tool — exploration should be intuitive, rewarding, and visually engaging.

The experience philosophy:
- Exploration first, data second
- Progressive discovery (not overwhelming UI)
- Strong sense of journey and continuity
- Minimal, clean, modern interface

---

## 🛠 Tech Stack
- Framework: Next.js 16 (App Router) + TypeScript
- Styling: Tailwind CSS (glassmorphism aesthetic)
- 3D Rendering: react-globe.gl + Three.js
- State Management: React hooks + localStorage (no external state library)
- UI Components: Fully custom (no UI frameworks)

---

## 📦 Core Data Structures

CountryData represents data fetched from REST Countries API:
interface CountryData {
  code: string;        // ISO3 (e.g. "EGY")
  name: string;
  capital: string;
  region: string;
  subregion: string;
  flag: string;
}

VisitedCountry represents user progress:
interface VisitedCountry {
  code: string;
  visitedAt: Date;
  personalNote?: string;
}

---

## 🧠 Architecture Rules

- Globe rendering and interaction must remain inside `/components/Globe.tsx`
- Local persistence must be handled only through hooks (`/hooks`)
- Utility logic must live inside `/lib`
- UI components must remain modular and reusable
- Avoid duplicating API calls or data transformations
- Use prop-driven architecture instead of shared/global state
- Keep logic and UI clearly separated

---

## ✅ Completed Features (Reference)

### Globe System
Located at `/components/Globe.tsx`
Handles:
- Country selection
- Hover interaction
- Auto rotation
- Visual highlighting (selected / visited / default)

Constraints:
- Do not break rotation logic
- Do not change event behavior
- Only extend functionality when necessary

---

### Visited Countries System
Located at `/hooks/useVisitedCountries.ts`

Handles:
- localStorage persistence
- visited country list
- timestamps

Must always be used for:
- marking visited
- checking visited state
- counting visited countries

---

### Journey Roadmap
Located at `/components/JourneyRoadmap/`

Features:
- Desktop: curved SVG roadmap
- Mobile: vertical timeline

Constraints:
- Styling must NOT change
- Only logic (pagination, slicing, expansion) can be modified
- Must remain visually identical

---

## 🚧 FEATURE 1: Navigation System

### Goal
Allow switching between:
- Explore
- Passport
- Quiz
- Stats

### Implementation

State (in app/page.tsx):
const [view, setView] = useState<'explore' | 'passport' | 'quiz' | 'stats'>('explore');

Conditional rendering:
- Explore → Globe
- Passport → Passport component
- Quiz → Quiz mode
- Stats → Dashboard

### UI Requirements
- Glassmorphism container
- Positioned top-center or bottom
- Horizontal tab layout
- Active tab highlighted
- Smooth transitions

### Accessibility
- Use <nav>
- role="tablist"
- role="tab"
- aria-selected

### Styling Pattern
Container:
bg-white/10 backdrop-blur-md border border-white/20 rounded-xl

Active:
bg-white/20 text-white

Inactive:
text-white/60 hover:text-white/80

---

## 🚧 FEATURE 2: Passport System

### Goal
Create a digital passport that visually represents visited countries as stamps.

### Features
- Passport cover (overview stats)
- Paginated stamp pages (grid)
- Individual country stamps
- Personal notes per country
- Mastery level indicator

### Data Extension
VisitedCountry should support:
- personalNote
- quiz accuracy
- mastery level

### Mastery Levels
- new (no quiz data)
- learning (partial accuracy)
- mastered (high accuracy)

### Components
- PassportModal
- PassportCover
- PassportPages
- PassportStamp

### UI Design
- Vintage passport feel (brown tones optional but fallback to Tailwind defaults if not configured)
- Grid layout (2x2 or 3x3)
- Clickable stamps
- Smooth transitions

### Behavior
- Clicking a stamp opens details
- Notes editable inline or modal
- Notes stored in localStorage

---

## 🚧 FEATURE 3: Quiz System

### Goal
Test user knowledge of visited countries

### Quiz Types
1. Flag → select country name
2. Country → select capital

### Rules
- Only generate from visited countries
- 3 questions per session
- 4 options per question
- Immediate feedback

### Components
/app
  /quiz
    /page.tsx                          # Route component (Composition)

/components
  /Quiz
    /QuizMode.tsx                      # Main orchestrator (Composition)
    /QuizSetup.tsx                     # Quiz configuration screen
    /QuizQuestion.tsx                  # Individual question UI
    /QuizFeedback.tsx                  # Immediate answer feedback
    /QuizResults.tsx                   # Final results screen
    /QuizProgress.tsx                  # Progress bar component
    /QuizOptionButton.tsx              # Reusable option button
    /QuizEmptyState.tsx                # No visited countries state

/lib
  /quiz
    /question-generator.ts             # Generate questions (SRP)
    /quiz-validator.ts                 # Validate answers (SRP)
    /quiz-scorer.ts                    # Calculate scores (SRP)
    /quiz-types.ts                     # Type definitions
    /quiz-config.ts                    # Configuration constants

/hooks
  /useQuizSession.ts                   # Quiz state management
  /useQuizResults.ts                   # Results persistence
  /useQuizTimer.ts                     # Optional timer logic

/types
  /quiz.ts                             # Shared type definitions

### Behavior
- Show progress (Question X/3)
- Highlight correct/incorrect answers
- Auto advance after short delay
- Show final score

### Result Tracking
Store:
- countryCode
- questionType
- correctness
- timestamp

### Mastery Calculation
0% → new  
1–89% → learning  
90%+ → mastered  

---

## 🚧 FEATURE 4: Stats Dashboard

### Goal
Display user progress and insights

/components/Dashboard
  /index.tsx                        # Main dashboard container
  /OverviewCards/
    /index.tsx                      # Section 1 container
    /CountriesCard.tsx
    /QuizAccuracyCard.tsx
    /ContinentsCard.tsx
    /StreakCard.tsx
    /StatCard.tsx                   # Reusable card base
  /QuizPerformance/
    /index.tsx                      # Section 2 container
    /OverallAccuracy.tsx
    /MasteryBreakdown.tsx
    /TypePerformance.tsx
    /RecentQuizHistory.tsx
  /JourneyAnalytics/
    /index.tsx                      # Section 3 container (Journey)
  /EmptyState.tsx                   # No data state

/lib/dashboard
  /dashboard-calculator.ts          # Calculate all stats
  /streak-calculator.ts             # Streak logic

/hooks
  /useDashboardData.ts              # Aggregate all data

### Layout
- Grid for stats
- Split sections for details
- Clean spacing
- Fully responsive

---

## 🎨 Design System

### Base UI
bg-white/10 backdrop-blur-md border border-white/20

### Typography
text-white
text-white/70
text-white/50

### Colors
Green → success  
Red → error  
Yellow → visited  
Blue → selected  

### Rules
- No new design systems
- No heavy UI
- Keep everything minimal and clean

---

## 📦 State Management

Use:
useVisitedCountries()

Provides:
- visited
- visitedCountries
- visitedCount
- markAsVisited
- isVisited

Future:
useQuizResults()

---

## 🧰 Utilities

Date:
- formatDate
- getTimeAgo

Stats:
- calculateCompletion
- getRegionProgress

---

## ⚠️ Critical Rules

DO:
- Use TypeScript strictly
- Handle empty states
- Ensure responsiveness
- Use Tailwind only
- Add accessibility
- Memoize heavy computations

DO NOT:
- Use Math.random in render (hydration issues)
- Use empty image src ("")
- Use any type
- Break Globe logic
- Change JourneyRoadmap styling
- Introduce new state systems
- Write custom CSS

---

## 📁 File Structure

/components
  Navigation.tsx
  /Passport
  /Quiz
  /Dashboard

/hooks
  useVisitedCountries.ts
  useQuizResults.ts

/lib
  utils.ts
  stats.ts
  quiz-generator.ts

---

## 📊 Current Status

Completed:
- Globe
- Country selection
- Visited tracking
- Journey roadmap
- Country card

Pending:
- Navigation
- Passport
- Quiz
- Stats

---

## 🎯 Development Priority

1. Navigation
2. Stats Dashboard
3. Passport
4. Quiz

---

## 💡 UX Principles

- Clarity over complexity
- Progressive disclosure
- Highlight recent actions
- Avoid overwhelming UI
- Keep layouts clean and breathable

---

## 🚀 Final Goal

The application should feel like:
- A guided exploration
- A growing journey
- A personal experience

Not:
- A dashboard
- A data-heavy interface