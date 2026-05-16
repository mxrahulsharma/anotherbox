import { Router } from 'express'
import { z } from 'zod'
import bcrypt from 'bcrypt'
import { prisma, RiderStatus } from '@anotherbox/db'
import { ok, fail } from '../../types'
import { authenticate } from '../../middleware/auth'
import { requireRole } from '../../middleware/roleGuard'
import { OrderService } from '../../services/OrderService'
import { EarningService } from '../../services/EarningService'
import { emitRiderLocation } from '../../socket'
import type { AuthRequest } from '../../types'

const router = Router()
router.use(authenticate, requireRole('RIDER'))

// GET /v1/rider/me
router.get('/me', async (req: AuthRequest, res, next) => {
  try {
    const rider = await prisma.rider.findUnique({
      where: { id: req.user!.sub },
      include: {
        store: true,
        _count: { select: { orders: true } },
      },
    })
    if (!rider) { res.status(404).json(fail('Rider not found')); return }

    // Today's stats
    const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0)
    const todayEarnings = await EarningService.getSummary(rider.id, todayStart, new Date())

    res.json(ok({ ...rider, today: todayEarnings }))
  } catch (err) {
    next(err)
  }
})

// PUT /v1/rider/me/status
router.put('/me/status', async (req: AuthRequest, res, next) => {
  try {
    const { status } = z.object({
      status: z.enum(['OFFLINE', 'ONLINE', 'BUSY', 'BREAK']),
    }).parse(req.body)

    const rider = await prisma.rider.update({
      where: { id: req.user!.sub },
      data: { status: status as RiderStatus },
    })
    res.json(ok(rider))
  } catch (err) {
    next(err)
  }
})

// PUT /v1/rider/me/location — called every 15s during active delivery
router.put('/me/location', async (req: AuthRequest, res, next) => {
  try {
    const { lat, lng } = z.object({
      lat: z.number(),
      lng: z.number(),
    }).parse(req.body)

    await prisma.rider.update({
      where: { id: req.user!.sub },
      data: { lat, lng },
    })

    // Emit to any order the rider is currently delivering
    const activeOrder = await prisma.order.findFirst({
      where: { riderId: req.user!.sub, status: 'OUT_FOR_DELIVERY' },
    })
    if (activeOrder) {
      try {
        emitRiderLocation(activeOrder.id, { riderId: req.user!.sub, lat, lng })
      } catch { /* socket may not be ready */ }
    }

    res.json(ok({ updated: true }))
  } catch (err) {
    next(err)
  }
})

// PUT /v1/rider/me/fcmToken
router.put('/me/fcmToken', async (req: AuthRequest, res, next) => {
  try {
    const { fcmToken } = z.object({ fcmToken: z.string() }).parse(req.body)
    await prisma.rider.update({ where: { id: req.user!.sub }, data: { fcmToken } })
    res.json(ok({ updated: true }))
  } catch (err) {
    next(err)
  }
})

// PUT /v1/rider/me/pin — change PIN
router.put('/me/pin', async (req: AuthRequest, res, next) => {
  try {
    const { currentPin, newPin } = z.object({
      currentPin: z.string().length(4),
      newPin: z.string().length(4),
    }).parse(req.body)

    const rider = await prisma.rider.findUnique({ where: { id: req.user!.sub } })
    if (!rider) { res.status(404).json(fail('Rider not found')); return }

    const valid = await bcrypt.compare(currentPin, rider.pinHash)
    if (!valid) { res.status(400).json(fail('Current PIN is incorrect')); return }

    const pinHash = await bcrypt.hash(newPin, 10)
    await prisma.rider.update({ where: { id: rider.id }, data: { pinHash } })
    res.json(ok({ updated: true }))
  } catch (err) {
    next(err)
  }
})

// GET /v1/rider/orders/current
router.get('/orders/current', async (req: AuthRequest, res, next) => {
  try {
    const order = await prisma.order.findFirst({
      where: {
        riderId: req.user!.sub,
        status: { in: ['CONFIRMED', 'PICKING', 'READY', 'OUT_FOR_DELIVERY'] },
      },
      include: {
        items: { include: { product: true } },
        store: true,
        user: { select: { name: true, phone: true } },
      },
      orderBy: { placedAt: 'desc' },
    })
    res.json(ok(order))
  } catch (err) {
    next(err)
  }
})

// PUT /v1/rider/orders/:id/accept
router.put('/orders/:id/accept', async (req: AuthRequest, res, next) => {
  try {
    const order = await prisma.order.findFirst({
      where: { id: req.params['id'], status: 'CONFIRMED' },
    })
    if (!order) { res.status(404).json(fail('Order not available')); return }

    const updated = await OrderService.updateStatus(order.id, 'PICKING', { riderId: req.user!.sub })
    await prisma.rider.update({ where: { id: req.user!.sub }, data: { status: 'BUSY' } })
    res.json(ok(updated))
  } catch (err) {
    next(err)
  }
})

// PUT /v1/rider/orders/:id/picked — items packed, heading to customer
router.put('/orders/:id/picked', async (req: AuthRequest, res, next) => {
  try {
    const order = await prisma.order.findFirst({
      where: { id: req.params['id'], riderId: req.user!.sub, status: 'PICKING' },
    })
    if (!order) { res.status(404).json(fail('Order not found')); return }

    const updated = await OrderService.updateStatus(order.id, 'OUT_FOR_DELIVERY')
    res.json(ok(updated))
  } catch (err) {
    next(err)
  }
})

// PUT /v1/rider/orders/:id/delivered — OTP confirmed, mark delivered
router.put('/orders/:id/delivered', async (req: AuthRequest, res, next) => {
  try {
    const { otp } = z.object({ otp: z.string().length(4) }).parse(req.body)

    const order = await prisma.order.findFirst({
      where: { id: req.params['id'], riderId: req.user!.sub, status: 'OUT_FOR_DELIVERY' },
    })
    if (!order) { res.status(404).json(fail('Order not found')); return }

    // Simplified OTP: last 4 digits of order id (real: send to customer on OUT_FOR_DELIVERY)
    const expectedOtp = order.id.slice(-4).toUpperCase()
    if (otp.toUpperCase() !== expectedOtp) {
      res.status(400).json(fail('Invalid delivery OTP'))
      return
    }

    const updated = await OrderService.updateStatus(order.id, 'DELIVERED')
    await prisma.rider.update({ where: { id: req.user!.sub }, data: { status: 'ONLINE' } })
    res.json(ok(updated))
  } catch (err) {
    next(err)
  }
})

// GET /v1/rider/orders/history
router.get('/orders/history', async (req: AuthRequest, res, next) => {
  try {
    const { page, pageSize } = z.object({
      page: z.coerce.number().int().min(1).default(1),
      pageSize: z.coerce.number().int().min(1).max(50).default(15),
    }).parse(req.query)

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where: { riderId: req.user!.sub, status: { in: ['DELIVERED', 'CANCELLED'] } },
        include: { items: true },
        orderBy: { placedAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.order.count({
        where: { riderId: req.user!.sub, status: { in: ['DELIVERED', 'CANCELLED'] } },
      }),
    ])

    res.json(ok(orders, { page, pageSize, total, totalPages: Math.ceil(total / pageSize) }))
  } catch (err) {
    next(err)
  }
})

// GET /v1/rider/earnings?from=&to=
router.get('/earnings', async (req: AuthRequest, res, next) => {
  try {
    const { from, to } = z.object({
      from: z.string().datetime().optional(),
      to: z.string().datetime().optional(),
    }).parse(req.query)

    const fromDate = from ? new Date(from) : (() => { const d = new Date(); d.setDate(d.getDate() - 7); return d })()
    const toDate = to ? new Date(to) : new Date()

    const summary = await EarningService.getSummary(req.user!.sub, fromDate, toDate)
    res.json(ok(summary))
  } catch (err) {
    next(err)
  }
})

// POST /v1/rider/earnings/payout — request payout when unpaid > ₹500
router.post('/earnings/payout', async (req: AuthRequest, res, next) => {
  try {
    const riderId = req.user!.sub
    const todayStart = new Date('2000-01-01')
    const summary = await EarningService.getSummary(riderId, todayStart, new Date())

    if (summary.unpaid < 50000) { // ₹500 minimum
      res.status(400).json(fail('Minimum payout balance is ₹500'))
      return
    }

    await EarningService.markPaid(riderId)
    res.json(ok({ message: 'Payout requested. Will be processed within 24 hours.' }))
  } catch (err) {
    next(err)
  }
})

export default router
