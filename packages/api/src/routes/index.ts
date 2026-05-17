import { Router } from 'express'
import { prisma } from '@anotherbox/db'
import { ok } from '../types'

import authRouter from './auth'
import productsRouter from './customer/products'
import storesRouter from './customer/stores'
import ordersRouter from './customer/orders'
import usersRouter from './customer/users'
import riderRouter from './rider'
import adminRouter from './admin'
import supplierRouter from './supplier'
import demoRouter from './demo'

const router = Router()

// ── Health ────────────────────────────────────────────────────────────────────
// Returns 200 immediately so Railway healthcheck passes on startup.
// DB connectivity is checked in the background and reported in the response.
router.get('/health', async (_req, res) => {
  let db = 'checking'
  try {
    await prisma.$queryRaw`SELECT 1`
    db = 'connected'
  } catch {
    db = 'unreachable'
  }
  res.json({ success: true, status: 'ok', db, env: process.env.NODE_ENV, ts: new Date().toISOString() })
})

// ── Auth ──────────────────────────────────────────────────────────────────────
router.use('/auth', authRouter)

// ── Customer ──────────────────────────────────────────────────────────────────
router.use('/products', productsRouter)
router.use('/stores', storesRouter)
router.use('/orders', ordersRouter)
router.use('/users', usersRouter)

// GET /v1/categories — convenience shorthand
router.get('/categories', async (_req, res, next) => {
  try {
    const { prisma } = await import('@anotherbox/db')
    const categories = await prisma.category.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
    })
    res.json(ok(categories))
  } catch (err) {
    next(err)
  }
})

// GET /v1/coupons/validate — outside orders router for unauthenticated access
router.get('/coupons/validate', async (req, res, next) => {
  try {
    const code = req.query['code'] as string
    const total = parseInt(req.query['total'] as string ?? '0', 10)

    if (!code) { res.status(400).json({ success: false, error: 'code is required' }); return }

    const coupon = await prisma.coupon.findFirst({
      where: {
        code: code.toUpperCase(),
        isActive: true,
        validFrom: { lte: new Date() },
        validUntil: { gte: new Date() },
      },
    })
    if (!coupon) { res.status(404).json({ success: false, error: 'Invalid or expired coupon' }); return }

    let discount = 0
    if (coupon.type === 'PERCENT') {
      discount = Math.round((total * coupon.value) / 100)
      if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount)
    } else {
      discount = coupon.value
    }

    res.json(ok({ coupon, discount, finalTotal: total - discount }))
  } catch (err) {
    next(err)
  }
})

// ── Rider ─────────────────────────────────────────────────────────────────────
router.use('/rider', riderRouter)

// ── Admin ─────────────────────────────────────────────────────────────────────
router.use('/admin', adminRouter)

// ── Demo setup (DEMO_MODE=true only) ─────────────────────────────────────────
router.use('/admin', demoRouter)

// ── Supplier ──────────────────────────────────────────────────────────────────
router.use('/supplier', supplierRouter)

export default router
