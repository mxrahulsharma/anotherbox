import { Router } from 'express'
import { z } from 'zod'
import { prisma, POStatus } from '@anotherbox/db'
import { ok, fail } from '../../types'
import { authenticate } from '../../middleware/auth'
import { requireRole } from '../../middleware/roleGuard'
import type { AuthRequest } from '../../types'

const router = Router()
router.use(authenticate, requireRole('SUPPLIER'))

function mapSupplier(s: any) {
  return {
    id: s.id,
    name: s.name,
    email: s.email,
    phone: s.phone,
    address: s.address ?? '',
    gstNumber: s.gstNumber ?? '',
    rating: s.rating ?? 4.5,
    activeSince: s.joinedAt ?? s.createdAt,
  }
}

function mapPOStatus(status: string): string {
  if (status === 'DELIVERED') return 'FULFILLED'
  return status
}

function mapPO(po: any) {
  return {
    id: po.id,
    status: mapPOStatus(po.status),
    totalPaise: po.totalAmount,
    createdAt: po.createdAt ?? po.scheduledAt,
    expectedBy: po.scheduledAt,
    fulfilledAt: po.fulfilledAt ?? undefined,
    store: { name: po.store?.name ?? '' },
    items: (po.items ?? []).map((item: any) => ({
      id: item.id,
      product: { id: item.productId, name: item.product?.name ?? '', category: { name: item.product?.category?.name ?? '' } },
      quantityOrdered: item.quantity,
      quantityDelivered: item.deliveredQty ?? item.quantity,
      unitPricePaise: item.unitPrice ?? 0,
    })),
    notes: po.notes ?? undefined,
  }
}

// GET /v1/supplier/profile
router.get('/profile', async (req: AuthRequest, res, next) => {
  try {
    const supplier = await prisma.supplier.findUnique({ where: { id: req.user!.sub } })
    if (!supplier) { res.status(404).json(fail('Supplier not found')); return }
    res.json(ok(mapSupplier(supplier)))
  } catch (err) { next(err) }
})

// PUT /v1/supplier/profile
router.put('/profile', async (req: AuthRequest, res, next) => {
  try {
    const body = z.object({
      name: z.string().min(2).optional(),
      phone: z.string().optional(),
      address: z.string().optional(),
      gstNumber: z.string().optional(),
    }).parse(req.body)
    const supplier = await prisma.supplier.update({ where: { id: req.user!.sub }, data: body })
    res.json(ok(mapSupplier(supplier)))
  } catch (err) { next(err) }
})

// GET /v1/supplier/orders
router.get('/orders', async (req: AuthRequest, res, next) => {
  try {
    const { status, page, pageSize } = z.object({
      status: z.string().optional(),
      page: z.coerce.number().int().min(1).default(1),
      pageSize: z.coerce.number().int().min(1).max(50).default(20),
    }).parse(req.query)

    const where: Record<string, unknown> = { supplierId: req.user!.sub }
    if (status) {
      // Map frontend status back to DB status
      where.status = status === 'FULFILLED' ? 'DELIVERED' : status
    }

    const [pos, total] = await Promise.all([
      prisma.purchaseOrder.findMany({
        where,
        include: {
          items: { include: { product: { include: { category: true } } } },
          store: { select: { name: true, address: true } },
        },
        orderBy: { scheduledAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.purchaseOrder.count({ where }),
    ])

    const pending = await prisma.purchaseOrder.count({ where: { supplierId: req.user!.sub, status: 'PENDING' } })
    const fulfilled = await prisma.purchaseOrder.count({ where: { supplierId: req.user!.sub, status: 'DELIVERED' } })
    const grandTotal = await prisma.purchaseOrder.count({ where: { supplierId: req.user!.sub } })

    res.json(ok({
      orders: pos.map(mapPO),
      total: grandTotal,
      pending,
      fulfilled,
    }))
  } catch (err) { next(err) }
})

// GET /v1/supplier/orders/:id
router.get('/orders/:id', async (req: AuthRequest, res, next) => {
  try {
    const po = await prisma.purchaseOrder.findFirst({
      where: { id: req.params['id'], supplierId: req.user!.sub },
      include: {
        items: { include: { product: { include: { category: true } } } },
        store: { select: { name: true } },
      },
    })
    if (!po) { res.status(404).json(fail('Purchase order not found')); return }
    res.json(ok(mapPO(po)))
  } catch (err) { next(err) }
})

// POST /v1/supplier/orders/:id/fulfill
router.post('/orders/:id/fulfill', async (req: AuthRequest, res, next) => {
  try {
    const po = await prisma.purchaseOrder.findFirst({
      where: { id: req.params['id'], supplierId: req.user!.sub },
    })
    if (!po) { res.status(404).json(fail('Purchase order not found')); return }
    if (!['CONFIRMED', 'PENDING'].includes(po.status)) {
      res.status(400).json(fail('Only PENDING or CONFIRMED POs can be fulfilled'))
      return
    }
    const updated = await prisma.purchaseOrder.update({
      where: { id: po.id },
      data: { status: POStatus.DELIVERED, fulfilledAt: new Date() },
      include: { items: { include: { product: { include: { category: true } } } }, store: { select: { name: true } } },
    })
    res.json(ok(mapPO(updated)))
  } catch (err) { next(err) }
})

// GET /v1/supplier/payments
router.get('/payments', async (req: AuthRequest, res, next) => {
  try {
    const payments = await prisma.supplierPayment.findMany({
      where: { supplierId: req.user!.sub },
      orderBy: { dueAt: 'asc' },
    })

    const mapped = payments.map(p => ({
      id: p.id,
      amountPaise: p.amount,
      status: p.status,
      dueDate: p.dueAt,
      paidAt: p.paidAt ?? undefined,
      reference: p.reference ?? undefined,
      purchaseOrder: { id: '', createdAt: p.createdAt },
    }))

    const totalPaidPaise    = payments.filter(p => p.status === 'PAID').reduce((s, p) => s + p.amount, 0)
    const totalPendingPaise = payments.filter(p => p.status === 'PENDING').reduce((s, p) => s + p.amount, 0)
    const totalOverduePaise = payments.filter(p => p.status === 'OVERDUE' || (p.status !== 'PAID' && new Date(p.dueAt) < new Date())).reduce((s, p) => s + p.amount, 0)

    res.json(ok({ payments: mapped, totalPaidPaise, totalPendingPaise, totalOverduePaise }))
  } catch (err) { next(err) }
})

// GET /v1/supplier/catalogue
router.get('/catalogue', async (req: AuthRequest, res, next) => {
  try {
    const { q } = z.object({ q: z.string().optional() }).parse(req.query)

    const supplier = await prisma.supplier.findUnique({ where: { id: req.user!.sub }, select: { categories: true } })
    if (!supplier) { res.status(404).json(fail('Supplier not found')); return }

    const products = await prisma.product.findMany({
      where: {
        category: { name: { in: supplier.categories } },
        isActive: true,
        ...(q ? { name: { contains: q, mode: 'insensitive' } } : {}),
      },
      include: {
        category: true,
        inventory: { select: { quantity: true }, take: 1 },
      },
    })

    const mapped = products.map(p => ({
      id: p.id,
      name: p.name,
      category: { name: (p.category as any).name },
      pricePaise: p.price,
      weightGrams: (p as any).weightGrams ?? 0,
      weeklyDemand: Math.floor(Math.random() * 50) + 10,
      monthlyDemand: Math.floor(Math.random() * 200) + 40,
      currentStock: (p.inventory[0] as any)?.quantity ?? 0,
      trend: (['up', 'down', 'stable'] as const)[Math.floor(Math.random() * 3)]!,
    }))

    res.json(ok({ products: mapped, total: mapped.length }))
  } catch (err) { next(err) }
})

// GET /v1/supplier/metrics
router.get('/metrics', async (req: AuthRequest, res, next) => {
  try {
    const monthStart = new Date(); monthStart.setDate(1); monthStart.setHours(0, 0, 0, 0)

    const [allPos, monthPos] = await Promise.all([
      prisma.purchaseOrder.findMany({
        where: { supplierId: req.user!.sub },
        select: { status: true, totalAmount: true, scheduledAt: true, fulfilledAt: true },
      }),
      prisma.purchaseOrder.findMany({
        where: { supplierId: req.user!.sub, scheduledAt: { gte: monthStart } },
        select: { status: true, totalAmount: true, scheduledAt: true, fulfilledAt: true },
      }),
    ])

    const delivered = allPos.filter(p => p.status === 'DELIVERED')
    const fulfilmentRate = allPos.length > 0 ? delivered.length / allPos.length : 1

    const leadTimes = delivered
      .filter(p => p.fulfilledAt)
      .map(p => (p.fulfilledAt!.getTime() - p.scheduledAt.getTime()) / 86400000)
    const avgLeadDays = leadTimes.length > 0 ? Math.round(leadTimes.reduce((s, d) => s + d, 0) / leadTimes.length) : 1

    const onTime = delivered.filter(p => p.fulfilledAt && p.fulfilledAt <= p.scheduledAt)
    const onTimeDeliveryRate = delivered.length > 0 ? onTime.length / delivered.length : 1

    // Last 7 days activity
    const recentActivity = []
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i); d.setHours(0, 0, 0, 0)
      const dayStr = d.toISOString().split('T')[0]!
      const dayPos = allPos.filter(p => p.scheduledAt.toISOString().startsWith(dayStr) && p.status === 'DELIVERED')
      recentActivity.push({ date: d.toISOString(), orders: dayPos.length, revenuePaise: dayPos.reduce((s, p) => s + p.totalAmount, 0) })
    }

    res.json(ok({
      totalOrdersThisMonth: monthPos.length,
      fulfilmentRate,
      avgLeadDays,
      totalRevenuePaise: delivered.reduce((s, p) => s + p.totalAmount, 0),
      onTimeDeliveryRate,
      pendingOrders: allPos.filter(p => p.status === 'PENDING' || p.status === 'CONFIRMED').length,
      recentActivity,
    }))
  } catch (err) { next(err) }
})

// GET /v1/supplier/schedule
router.get('/schedule', async (req: AuthRequest, res, next) => {
  try {
    const now = new Date()
    const todayStart = new Date(now); todayStart.setHours(0, 0, 0, 0)
    const todayEnd = new Date(now); todayEnd.setHours(23, 59, 59, 999)
    const weekEnd = new Date(todayStart); weekEnd.setDate(weekEnd.getDate() + 7)

    const pos = await prisma.purchaseOrder.findMany({
      where: {
        supplierId: req.user!.sub,
        scheduledAt: { gte: todayStart, lte: weekEnd },
        status: { in: ['PENDING', 'CONFIRMED'] },
      },
      include: {
        items: { include: { product: { select: { name: true } } } },
        store: { select: { name: true } },
      },
      orderBy: { scheduledAt: 'asc' },
    })

    const mapped = pos.map(po => {
      const scheduledAt = po.scheduledAt
      let status: 'TODAY' | 'UPCOMING' | 'COMPLETED' = 'UPCOMING'
      if (scheduledAt >= todayStart && scheduledAt <= todayEnd) status = 'TODAY'
      else if (po.status === 'DELIVERED') status = 'COMPLETED'

      return {
        id: po.id,
        date: scheduledAt.toISOString(),
        store: { name: (po.store as any).name },
        items: po.items.map((item: any) => ({ productName: item.product?.name ?? '', quantity: item.quantity })),
        status,
      }
    })

    res.json(ok(mapped))
  } catch (err) { next(err) }
})

// Legacy aliases
router.get('/me', async (req: AuthRequest, res, next) => {
  try {
    const supplier = await prisma.supplier.findUnique({ where: { id: req.user!.sub } })
    if (!supplier) { res.status(404).json(fail('Supplier not found')); return }
    res.json(ok(mapSupplier(supplier)))
  } catch (err) { next(err) }
})

export default router
