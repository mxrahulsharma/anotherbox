import { prisma } from '@anotherbox/db'
import { haversineKm } from '../types'
import { config } from '../config'
import { AppError } from '../middleware/errorHandler'

export class StoreAssignmentService {
  /**
   * Find the nearest active store to user's lat/lng within maxStoreRadiusKm.
   * Returns store + distance.
   */
  static async findNearest(
    lat: number,
    lng: number,
    productIds?: string[]
  ): Promise<{ store: Awaited<ReturnType<typeof prisma.store.findFirst>>; distanceKm: number }> {
    const stores = await prisma.store.findMany({ where: { isActive: true } })

    const candidates = stores
      .map((store) => ({
        store,
        distanceKm: haversineKm(lat, lng, store.lat, store.lng),
      }))
      .filter((c) => c.distanceKm <= config.delivery.maxStoreRadiusKm)
      .sort((a, b) => a.distanceKm - b.distanceKm)

    if (candidates.length === 0) {
      throw new AppError('No store available in your area yet', 400, 'NO_STORE')
    }

    // If specific products requested, ensure all are in stock at the candidate store
    if (productIds && productIds.length > 0) {
      for (const candidate of candidates) {
        const inStock = await prisma.inventory.count({
          where: {
            storeId: candidate.store.id,
            productId: { in: productIds },
            quantity: { gt: 0 },
          },
        })
        if (inStock === productIds.length) return candidate
      }
      throw new AppError('Some items are out of stock at nearby stores', 400, 'OUT_OF_STOCK')
    }

    return candidates[0]!
  }
}
