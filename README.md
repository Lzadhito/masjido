# Halal Map (masjido)

Project brief: [CLAUDE.md](CLAUDE.md). Decisions: [docs/decisions](docs/decisions). Plans: [openspec](openspec).

Stack: Solid 2, Vite, Tailwind 4, MapLibre; Supabase later.

```bash
pnpm install
pnpm dev                     # http://localhost:3000
pnpm test && pnpm typecheck && pnpm check
pnpm build && pnpm preview
pnpm dlx wrangler login      # once
pnpm build && pnpm dlx wrangler deploy
pnpm seed                    # regenerate supabase/seed.sql from src/data/places.ts
pnpm db:start                # local Supabase (needs Docker)
pnpm db:reset && pnpm db:test  # migrations + seed, then the SQL tests
```
