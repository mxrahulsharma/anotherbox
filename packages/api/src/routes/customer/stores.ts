import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '@anotherbox/db'
import { ok, haversineKm } from '../../types'
import { EtaService } from '../../services/EtaService'

const router = Router()

// GET /v1/stores/nearest?lat=&lng=
router.get('/nearest', async (req, res, next) => {
  try {
    const { lat, lng } = z.object({
      lat: z.coerce.number(),
      lng: z.coerce.number(),
    }).parse(req.query)

    const stores = await prisma.store.findMany({ where: { isActive: true } })

    const results = stores
      .map((store) => ({
        ...store,
        distanceKm: haversineKm(lat, lng, store.lat, store.lng),
      }))
      .sort((a, b) => a.distanceKm - b.distanceKm)
      .map((s) => ({
        ...s,
        etaMinutes: EtaService.calculate(s.distanceKm, 5), // avg basket of 5
        distanceKm: Math.round(s.distanceKm * 10) / 10,
      }))

    if (!results.length) { res.status(404).json({ success: false, error: 'No stores found' }); return }
    res.json(ok(results[0]))
  } catch (err) {
    next(err)
  }
})

// GET /v1/stores
router.get('/', async (_req, res, next) => {
  try {
    const stores = await prisma.store.findMany({
      where: { isActive: true },
      include: { _count: { select: { inventory: true, riders: true } } },
    })
    res.json(ok(stores))
  } catch (err) {
    next(err)
  }
})

export default router
