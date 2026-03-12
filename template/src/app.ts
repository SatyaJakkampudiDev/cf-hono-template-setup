import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { requestId } from 'hono/request-id'
import { secureHeaders } from 'hono/secure-headers'
import { timing } from 'hono/timing'
import type { AppEnv } from './types/app.types'
import { envMiddleware } from './middleware/env.middleware'
import { errorMiddleware } from './middleware/error.middleware'
import { notFoundMiddleware } from './middleware/not-found.middleware'
import { getCorsOrigins } from './config/cors.config'
import { createAuth } from './lib/auth'
import exampleRoutes from './routes/example/example.routes'

const app = new Hono<AppEnv>()

// Core middleware
app.use('*', requestId())
app.use('*', timing())
app.use('*', secureHeaders())
app.use('*', envMiddleware)
app.use('*', async (c, next) => {
  return cors({ origin: getCorsOrigins(c.env), credentials: true })(c, next)
})

// Better Auth handler — mounts at /api/auth/*
app.on(['GET', 'POST'], '/api/auth/*', (c) => createAuth(c.env).handler(c.req.raw))

// Routes
const v1 = new Hono<AppEnv>()
v1.route('/examples', exampleRoutes)

app.route('/api/v1', v1)

// Error handlers
app.onError(errorMiddleware)
app.notFound(notFoundMiddleware)

export default app
