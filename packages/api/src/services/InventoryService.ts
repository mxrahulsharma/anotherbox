import { prisma } from '@anotherbox/db'
import { AppError } from '../middleware/errorHandler'

interface DeductItem {
  productId: string
  quantity: number
}

export class InventoryService {
  /**
   * Atomically deduct stock for multiple items at a given store.
   * Throws if any item would go below 0.
   */
  static async deduct(storeId: string, items: DeductItem[]): Promise<void> {
    await prisma.$transaction(async (tx) => {
      for (const item of items) {
        const inv = await tx.inventory.findUnique({
          where: { productId_storeId: { productId: item.productId, storeId } },
        })

        if (!inv || inv.quantity < item.quantity) {
          const product = await tx.product.findUnique({ where: { id: item.productId } })
          throw new AppError(
            `Insufficient stock for ${product?.name ?? item.productId}`,
            400,
            'INSUFFICIENT_STOCK'
          )
        }

        await tx.inventory.update({
          where: { productId_storeId: { productId: item.productId, storeId } },
          data: { quantity: { decrement: item.quantity } },
        })
      }
    })
  }

  /** Restore stock (on order cancellation). */
  static async restore(storeId: string, items: DeductItem[]): Promise<void> {
    await prisma.$transaction(
      items.map((item) =>
        prisma.inventory.update({
          where: { productId_storeId: { productId: item.productId, storeId } },
          data: { quantity: { increment: item.quantity } },
        })
      )
    )
  }

  /** Return products that are below lowStockAt threshold. */
  static async getLowStockAlerts(storeId?: string) {
    return prisma.inventory.findMany({
      where: {
        ...(storeId ? { storeId } : {}),
        quantity: { lte: prisma.inventory.fields.lowStockAt },
      },
      include: { product: true, store: true },
    })
  }

  /** Return products with zero stock. */
  static async getOutOfStockAlerts(storeId?: string) {
    return prisma.inventory.findMany({
      where: {
        ...(storeId ? { storeId } : {}),
        quantity: 0,
      },
      include: { product: true, store: true },
    })
  }
}
