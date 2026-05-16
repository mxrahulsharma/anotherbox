import { prisma } from '@anotherbox/db'
import { config } from '../config'

export class EarningService {
  /**
   * Calculate and record earning for a completed delivery.
   * Base: ₹35 (3500 paise)
   * Bonus: ₹5 per km beyond 1.5km (surge for distant deliveries)
   */
  static async recordDelivery(riderId: string, orderId: string, distanceKm: number): Promise<void> {
    const base = config.delivery.riderBaseEarningPaise
    const bonus = distanceKm > 1.5 ? Math.round((distanceKm - 1.5) * 500) : 0 // ₹5/km bonus
    const fuel = Math.round(distanceKm * 100) // ₹1/km fuel
    const total = base + bonus + fuel

    await prisma.earning.create({
      data: { riderId, orderId, base, bonus, fuel, total },
    })

    await prisma.rider.update({
      where: { id: riderId },
      data: { totalOrders: { increment: 1 } },
    })
  }

  static async getSummary(riderId: string, from: Date, to: Date) {
    const earnings = await prisma.earning.findMany({
      where: { riderId, date: { gte: from, lte: to } },
    })

    const total = earnings.reduce((s, e) => s + e.total, 0)
    const deliveries = earnings.length
    const avgPerDelivery = deliveries > 0 ? Math.round(total / deliveries) : 0
    const unpaid = earnings.filter((e) => !e.paid).reduce((s, e) => s + e.total, 0)

    return { total, deliveries, avgPerDelivery, unpaid, earnings }
  }

  /** Mark all unpaid earnings for a rider as paid. */
  static async markPaid(riderId: string): Promise<void> {
    await prisma.earning.updateMany({
      where: { riderId, paid: false },
      data: { paid: true, paidAt: new Date() },
    })
  }
}
