import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '@anotherbox/db'
import { ok } from '../../types'

const router = Router()

function unitToGrams(unit: string): number {
  if (unit.endsWith('kg')) return parseFloat(unit) * 1000
  if (unit.endsWith('g')) return parseFloat(unit)
  if (unit.endsWith('ml')) return parseFloat(unit)
  if (unit.endsWith('l')) return parseFloat(unit) * 1000
  return 0
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toProductDto(p: any) {
  return {
    id: p.id,
    name: p.name,
    description: p.description,
    imageUrl: p.imageUrl ?? null,
    pricePaise: p.price,
    originalPricePaise: p.mrp,
    weightGrams: unitToGrams(p.unit),
    unit: p.unit,
    inStock: p.isActive,
    tags: p.tags,
    category: p.category,
    rating: p.rating ?? null,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
  }
}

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

    const [rawProducts, total] = await Promise.all([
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

    const products = rawProducts.map(toProductDto)
    res.json(ok({ products, total }, {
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
    res.json(ok(toProductDto(product)))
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
