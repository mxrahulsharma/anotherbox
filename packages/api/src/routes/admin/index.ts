import { Router } from 'express'
import { z } from 'zod'
import bcrypt from 'bcrypt'
import { prisma, OrderStatus, RiderStatus } from '@anotherbox/db'
import { ok, fail } from '../../types'
import { authenticate } from '../../middleware/auth'
import { requireRole } from '../../middleware/roleGuard'
import { OrderService } from '../../services/OrderService'
import type { AuthRequest } from '../../types'

const router = Router()
router.use(authenticate, requireRole('ADMIN'))

// ── DASHBOARD ─────────────────────────────────────────────────────────────────

router.get('/dashboard', async (req, res, next) => {
  try {
    const storeId = req.query['storeId'] as string | undefined
    const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0)
    const yesterdayStart = new Date(todayStart); yesterdayStart.setDate(yesterdayStart.getDate() - 1)
    const weekAgo = new Date(todayStart); weekAgo.setDate(weekAgo.getDate() - 6)
    const storeFilter = storeId ? { storeId } : {}

    const [
      ordersToday, ordersYesterday, activeRiders, totalRiders,
      recentOrders, lowStockItems, weeklyOrders, topProductsRaw,
    ] = await Promise.all([
      prisma.order.findMany({
        where: { ...storeFilter, placedAt: { gte: todayStart } },
        select: { total: true, deliveredAt: true, placedAt: true, status: true },
      }),
      prisma.order.findMany({
        where: { ...storeFilter, placedAt: { gte: yesterdayStart, lt: todayStart } },
        select: { total: true },
      }),
      prisma.rider.count({ where: { ...(storeId ? { storeId } : {}), status: { in: ['ONLINE', 'BUSY'] } } }),
      prisma.rider.count({ where: storeId ? { storeId } : {} }),
      prisma.order.findMany({
        where: { ...storeFilter, status: { notIn: ['DELIVERED', 'CANCELLED'] } },
        include: {
          user: { select: { name: true, phone: true } },
          store: { select: { name: true } },
          rider: { select: { name: true, phone: true } },
          items: { include: { product: { select: { name: true } } } },
        },
        orderBy: { placedAt: 'desc' },
        take: 20,
      }),
      prisma.inventory.findMany({
        where: { ...storeFilter, quantity: { gt: 0, lte: 10 } },
        include: { product: { select: { name: true } }, store: { select: { name: true } } },
        take: 10,
      }),
      prisma.order.findMany({
        where: { ...storeFilter, placedAt: { gte: weekAgo }, status: { not: 'CANCELLED' } },
        select: { total: true, placedAt: true, storeId: true },
      }),
      prisma.orderItem.groupBy({
        by: ['productId'],
        where: { order: { ...storeFilter, placedAt: { gte: weekAgo } } },
        _count: { productId: true },
        orderBy: { _count: { productId: 'desc' } },
        take: 5,
      }),
    ])

    const revenueToday = ordersToday.filter(o => o.status !== 'CANCELLED').reduce((s, o) => s + o.total, 0)
    const revenueYesterday = ordersYesterday.reduce((s, o) => s + o.total, 0)

    const deliveredToday = ordersToday.filter(o => o.status === 'DELIVERED' && o.deliveredAt)
    const avgDeliveryMs = deliveredToday.length > 0
      ? deliveredToday.reduce((s, o) => s + (o.deliveredAt!.getTime() - o.placedAt.getTime()), 0) / deliveredToday.length
      : 0
    const avgDeliveryMinutes = Math.round(avgDeliveryMs / 60000)

    // Build weeklyRevenue: last 7 days
    const stores = await prisma.store.findMany({ select: { id: true, name: true }, take: 2 })
    const store1Id = stores[0]?.id
    const store2Id = stores[1]?.id
    const weeklyRevenue: { day: string; revenue: number; store1: number; store2: number }[] = []
    for (let i = 6; i >= 0; i--) {
      const d = new Date(todayStart); d.setDate(d.getDate() - i)
      const dayStr = d.toISOString().split('T')[0]!
      const dayOrders = weeklyOrders.filter(o => o.placedAt.toISOString().startsWith(dayStr))
      weeklyRevenue.push({
        day: d.toLocaleDateString('en-IN', { weekday: 'short' }),
        revenue: dayOrders.reduce((s, o) => s + o.total, 0),
        store1: dayOrders.filter(o => o.storeId === store1Id).reduce((s, o) => s + o.total, 0),
        store2: dayOrders.filter(o => o.storeId === store2Id).reduce((s, o) => s + o.total, 0),
      })
    }

    // Top products
    const productIds = topProductsRaw.map(p => p.productId)
    const productNames = await prisma.product.findMany({ where: { id: { in: productIds } }, select: { id: true, name: true } })
    const topProducts = topProductsRaw.map(p => ({
      name: productNames.find(n => n.id === p.productId)?.name ?? p.productId,
      orders: p._count.productId,
    }))

    res.json(ok({
      ordersToday: ordersToday.length,
      ordersDelta: ordersToday.length - ordersYesterday.length,
      revenueToday,
      revenueDelta: revenueToday - revenueYesterday,
      avgDeliveryMinutes,
      avgDelta: 0,
      activeRiders,
      totalRiders,
      weeklyRevenue,
      liveOrders: recentOrders.map(o => {
        const snap = o.addressSnapshot as any ?? {}
        return {
          id: o.id,
          status: o.status,
          totalPaise: o.total,
          createdAt: (o as any).placedAt,
          user: o.user ? { name: (o.user as any).name, phone: (o.user as any).phone } : { name: 'Unknown', phone: '' },
          store: { name: (o.store as any).name },
          rider: o.rider ? { name: (o.rider as any).name, phone: (o.rider as any).phone } : undefined,
          items: (o.items as any[]).map((it: any) => ({ product: { name: it.product?.name }, quantity: it.quantity, pricePaise: it.unitPrice })),
          address: { line1: snap.line1 ?? snap.address ?? '', city: snap.city ?? '' },
        }
      }),
      lowStockAlerts: lowStockItems.map(i => ({
        product: (i.product as any).name,
        store: (i.store as any).name,
        qty: i.quantity,
      })),
      topProducts,
    }))
  } catch (err) {
    next(err)
  }
})

// ── ORDERS ────────────────────────────────────────────────────────────────────

router.get('/orders', async (req, res, next) => {
  try {
    const query = z.object({
      status: z.string().optional(),
      storeId: z.string().optional(),
      from: z.string().optional(),
      to: z.string().optional(),
      search: z.string().optional(),
      page: z.coerce.number().int().min(1).default(1),
      pageSize: z.coerce.number().int().min(1).max(100).default(25),
    }).parse(req.query)

    const where: Record<string, unknown> = {}
    if (query.storeId) where.storeId = query.storeId
    if (query.status) where.status = query.status
    if (query.from || query.to) {
      where.placedAt = {
        ...(query.from ? { gte: new Date(query.from) } : {}),
        ...(query.to ? { lte: new Date(query.to) } : {}),
      }
    }

    const [rawOrders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        include: {
          user: { select: { name: true, phone: true } },
          store: { select: { name: true } },
          rider: { select: { name: true, phone: true } },
          items: { include: { product: { select: { name: true } } } },
        },
        orderBy: { placedAt: 'desc' },
        skip: (query.page - 1) * query.pageSize,
        take: query.pageSize,
      }),
      prisma.order.count({ where }),
    ])

    const orders = rawOrders.map(o => {
      const snap = o.addressSnapshot as any ?? {}
      return {
        id: o.id,
        status: o.status,
        totalPaise: o.total,
        createdAt: (o as any).placedAt,
        user: o.user ? { name: (o.user as any).name, phone: (o.user as any).phone } : { name: 'Unknown', phone: '' },
        store: { name: (o.store as any).name },
        rider: o.rider ? { name: (o.rider as any).name, phone: (o.rider as any).phone } : undefined,
        items: (o.items as any[]).map((it: any) => ({ product: { name: it.product?.name }, quantity: it.quantity, pricePaise: it.unitPrice })),
        address: { line1: snap.line1 ?? snap.address ?? '', city: snap.city ?? '' },
      }
    })

    res.json(ok({ orders, total, page: query.page, pages: Math.ceil(total / query.pageSize) }))
  } catch (err) {
    next(err)
  }
})

router.get('/orders/:id', async (req, res, next) => {
  try {
    const o = await prisma.order.findUnique({
      where: { id: req.params['id'] },
      include: {
        user: { select: { name: true, phone: true } },
        store: { select: { name: true } },
        rider: { select: { name: true, phone: true } },
        items: { include: { product: { select: { name: true } } } },
      },
    })
    if (!o) { res.status(404).json(fail('Order not found')); return }
    const snap = o.addressSnapshot as any ?? {}
    res.json(ok({
      id: o.id, status: o.status, totalPaise: o.total, createdAt: (o as any).placedAt,
      user: o.user ? { name: (o.user as any).name, phone: (o.user as any).phone } : { name: 'Unknown', phone: '' },
      store: { name: (o.store as any).name },
      rider: o.rider ? { name: (o.rider as any).name, phone: (o.rider as any).phone } : undefined,
      items: (o.items as any[]).map((it: any) => ({ product: { name: it.product?.name }, quantity: it.quantity, pricePaise: it.unitPrice })),
      address: { line1: snap.line1 ?? snap.address ?? '', city: snap.city ?? '' },
    }))
  } catch (err) { next(err) }
})

router.patch('/orders/:id/status', async (req, res, next) => {
  try {
    const { status, riderId } = z.object({
      status: z.enum(['CONFIRMED', 'PICKING', 'READY', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED']),
      riderId: z.string().optional(),
    }).parse(req.body)
    const updated = await OrderService.updateStatus(req.params['id']!, status as OrderStatus, { riderId })
    res.json(ok(updated))
  } catch (err) { next(err) }
})

router.post('/orders/:id/assign', async (req, res, next) => {
  try {
    const { riderId } = z.object({ riderId: z.string() }).parse(req.body)
    const updated = await OrderService.updateStatus(req.params['id']!, 'CONFIRMED' as OrderStatus, { riderId })
    res.json(ok(updated))
  } catch (err) { next(err) }
})

// ── PRODUCTS ──────────────────────────────────────────────────────────────────

router.get('/products', async (req, res, next) => {
  try {
    const { storeId, page, pageSize } = z.object({
      storeId: z.string().optional(),
      page: z.coerce.number().int().min(1).default(1),
      pageSize: z.coerce.number().int().min(1).max(100).default(50),
    }).parse(req.query)

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        include: { category: true, inventory: storeId ? { where: { storeId } } : true },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.product.count(),
    ])

    const mapped = products.map(p => ({
      id: p.id, name: p.name, pricePaise: p.price, categoryId: p.categoryId,
      category: { name: (p.category as any).name }, imageUrl: p.imageUrl ?? '',
      weightGrams: (p as any).weightGrams ?? 0, active: p.isActive,
    }))
    res.json(ok(mapped, { page, pageSize, total, totalPages: Math.ceil(total / pageSize) }))
  } catch (err) { next(err) }
})

router.post('/products', async (req, res, next) => {
  try {
    const body = z.object({
      name: z.string().min(2), description: z.string().optional(), categoryId: z.string(),
      unit: z.string(), price: z.number().int().positive(), mrp: z.number().int().positive(),
      tags: z.array(z.string()).default([]), storeIds: z.array(z.string()).default([]),
      initialStock: z.number().int().default(50),
    }).parse(req.body)
    const { storeIds, initialStock, ...productData } = body
    const product = await prisma.product.create({ data: productData })
    if (storeIds.length > 0) {
      await prisma.inventory.createMany({ data: storeIds.map(storeId => ({ productId: product.id, storeId, quantity: initialStock })) })
    }
    res.status(201).json(ok(product))
  } catch (err) { next(err) }
})

router.put('/products/:id', async (req, res, next) => {
  try {
    const body = z.object({
      name: z.string().min(2).optional(), description: z.string().optional(), unit: z.string().optional(),
      price: z.number().int().positive().optional(), mrp: z.number().int().positive().optional(),
      tags: z.array(z.string()).optional(), isActive: z.boolean().optional(),
    }).parse(req.body)
    const product = await prisma.product.update({ where: { id: req.params['id'] }, data: body })
    res.json(ok(product))
  } catch (err) { next(err) }
})

// ── INVENTORY ─────────────────────────────────────────────────────────────────

router.get('/inventory', async (req, res, next) => {
  try {
    const { storeId } = z.object({ storeId: z.string().optional() }).parse(req.query)
    const inventory = await prisma.inventory.findMany({
      where: storeId ? { storeId } : {},
      include: { product: { include: { category: true } }, store: true },
      orderBy: { quantity: 'asc' },
    })
    const mapped = inventory.map(i => ({
      id: i.id,
      quantity: i.quantity,
      lowStockThreshold: i.lowStockAt,
      product: {
        id: (i.product as any).id,
        name: (i.product as any).name,
        category: { name: (i.product as any).category?.name ?? '' },
        pricePaise: (i.product as any).price,
        imageUrl: (i.product as any).imageUrl ?? '',
      },
      store: { id: (i.store as any).id, name: (i.store as any).name },
    }))
    res.json(ok(mapped))
  } catch (err) { next(err) }
})

router.put('/inventory', async (req, res, next) => {
  try {
    const { productId, storeId, quantity, lowStockAt } = z.object({
      productId: z.string(), storeId: z.string(),
      quantity: z.number().int().min(0), lowStockAt: z.number().int().min(0).optional(),
    }).parse(req.body)
    const inv = await prisma.inventory.upsert({
      where: { productId_storeId: { productId, storeId } },
      update: { quantity, ...(lowStockAt !== undefined ? { lowStockAt } : {}) },
      create: { productId, storeId, quantity, lowStockAt: lowStockAt ?? 10 },
    })
    res.json(ok(inv))
  } catch (err) { next(err) }
})

router.put('/inventory/:productId/:storeId', async (req, res, next) => {
  try {
    const { quantity, lowStockAt } = z.object({
      quantity: z.number().int().min(0), lowStockAt: z.number().int().min(0).optional(),
    }).parse(req.body)
    const inv = await prisma.inventory.upsert({
      where: { productId_storeId: { productId: req.params['productId']!, storeId: req.params['storeId']! } },
      update: { quantity, ...(lowStockAt !== undefined ? { lowStockAt } : {}) },
      create: { productId: req.params['productId']!, storeId: req.params['storeId']!, quantity, lowStockAt: lowStockAt ?? 10 },
    })
    res.json(ok(inv))
  } catch (err) { next(err) }
})

// ── RIDERS ────────────────────────────────────────────────────────────────────

router.get('/riders', async (req, res, next) => {
  try {
    const { storeId } = z.object({ storeId: z.string().optional() }).parse(req.query)
    const riders = await prisma.rider.findMany({
      where: storeId ? { storeId } : {},
      include: { store: { select: { name: true } }, _count: { select: { orders: true } } },
    })
    const mapped = riders.map(r => ({
      id: r.id, name: r.name, phone: r.phone,
      status: r.status === 'BUSY' ? 'ON_DELIVERY' : r.status,
      vehicleType: r.vehicleType ?? 'motorcycle',
      totalEarningsPaise: 0,
      ordersCompleted: r._count.orders,
      rating: r.rating ?? 4.5,
      store: { name: (r.store as any)?.name ?? '' },
    }))
    res.json(ok(mapped))
  } catch (err) { next(err) }
})

router.post('/riders', async (req, res, next) => {
  try {
    const body = z.object({
      name: z.string().min(2), phone: z.string().regex(/^\+91[6-9]\d{9}$/),
      storeId: z.string(), pin: z.string().length(4).default('1234'),
      vehicleType: z.string().default('motorcycle'), vehicleNo: z.string().optional(),
    }).parse(req.body)
    const { pin, ...riderData } = body
    const pinHash = await bcrypt.hash(pin, 10)
    const rider = await prisma.rider.create({ data: { ...riderData, pinHash } })
    res.status(201).json(ok(rider))
  } catch (err) { next(err) }
})

router.get('/riders/:id', async (req, res, next) => {
  try {
    const r = await prisma.rider.findUnique({
      where: { id: req.params['id'] },
      include: { store: { select: { name: true } }, _count: { select: { orders: true } } },
    })
    if (!r) { res.status(404).json(fail('Rider not found')); return }
    res.json(ok({
      id: r.id, name: r.name, phone: r.phone,
      status: r.status === 'BUSY' ? 'ON_DELIVERY' : r.status,
      vehicleType: r.vehicleType ?? 'motorcycle', totalEarningsPaise: 0,
      ordersCompleted: r._count.orders, rating: r.rating ?? 4.5,
      store: { name: (r.store as any)?.name ?? '' },
    }))
  } catch (err) { next(err) }
})

router.put('/riders/:id', async (req, res, next) => {
  try {
    const body = z.object({
      name: z.string().optional(), storeId: z.string().optional(),
      vehicleType: z.string().optional(), vehicleNo: z.string().optional(),
      isVerified: z.boolean().optional(), isActive: z.boolean().optional(),
    }).parse(req.body)
    const rider = await prisma.rider.update({ where: { id: req.params['id'] }, data: body })
    res.json(ok(rider))
  } catch (err) { next(err) }
})

// ── REVENUE ───────────────────────────────────────────────────────────────────

router.get('/revenue', async (req, res, next) => {
  try {
    const { from, to, storeId } = z.object({
      from: z.string().optional(), to: z.string().optional(), storeId: z.string().optional(),
    }).parse(req.query)

    const fromDate = from ? new Date(from) : (() => { const d = new Date(); d.setDate(d.getDate() - 30); return d })()
    const toDate = to ? new Date(to) : new Date()

    const [orders, orderItems] = await Promise.all([
      prisma.order.findMany({
        where: { ...(storeId ? { storeId } : {}), status: { not: 'CANCELLED' }, placedAt: { gte: fromDate, lte: toDate } },
        select: { total: true, placedAt: true, storeId: true },
      }),
      prisma.orderItem.findMany({
        where: { order: { ...(storeId ? { storeId } : {}), status: { not: 'CANCELLED' }, placedAt: { gte: fromDate, lte: toDate } } },
        include: { product: { include: { category: true } } },
      }),
    ])

    const dayMap = new Map<string, number>()
    for (const o of orders) {
      const key = o.placedAt.toISOString().split('T')[0]!
      dayMap.set(key, (dayMap.get(key) ?? 0) + o.total)
    }
    const daily = Array.from(dayMap.entries()).map(([date, total]) => ({ date, total, store1: 0, store2: 0 })).sort((a, b) => a.date.localeCompare(b.date))

    const catMap = new Map<string, number>()
    for (const item of orderItems) {
      const cat = (item.product as any)?.category?.name ?? 'Other'
      catMap.set(cat, (catMap.get(cat) ?? 0) + item.unitPrice * item.quantity)
    }
    const byCategory = Array.from(catMap.entries()).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value)

    const prodMap = new Map<string, { name: string; revenue: number; orders: number }>()
    for (const item of orderItems) {
      const name = (item.product as any)?.name ?? 'Unknown'
      const prev = prodMap.get(item.productId) ?? { name, revenue: 0, orders: 0 }
      prodMap.set(item.productId, { name, revenue: prev.revenue + item.unitPrice * item.quantity, orders: prev.orders + 1 })
    }
    const topProducts = Array.from(prodMap.values()).sort((a, b) => b.revenue - a.revenue).slice(0, 10)

    res.json(ok({
      totalRevenue: orders.reduce((s, o) => s + o.total, 0),
      totalOrders: orders.length,
      daily, byCategory, topProducts,
    }))
  } catch (err) { next(err) }
})

// ── CUSTOMERS ─────────────────────────────────────────────────────────────────

router.get('/customers', async (req, res, next) => {
  try {
    const { page, pageSize, search } = z.object({
      page: z.coerce.number().int().min(1).default(1),
      pageSize: z.coerce.number().int().min(1).max(100).default(25),
      search: z.string().optional(),
    }).parse(req.query)

    const where = search ? {
      OR: [
        { name: { contains: search, mode: 'insensitive' as const } },
        { phone: { contains: search } },
        { email: { contains: search, mode: 'insensitive' as const } },
      ],
    } : {}

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where, include: { _count: { select: { orders: true } }, orders: { select: { total: true } } },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize, take: pageSize,
      }),
      prisma.user.count({ where }),
    ])

    const customers = users.map(u => ({
      id: u.id, name: u.name, phone: u.phone, createdAt: u.createdAt,
      orderCount: u._count.orders,
      totalSpentPaise: u.orders.reduce((s: number, o: any) => s + o.total, 0),
    }))

    res.json(ok({ customers, total }))
  } catch (err) { next(err) }
})

router.get('/customers/:id', async (req, res, next) => {
  try {
    const u = await prisma.user.findUnique({
      where: { id: req.params['id'] },
      include: {
        _count: { select: { orders: true } },
        orders: {
          include: { store: { select: { name: true } }, items: { include: { product: { select: { name: true } } } } },
          orderBy: { placedAt: 'desc' }, take: 10,
        },
      },
    })
    if (!u) { res.status(404).json(fail('User not found')); return }
    res.json(ok({
      id: u.id, name: u.name, phone: u.phone, createdAt: u.createdAt,
      orderCount: u._count.orders,
      totalSpentPaise: u.orders.reduce((s: number, o: any) => s + o.total, 0),
      orders: u.orders.map((o: any) => ({
        id: o.id, status: o.status, totalPaise: o.total, createdAt: o.placedAt,
        store: { name: o.store?.name ?? '' },
        items: o.items.map((it: any) => ({ product: { name: it.product?.name }, quantity: it.quantity, pricePaise: it.unitPrice })),
      })),
    }))
  } catch (err) { next(err) }
})

// ── COUPONS ───────────────────────────────────────────────────────────────────

router.get('/coupons', async (_req, res, next) => {
  try {
    const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: 'desc' } })
    const mapped = coupons.map(c => ({
      id: c.id, code: c.code, type: c.type, value: c.value,
      minOrderPaise: (c as any).minOrder ?? 0,
      maxDiscountPaise: (c as any).maxDiscount ?? null,
      active: (c as any).isActive ?? true,
      usageCount: (c as any).usageCount ?? 0,
      usageLimit: (c as any).usageLimit ?? null,
      expiresAt: (c as any).validUntil?.toISOString() ?? null,
    }))
    res.json(ok(mapped))
  } catch (err) { next(err) }
})

router.post('/coupons', async (req, res, next) => {
  try {
    const body = z.object({
      code: z.string().min(3).max(20).toUpperCase(),
      type: z.enum(['PERCENT', 'FLAT']),
      value: z.number().int().positive(),
      minOrder: z.number().int().min(0).default(0),
      maxDiscount: z.number().int().positive().optional(),
      usageLimit: z.number().int().positive().optional(),
      validFrom: z.string().datetime(),
      validUntil: z.string().datetime(),
    }).parse(req.body)
    const coupon = await prisma.coupon.create({
      data: { ...body, validFrom: new Date(body.validFrom), validUntil: new Date(body.validUntil) },
    })
    res.status(201).json(ok(coupon))
  } catch (err) { next(err) }
})

router.patch('/coupons/:id', async (req, res, next) => {
  try {
    const body = z.object({ active: z.boolean().optional() }).parse(req.body)
    const coupon = await prisma.coupon.update({
      where: { id: req.params['id'] },
      data: body.active !== undefined ? { isActive: body.active } : {},
    })
    res.json(ok(coupon))
  } catch (err) { next(err) }
})

// ── ALERTS ────────────────────────────────────────────────────────────────────

router.get('/alerts', async (req, res, next) => {
  try {
    const { storeId } = z.object({ storeId: z.string().optional() }).parse(req.query)
    const storeFilter = storeId ? { storeId } : {}
    const fifteenMinAgo = new Date(Date.now() - 15 * 60 * 1000)
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000)

    const [lowStockRaw, outOfStockRaw, stuckOrdersRaw, offlineRidersRaw] = await Promise.all([
      prisma.inventory.findMany({
        where: { ...storeFilter, quantity: { gt: 0, lte: 10 } },
        include: { product: { select: { name: true } }, store: { select: { name: true } } },
      }),
      prisma.inventory.findMany({
        where: { ...storeFilter, quantity: 0 },
        include: { product: { select: { name: true } }, store: { select: { name: true } } },
      }),
      prisma.order.findMany({
        where: { ...storeFilter, status: { notIn: ['DELIVERED', 'CANCELLED'] }, placedAt: { lte: fifteenMinAgo } },
        include: { user: { select: { name: true, phone: true } }, store: { select: { name: true } } },
      }),
      prisma.rider.findMany({
        where: { ...(storeId ? { storeId } : {}), status: 'OFFLINE', updatedAt: { lte: oneHourAgo } },
        include: { store: { select: { name: true } } },
      }),
    ])

    res.json(ok({
      lowStock: lowStockRaw.map(i => ({
        productName: (i.product as any).name,
        storeName: (i.store as any).name,
        quantity: i.quantity,
        threshold: i.lowStockAt,
      })),
      outOfStock: outOfStockRaw.map(i => ({
        productName: (i.product as any).name,
        storeName: (i.store as any).name,
      })),
      stuckOrders: stuckOrdersRaw.map(o => ({
        id: o.id, status: o.status, totalPaise: o.total, createdAt: (o as any).placedAt,
        user: o.user ? { name: (o.user as any).name, phone: (o.user as any).phone } : { name: 'Unknown', phone: '' },
        store: { name: (o.store as any).name },
        items: [], address: { line1: '', city: '' },
      })),
      offlineRiders: offlineRidersRaw.map(r => ({
        id: r.id, name: r.name, phone: r.phone, status: 'OFFLINE',
        vehicleType: r.vehicleType ?? 'motorcycle',
        totalEarningsPaise: 0, ordersCompleted: 0, rating: r.rating ?? 4.5,
        store: { name: (r.store as any)?.name ?? '' },
      })),
    }))
  } catch (err) { next(err) }
})

// ── STORES ────────────────────────────────────────────────────────────────────

router.get('/stores', async (_req, res, next) => {
  try {
    const stores = await prisma.store.findMany({
      include: { _count: { select: { riders: true, inventory: true, orders: true } } },
    })
    res.json(ok(stores))
  } catch (err) { next(err) }
})

export default router
