import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '@anotherbox/db'
import { ok, fail } from '../../types'
import { authenticate } from '../../middleware/auth'
import { requireRole } from '../../middleware/roleGuard'
import { OrderService } from '../../services/OrderService'
import { RazorpayService } from '../../services/RazorpayService'
import type { AuthRequest } from '../../types'

const router = Router()
router.use(authenticate, requireRole('CUSTOMER'))

const ORDER_INCLUDE = {
  items: { include: { product: { include: { category: true } } } },
  store: true,
  rider: { select: { id: true, name: true, phone: true, rating: true, vehicleType: true } },
} as const

// POST /v1/orders — place an order
router.post('/', async (req: AuthRequest, res, next) => {
  try {
    const body = z.object({
      addressId: z.string(),
      items: z.array(z.object({ productId: z.string(), quantity: z.number().int().min(1) })).min(1),
      paymentMethod: z.enum(['UPI', 'CARD', 'CASH_ON_DELIVERY', 'NET_BANKING']),
      couponCode: z.string().optional(),
      notes: z.string().max(300).optional(),
    }).parse(req.body)

    const order = await OrderService.place({ userId: req.user!.sub, ...body })
    res.status(201).json(ok(order))
  } catch (err) {
    next(err)
  }
})

// GET /v1/orders — order history
router.get('/', async (req: AuthRequest, res, next) => {
  try {
    const { page, pageSize } = z.object({
      page: z.coerce.number().int().min(1).default(1),
      pageSize: z.coerce.number().int().min(1).max(50).default(10),
    }).parse(req.query)

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where: { userId: req.user!.sub },
        include: ORDER_INCLUDE,
        orderBy: { placedAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.order.count({ where: { userId: req.user!.sub } }),
    ])

    res.json(ok(orders, { page, pageSize, total, totalPages: Math.ceil(total / pageSize) }))
  } catch (err) {
    next(err)
  }
})

// GET /v1/orders/:id — single order with live status
router.get('/:id', async (req: AuthRequest, res, next) => {
  try {
    const order = await prisma.order.findFirst({
      where: { id: req.params['id'], userId: req.user!.sub },
      include: ORDER_INCLUDE,
    })
    if (!order) { res.status(404).json(fail('Order not found')); return }
    res.json(ok(order))
  } catch (err) {
    next(err)
  }
})

// POST /v1/orders/:id/rate
router.post('/:id/rate', async (req: AuthRequest, res, next) => {
  try {
    const { rating, note } = z.object({
      rating: z.number().int().min(1).max(5),
      note: z.string().max(500).optional(),
    }).parse(req.body)

    const order = await prisma.order.findFirst({
      where: { id: req.params['id'], userId: req.user!.sub, status: 'DELIVERED' },
    })
    if (!order) { res.status(404).json(fail('Order not found or not delivered')); return }
    if (order.rating) { res.status(409).json(fail('Already rated')); return }

    const updated = await prisma.order.update({
      where: { id: order.id },
      data: { rating, ratingNote: note },
    })

    // Update rider rating average if order had a rider
    if (order.riderId) {
      const allRatings = await prisma.order.findMany({
        where: { riderId: order.riderId, rating: { not: null } },
        select: { rating: true },
      })
      const avg = allRatings.reduce((s, o) => s + (o.rating ?? 0), 0) / allRatings.length
      await prisma.rider.update({
        where: { id: order.riderId },
        data: { rating: Math.round(avg * 10) / 10 },
      })
    }

    res.json(ok(updated))
  } catch (err) {
    next(err)
  }
})

// POST /v1/orders/:id/verify-payment — after Razorpay client-side payment
router.post('/:id/verify-payment', async (req: AuthRequest, res, next) => {
  try {
    const { razorpayOrderId, razorpayPaymentId, signature } = z.object({
      razorpayOrderId: z.string(),
      razorpayPaymentId: z.string(),
      signature: z.string(),
    }).parse(req.body)

    const order = await prisma.order.findFirst({
      where: { id: req.params['id'], userId: req.user!.sub },
    })
    if (!order) { res.status(404).json(fail('Order not found')); return }

    const valid = RazorpayService.verifyPayment(razorpayOrderId, razorpayPaymentId, signature)
    if (!valid) { res.status(400).json(fail('Payment verification failed')); return }

    const updated = await prisma.order.update({
      where: { id: order.id },
      data: { paymentStatus: 'PAID', razorpayPaymentId },
    })
    res.json(ok(updated))
  } catch (err) {
    next(err)
  }
})

// GET /v1/coupons/validate?code=&total=
router.get('/coupons/validate', async (req: AuthRequest, res, next) => {
  try {
    const { code, total } = z.object({
      code: z.string(),
      total: z.coerce.number().int(),
    }).parse(req.query)

    const coupon = await prisma.coupon.findFirst({
      where: {
        code: code.toUpperCase(),
        isActive: true,
        validFrom: { lte: new Date() },
        validUntil: { gte: new Date() },
      },
    })

    if (!coupon) { res.status(404).json(fail('Invalid or expired coupon')); return }
    if (coupon.usageLimit && coupon.usageCount >= coupon.usageLimit) {
      res.status(400).json(fail('Coupon usage limit reached'))
      return
    }
    if (total < coupon.minOrder) {
      res.status(400).json(fail(`Minimum order ₹${coupon.minOrder / 100} required`))
      return
    }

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

export default router
