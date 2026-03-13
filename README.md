# CF Workers + Hono Template

> Cloudflare Workers · Hono · Drizzle ORM · Neon Postgres · Better Auth · Zod · Ultracite

## Quick Start

**With Node.js/zx (recommended):**
```bash
npx zx https://raw.githubusercontent.com/SatyaJakkampudiDev/cf-hono-template-setup/main/start.mjs
```

**With bash (Unix/macOS/Linux):**
```bash
bash <(curl -fsSL https://raw.githubusercontent.com/SatyaJakkampudiDev/cf-hono-template-setup/main/start.sh)
```

Both scripts will:
1. Ask for your project name
2. Let you pick which IDE settings to install (VS Code, Cursor, Windsurf, Zed, JetBrains)
3. Scaffold a Hono project, install all dependencies
4. Download all template files from `template/`
5. Run lint + typecheck + git init

## Stack

| Layer | Choice |
|---|---|
| Runtime | Cloudflare Workers |
| Framework | Hono |
| Database | Neon serverless Postgres |
| ORM | Drizzle ORM |
| Auth | Better Auth |
| Validation | Zod + @hono/zod-validator |
| Linter | Ultracite / Biome |

## Project Structure

```
src/
├── routes/         → Hono route definitions
├── handlers/       → Request/response (createFactory pattern)
├── services/       → Business logic
├── repositories/   → DB access (extends BaseRepository)
├── validations/    → Zod schemas
├── middleware/     → error, not-found, env
├── lib/            → auth.ts, db.ts, http-client/
├── exceptions/     → Typed error classes
├── constants/      → HTTP codes, phrases, app messages
├── config/         → CORS config
├── types/          → AppEnv, AppContext, DB types
├── utils/          → response, pagination, logger, zod-errors
├── db/schema/      → Drizzle table definitions
├── app.ts          → Hono app setup
└── index.ts        → Worker entry point
```

## Auth

Auth middleware is **not included** — bring your own:

```ts
import { createAuth } from './lib/auth'

// Example auth middleware
export const authMiddleware = createMiddleware<AppEnv>(async (c, next) => {
  const session = await createAuth(c.env).api.getSession({ headers: c.req.raw.headers })
  if (!session) throw new UnauthorizedException()
  c.set('userId', session.user.id)
  c.set('sessionId', session.session.id)
  await next()
})
```

## After Bootstrap

```bash
# 1. Set env vars
cp .env.example .dev.vars  # fill in DATABASE_URL + BETTER_AUTH_SECRET

# 2. Generate auth schema
npx @better-auth/cli generate --config ./better-auth.config.ts

# 3. Push schema to Neon
npm run db:push

# 4. Start dev server
npm run dev
```

## IDE Settings

| IDE | Files |
|---|---|
| VS Code / Cursor / Windsurf | `.vscode/settings.json`, `.vscode/extensions.json` |
| Cursor | `.cursorrules` |
| Windsurf | `.windsurfrules` |
| Zed | `.zed/settings.json` |
| JetBrains | `.idea/codeStyles.xml` |
