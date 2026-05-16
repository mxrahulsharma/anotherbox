import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '@anotherbox/db'
import { ok } from '../../types'

const router = Router()

// GET /v1/products
router.get('/', async (req, res, next) => {
  try {
    const query = z.object({
      categoryId: z.string().optional(),
      storeId: z.string().optional(),
      search: z.string().optional(),
      page: z.coerce.number().int().min(1).default(1),
      pageSize: z.coerce.number().int().min(1).max(100).default(20),
    }).parse(req.query)

    const where: Record<string, unknown> = { isActive: true }
    if (query.categoryId) where.categoryId = query.categoryId
    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: 'insensitive' } },
        { description: { contains: query.search, mode: 'insensitive' } },
        { tags: { has: query.search.toLowerCase() } },
      ]
    }

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: {
          category: true,
          ...(query.storeId ? {
            inventory: { where: { storeId: query.storeId }, select: { quantity: true } },
          } : {}),
        },
        skip: (query.page - 1) * query.pageSize,
        take: query.pageSize,
        orderBy: { name: 'asc' },
      }),
      prisma.product.count({ where }),
    ])

    res.json(ok(products, {
      page: query.page,
      pageSize: query.pageSize,
      total,
      totalPages: Math.ceil(total / query.pageSize),
    }))
  } catch (err) {
    next(err)
  }
})

// GET /v1/products/:id
router.get('/:id', async (req, res, next) => {
  try {
    const product = await prisma.product.findUnique({
      where: { id: req.params['id'] },
      include: { category: true, inventory: { include: { store: true } } },
    })
    if (!product) { res.status(404).json({ success: false, error: 'Product not found' }); return }
    res.json(ok(product))
  } catch (err) {
    next(err)
  }
})

// GET /v1/categories
router.get('/categories/all', async (_req, res, next) => {
  try {
    const categories = await prisma.category.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
      include: { _count: { select: { products: true } } },
    })
    res.json(ok(categories))
  } catch (err) {
    next(err)
  }
})

export default router
