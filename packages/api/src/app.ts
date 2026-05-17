import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import { rateLimiter } from './middleware/rateLimiter'
import { requestLogger } from './middleware/requestLogger'
import { errorHandler } from './middleware/errorHandler'
import routes from './routes'

export function createApp() {
  const app = express()

  // ── Security headers ────────────────────────────────────────────────────────
  app.use(helmet())

  // ── CORS ────────────────────────────────────────────────────────────────────
  const allowedOrigins = [
    'http://localhost:3000',
    'http://localhost:3001',
    'http://localhost:3002',
    'https://anotherbox.in',
    'https://admin.anotherbox.in',
    'https://supplier.anotherbox.in',
    /\.vercel\.app$/,
  ]
  app.use(cors({
    origin: (origin, cb) => {
      if (!origin) return cb(null, true)
      const ok = allowedOrigins.some(o => typeof o === 'string' ? o === origin : o.test(origin))
      cb(ok ? null : new Error('CORS'), ok)
    },
    credentials: true,
  }))

  // ── Body parsing ────────────────────────────────────────────────────────────
  app.use(express.json({ limit: '2mb' }))
  app.use(express.urlencoded({ extended: true }))

  // ── Logging ─────────────────────────────────────────────────────────────────
  app.use(requestLogger)

  // ── Rate limiting ───────────────────────────────────────────────────────────
  app.use(rateLimiter)

  // ── Razorpay webhook (needs raw body for signature verification) ─────────────
  app.post(
    '/webhooks/razorpay',
    express.raw({ type: 'application/json' }),
    async (req, res) => {
      const signature = req.headers['x-razorpay-signature'] as string
      const { RazorpayService } = await import('./services/RazorpayService')
      const { prisma } = await import('@anotherbox/db')

      const valid = RazorpayService.verifyWebhookSignature(req.body.toString(), signature)
      if (!valid) { res.status(400).json({ success: false, error: 'Invalid signature' }); return }

      const event = JSON.parse(req.body.toString())
      if (event.event === 'payment.captured') {
        const paymentId = event.payload?.payment?.entity?.id
        const orderId = event.payload?.payment?.entity?.order_id
        if (orderId) {
          await prisma.order.updateMany({
            where: { razorpayOrderId: orderId },
            data: { paymentStatus: 'PAID', razorpayPaymentId: paymentId },
          })
        }
      }
      res.json({ received: true })
    }
  )

  // ── API v1 routes ───────────────────────────────────────────────────────────
  app.use('/v1', routes)

  // ── 404 for unknown routes ──────────────────────────────────────────────────
  app.use((_req, res) => {
    res.status(404).json({ success: false, error: 'Route not found' })
  })

  // ── Error handler (must be last) ────────────────────────────────────────────
  app.use(errorHandler)

  return app
}
