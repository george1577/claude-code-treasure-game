# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm install       # Install dependencies
npm run dev       # Start dev server at http://localhost:3000
npm run build     # Build to ./build/
```

No test runner is configured.

## Architecture

Single-page React app (Vite + TypeScript) with all game logic in `src/App.tsx`. The app is a treasure-hunt game where the player clicks one of three chests; one hides treasure (+$100), the others contain a skeleton (-$50). Game ends when the treasure chest is opened or all chests are opened.

**Key points:**

- `src/App.tsx` — the entire game: state (`boxes`, `score`, `gameEnded`), `initializeGame`, `openBox`, and the JSX render. No routing, no additional pages.
- `src/components/ui/` — shadcn/ui components (Radix UI primitives + Tailwind). Only `Button` is used by the game; the rest are available for future use.
- `src/components/figma/ImageWithFallback.tsx` — utility component for image loading with fallback.
- `src/assets/` — three chest images (`treasure_closed.png`, `treasure_opened.png`, `treasure_opened_skeleton.png`).

**Figma asset imports:** Images are imported via the `figma:asset/<filename>` scheme (e.g., `import closedChest from 'figma:asset/treasure_closed.png'`). Vite resolves these through aliases in `vite.config.ts` that map them to `src/assets/`.

**Path alias:** `@` resolves to `src/`.

## UI

Styling uses Tailwind CSS with an amber/treasure theme. Animations use `motion/react` (Framer Motion v11+). The score display turns red when negative.
