# PRD: Localhost Manager for Creatives

## Introduction

A visually stunning web-based dashboard for managing local development servers. Designed for creatives who want to see what's running on their localhost without touching the terminal. Users can view active ports, customize project appearances with names and colors, launch apps in browser, and start/stop/kill processes—all from an elegant visual interface.

This PRD follows established patterns from Frontend, Styling, State, API, and Visual skills to ensure consistency and best practices.

---

## Goals

- Provide a visual overview of all services running on localhost ports
- Allow users to customize how each project appears (name, color)
- Enable quick actions: launch in browser, stop, kill processes
- Create a beautiful, creative-friendly interface with dark theme
- Eliminate the need to remember port numbers or use terminal commands

---

## Tech Stack & Architecture

### Stack (per Skills)
| Layer | Technology | Skill Reference |
|-------|-----------|-----------------|
| Framework | Next.js 14+ App Router | Frontend |
| Styling | Tailwind CSS 4 + CSS Variables | Styling |
| State | Zustand (persist middleware) | State |
| Server Data | TanStack Query | State |
| Validation | Zod | API |
| Components | Server Components default, Client when needed | Frontend |

### Design System (per Visual/Styling Skills)
```typescript
// Color palette - semantic tokens
colors: {
  background: "#0a0a0f",      // Deep dark
  foreground: "#fafafa",      // Light text
  card: "#12121a",            // Card surfaces
  "card-hover": "#1a1a24",    // Card hover
  primary: "#8b5cf6",         // Purple accent
  secondary: "#06b6d4",       // Cyan accent
  accent: "#f59e0b",          // Amber for warnings
  muted: "#71717a",           // Muted text
  border: "#27272a",          // Borders
  destructive: "#ef4444",     // Kill/danger actions
  success: "#22c55e",         // Running status
}

// Typography
fonts: {
  heading: "Inter, system-ui, sans-serif",
  mono: "JetBrains Mono, monospace"  // Port numbers
}
```

---

## User Stories

### US-001: Initialize Next.js project with Tailwind CSS
**Description:** As a developer, I need the project scaffolded with proper configuration so I can build the application following skill patterns.

**Acceptance Criteria:**
- [x] Next.js 14+ project created with App Router (`app/` directory)
- [x] Tailwind CSS 4 configured with CSS variables for theming
- [x] Dark theme as default with semantic color tokens (per Styling skill)
- [x] `cn()` utility created in `lib/utils.ts` for conditional classes
- [x] Base layout component with dark background (`bg-background text-foreground`)
- [x] Project runs on port 4000 (to avoid conflicts with monitored ports)
- [x] Typecheck passes

---

### US-002: Create port scanning utility
**Description:** As a user, I want the app to detect what ports are in use so I can see my running services.

**Acceptance Criteria:**
- [x] Utility function in `lib/ports.ts` scans common dev ports
- [x] Scans ports: 3000-3010, 4000-4010, 5000-5010, 5173, 5174, 8000, 8080, 8888
- [x] Returns typed array with Zod schema validation (per API skill):
  ```typescript
  const PortInfoSchema = z.object({
    port: z.number(),
    pid: z.number(),
    process: z.string(),
    command: z.string().optional(),
  })
  ```
- [x] Works on macOS using `lsof -i -P -n | grep LISTEN`
- [x] Handles errors gracefully (permission issues, etc.)
- [x] Typecheck passes

---

### US-003: Create API endpoint for port data
**Description:** As a frontend, I need an API to fetch current port/process data following API skill patterns.

**Acceptance Criteria:**
- [ ] GET `/api/ports` route handler in `app/api/ports/route.ts`
- [ ] Returns JSON array of active ports with proper types
- [ ] Uses Zod for response validation (per API skill)
- [ ] Proper error handling with correct status codes:
  - 200: Success with port data
  - 500: Server error with message
- [ ] Response time under 2 seconds
- [ ] Typecheck passes

---

### US-004: Create Zustand store for UI state
**Description:** As a developer, I need global state management for UI preferences following State skill patterns.

**Acceptance Criteria:**
- [ ] Store in `lib/stores/ui-store.ts` using Zustand
- [ ] Persisted to localStorage using `persist` middleware (per State skill)
- [ ] State shape:
  ```typescript
  interface UIState {
    favorites: number[]  // favorited port numbers
    projectSettings: Record<number, { name?: string; color?: string }>
    toggleFavorite: (port: number) => void
    setProjectSetting: (port: number, settings: { name?: string; color?: string }) => void
  }
  ```
- [ ] Selectors for specific values to prevent unnecessary re-renders
- [ ] Typecheck passes

---

### US-005: Design and build main dashboard layout
**Description:** As a user, I want a beautiful dashboard that feels premium and creative.

**Acceptance Criteria:**
- [ ] Server Component for layout (`app/page.tsx`) - per Frontend skill
- [ ] Full-screen dark theme with gradient background using semantic tokens
- [ ] Header with app title "Localhost" in monospace font
- [ ] Main content area with CSS grid for service cards
- [ ] Uses `cn()` for all conditional classes (per Styling skill)
- [ ] No hardcoded colors - only semantic tokens (`bg-background`, `text-foreground`)
- [ ] Empty state component when no services running
- [ ] Responsive layout using Tailwind breakpoints (`md:`, `lg:`)
- [ ] Typecheck passes
- [ ] Verify changes work in browser

---

### US-006: Build service card component
**Description:** As a user, I want each running service displayed as a visual card so I can see status at a glance.

**Acceptance Criteria:**
- [ ] Client Component `components/service-card.tsx` (needs hover state)
- [ ] Props typed and validated:
  ```typescript
  interface ServiceCardProps {
    port: number
    process: string
    pid: number
    customName?: string
    customColor?: string
    className?: string
  }
  ```
- [ ] Card uses semantic tokens: `bg-card`, `border-border`, `rounded-lg`
- [ ] Port number displayed large in monospace font
- [ ] Colored left border/accent (customizable, default based on port)
- [ ] Subtle glow effect using `shadow-lg` and color opacity
- [ ] Hover state with `transition-all` and slight scale: `hover:scale-[1.02]`
- [ ] Status indicator dot using `bg-success` (green)
- [ ] Uses `cn()` for all conditional styling
- [ ] Typecheck passes
- [ ] Verify changes work in browser

---

### US-007: Fetch and display ports with TanStack Query
**Description:** As a user, I want to see all my running services with automatic refresh.

**Acceptance Criteria:**
- [ ] TanStack Query setup in `lib/providers.tsx` (per State skill)
- [ ] Client Component wrapper for query provider
- [ ] Custom hook `usePortsQuery()` in `lib/hooks/use-ports.ts`:
  ```typescript
  const { data, isLoading, error } = useQuery({
    queryKey: ['ports'],
    queryFn: fetchPorts,
    refetchInterval: 5000,  // Auto-refresh every 5s
  })
  ```
- [ ] Loading state with skeleton cards
- [ ] Error state with retry button
- [ ] Service cards rendered in grid layout
- [ ] Typecheck passes
- [ ] Verify changes work in browser

---

### US-008: Add "Open in Browser" action to cards
**Description:** As a user, I want to quickly open a running service in my browser.

**Acceptance Criteria:**
- [ ] Button component using semantic tokens (`bg-primary`, `hover:bg-primary/90`)
- [ ] External link icon from Lucide React
- [ ] Opens `http://localhost:{port}` in new tab via `window.open()`
- [ ] Button has `transition-colors` for smooth hover (per Styling skill)
- [ ] Accessible: proper `aria-label`
- [ ] Typecheck passes
- [ ] Verify changes work in browser

---

### US-009: Create kill process API endpoint
**Description:** As a user, I want to stop a process to free up a port.

**Acceptance Criteria:**
- [ ] POST `/api/ports/kill/route.ts` route handler
- [ ] Zod validation for request body (per API skill):
  ```typescript
  const KillRequestSchema = z.object({ pid: z.number() })
  ```
- [ ] Kills process using Node.js `process.kill(pid, 'SIGTERM')`
- [ ] Returns proper status codes:
  - 200: Process killed successfully
  - 400: Invalid request (Zod validation failed)
  - 404: Process not found
  - 500: Kill failed
- [ ] Typecheck passes

---

### US-010: Add "Kill" button with confirmation modal
**Description:** As a user, I want to kill a process with a safety confirmation.

**Acceptance Criteria:**
- [ ] Kill button styled with `bg-destructive` token (red)
- [ ] Confirmation modal component (`components/confirm-modal.tsx`)
- [ ] Modal uses `bg-card`, `border-border`, proper spacing
- [ ] Modal shows: "Kill process on port {X}?"
- [ ] Confirm button triggers API call, invalidates TanStack Query cache
- [ ] Cancel button closes modal
- [ ] Toast notification for success/error (simple div, not a library)
- [ ] Uses `cn()` for all conditional classes
- [ ] Typecheck passes
- [ ] Verify changes work in browser

---

### US-011: Add project customization popover
**Description:** As a user, I want to give my projects custom names and colors so I can identify them easily.

**Acceptance Criteria:**
- [ ] Edit icon button on each card
- [ ] Popover/dropdown component for editing (`components/customize-popover.tsx`)
- [ ] Text input for custom project name
- [ ] Color picker with 8 preset colors (matching design system)
- [ ] Save updates Zustand store (persisted to localStorage)
- [ ] Card immediately reflects custom name and border color
- [ ] Uses selectors to prevent unnecessary re-renders (per State skill)
- [ ] Typecheck passes
- [ ] Verify changes work in browser

---

### US-012: Add search/filter functionality
**Description:** As a user, I want to quickly filter to specific ports.

**Acceptance Criteria:**
- [ ] Search input at top of dashboard
- [ ] Filters cards by port number OR custom name
- [ ] Clear button (X icon) resets filter
- [ ] Shows count: "Showing X of Y services"
- [ ] Filter state in component (useState) - not global (per State skill)
- [ ] Input uses semantic tokens (`bg-card`, `border-border`, `focus:ring-primary`)
- [ ] Typecheck passes
- [ ] Verify changes work in browser

---

### US-013: Add favorites quick-access bar
**Description:** As a user, I want quick access to frequently used ports.

**Acceptance Criteria:**
- [ ] "Favorites" section above main grid
- [ ] Star icon button on each card to toggle favorite
- [ ] Favorites stored in Zustand store (persisted)
- [ ] Favorited ports show as compact chips/badges
- [ ] Chip shows status dot (green if running, gray if not)
- [ ] Clicking chip: opens in browser if running, shows tooltip if not
- [ ] Uses `cn()` for conditional active/inactive states
- [ ] Typecheck passes
- [ ] Verify changes work in browser

---

### US-014: Add process details expandable panel
**Description:** As a user, I want to see more details about a process when needed.

**Acceptance Criteria:**
- [ ] "Details" chevron button on card
- [ ] Expands inline panel below card content
- [ ] Shows: full command, PID, process name
- [ ] Collapse button to hide
- [ ] Smooth animation using `transition-all` and `max-height`
- [ ] Details text in `text-muted-foreground`
- [ ] Typecheck passes
- [ ] Verify changes work in browser

---

### US-015: Add visual polish and micro-interactions
**Description:** As a creative user, I want the interface to feel delightful with subtle animations.

**Acceptance Criteria:**
- [ ] Cards animate in on load (staggered fade-up using CSS)
- [ ] All interactive elements have `transition-colors` or `transition-all`
- [ ] Subtle gradient background animation (CSS only, performant)
- [ ] All buttons have `:active` scale effect (`active:scale-95`)
- [ ] Toast notifications slide in from bottom-right
- [ ] No janky animations - all use `will-change` hints where needed
- [ ] Typecheck passes
- [ ] Verify changes work in browser

---

## Non-Goals

- No remote server management (localhost only for v1)
- No built-in terminal or log viewing
- No automatic service startup on app launch
- No Docker container management (separate from regular processes)
- No Windows/Linux support in v1 (macOS focus with `lsof`)
- No authentication or multi-user support
- No database - all persistence via localStorage

---

## Technical Considerations

### Port Scanning (macOS)
```bash
lsof -i -P -n | grep LISTEN
```

### Process Killing
```typescript
process.kill(pid, 'SIGTERM')  // Graceful
process.kill(pid, 'SIGKILL')  // Force (fallback)
```

### File Structure (per Frontend skill)
```
app/
  layout.tsx          # Root layout (Server Component)
  page.tsx            # Dashboard (Server Component)
  api/
    ports/
      route.ts        # GET ports
      kill/
        route.ts      # POST kill process
components/
  service-card.tsx    # Client Component
  confirm-modal.tsx   # Client Component
  customize-popover.tsx
  search-input.tsx
  favorites-bar.tsx
lib/
  utils.ts            # cn() utility
  ports.ts            # Port scanning logic
  stores/
    ui-store.ts       # Zustand store
  hooks/
    use-ports.ts      # TanStack Query hook
  providers.tsx       # Query provider wrapper
```

### Key Patterns to Follow

**Always use `cn()` for classes:**
```tsx
<div className={cn(
  "rounded-lg border bg-card p-4",
  isActive && "ring-2 ring-primary",
  className
)} />
```

**Use semantic tokens, not raw colors:**
```tsx
// ✅ Correct
<div className="bg-background text-foreground border-border" />

// ❌ Wrong
<div className="bg-[#0a0a0f] text-white border-gray-800" />
```

**Zustand selectors for performance:**
```tsx
// ✅ Only re-renders when favorites change
const favorites = useUIStore((s) => s.favorites)

// ❌ Re-renders on any state change
const store = useUIStore()
```

---

## UI Design Direction

### Visual Language
- **Theme:** Dark mode only (creative/developer aesthetic)
- **Feel:** Premium, minimal, sophisticated
- **Inspiration:** Linear, Raycast, Vercel dashboard

### Typography
- Headings: Inter/System, semi-bold
- Port numbers: Monospace, large (text-4xl)
- Body: Inter/System, regular

### Cards
- Glassmorphism effect with subtle blur
- Generous padding (p-6)
- Rounded corners (rounded-xl)
- Subtle border (border-border)
- Glow on hover using box-shadow

### Animation Principles
- Duration: 150-200ms for micro-interactions
- Easing: ease-out for entrances, ease-in for exits
- Stagger: 50ms delay between card animations
