import { config } from '../config'

export class EtaService {
  /**
   * Calculate estimated delivery time in minutes.
   * picking = 2 min base + 0.5 min per item
   * delivery = distanceKm × 3 (20 km/h avg with stops)
   * Display cap: if distanceKm < 2 and raw ETA > 10, show 10
   */
  static calculate(distanceKm: number, itemCount: number): number {
    const { basePickingMinutes, pickingMinutesPerItem, kmToMinutes, etaDisplayCapMinutes } =
      config.delivery

    const picking = basePickingMinutes + pickingMinutesPerItem * itemCount
    const delivery = distanceKm * kmToMinutes
    const total = Math.round(picking + delivery)

    if (distanceKm < 2 && total > etaDisplayCapMinutes) return etaDisplayCapMinutes
    return total
  }
}
