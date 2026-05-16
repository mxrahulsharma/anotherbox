import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '@anotherbox/db'
import { ok, fail } from '../../types'
import { authenticate } from '../../middleware/auth'
import { requireRole } from '../../middleware/roleGuard'
import type { AuthRequest } from '../../types'

const router = Router()
router.use(authenticate, requireRole('CUSTOMER'))

// GET /v1/users/me
router.get('/me', async (req: AuthRequest, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.sub },
      include: { addresses: true },
    })
    if (!user) { res.status(404).json(fail('User not found')); return }
    res.json(ok(user))
  } catch (err) {
    next(err)
  }
})

// PUT /v1/users/me
router.put('/me', async (req: AuthRequest, res, next) => {
  try {
    const body = z.object({
      name: z.string().min(2).max(100).optional(),
      email: z.string().email().optional(),
      fcmToken: z.string().optional(),
    }).parse(req.body)

    const user = await prisma.user.update({
      where: { id: req.user!.sub },
      data: body,
    })
    res.json(ok(user))
  } catch (err) {
    next(err)
  }
})

// POST /v1/users/me/addresses
router.post('/me/addresses', async (req: AuthRequest, res, next) => {
  try {
    const body = z.object({
      label: z.enum(['Home', 'Work', 'Other']),
      line1: z.string().min(3),
      line2: z.string().optional(),
      area: z.string().min(2),
      city: z.string().default('Udhampur'),
      pincode: z.string().length(6),
      lat: z.number(),
      lng: z.number(),
      isDefault: z.boolean().default(false),
    }).parse(req.body)

    // If setting as default, unset other defaults first
    if (body.isDefault) {
      await prisma.address.updateMany({
        where: { userId: req.user!.sub },
        data: { isDefault: false },
      })
    }

    const address = await prisma.address.create({
      data: { ...body, userId: req.user!.sub },
    })
    res.status(201).json(ok(address))
  } catch (err) {
    next(err)
  }
})

// PUT /v1/users/me/addresses/:id
router.put('/me/addresses/:id', async (req: AuthRequest, res, next) => {
  try {
    const body = z.object({
      label: z.enum(['Home', 'Work', 'Other']).optional(),
      line1: z.string().min(3).optional(),
      line2: z.string().optional(),
      area: z.string().optional(),
      pincode: z.string().length(6).optional(),
      lat: z.number().optional(),
      lng: z.number().optional(),
      isDefault: z.boolean().optional(),
    }).parse(req.body)

    const existing = await prisma.address.findFirst({
      where: { id: req.params['id'], userId: req.user!.sub },
    })
    if (!existing) { res.status(404).json(fail('Address not found')); return }

    if (body.isDefault) {
      await prisma.address.updateMany({
        where: { userId: req.user!.sub },
        data: { isDefault: false },
      })
    }

    const address = await prisma.address.update({
      where: { id: req.params['id'] },
      data: body,
    })
    res.json(ok(address))
  } catch (err) {
    next(err)
  }
})

// DELETE /v1/users/me/addresses/:id
router.delete('/me/addresses/:id', async (req: AuthRequest, res, next) => {
  try {
    const existing = await prisma.address.findFirst({
      where: { id: req.params['id'], userId: req.user!.sub },
    })
    if (!existing) { res.status(404).json(fail('Address not found')); return }

    await prisma.address.delete({ where: { id: req.params['id'] } })
    res.json(ok({ deleted: true }))
  } catch (err) {
    next(err)
  }
})

export default router
