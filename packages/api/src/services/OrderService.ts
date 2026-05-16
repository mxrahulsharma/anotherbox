import { prisma, PaymentMethod, OrderStatus } from '@anotherbox/db'
import { AppError } from '../middleware/errorHandler'
import { StoreAssignmentService } from './StoreAssignmentService'
import { InventoryService } from './InventoryService'
import { EtaService } from './EtaService'
import { RazorpayService } from './RazorpayService'
import { NotificationService } from './NotificationService'
import { EarningService } from './EarningService'
import { haversineKm } from '../types'
import { emitNewOrder, emitRiderNewOrder, emitOrderStatusChanged } from '../socket'

interface PlaceOrderInput {
  userId: string
  addressId: string
  items: Array<{ productId: string; quantity: number }>
  paymentMethod: PaymentMethod
  couponCode?: string
  notes?: string
}

export class OrderService {
  static async place(input: PlaceOrderInput) {
    const { userId, addressId, items, paymentMethod, couponCode, notes } = input

    // 1. Validate address belongs to user
    const address = await prisma.address.findFirst({
      where: { id: addressId, userId },
    })
    if (!address) throw new AppError('Address not found', 404, 'NOT_FOUND')

    // 2. Fetch all requested products with current prices
    const productIds = items.map((i) => i.productId)
    const products = await prisma.product.findMany({
      where: { id: { in: productIds }, isActive: true },
    })
    if (products.length !== productIds.length) {
      throw new AppError('One or more products are unavailable', 400, 'PRODUCT_UNAVAILABLE')
    }

    // 3. Find nearest store
    const { store, distanceKm } = await StoreAssignmentService.findNearest(
      address.lat,
      address.lng,
      productIds
    )
    if (!store) throw new AppError('No store available', 400, 'NO_STORE')

    // 4. Calculate totals (all in paise)
    const itemTotals = items.map((item) => {
      const product = products.find((p) => p.id === item.productId)!
      return { ...item, price: product.price, total: product.price * item.quantity, product }
    })
    const subtotal = itemTotals.reduce((s, i) => s + i.total, 0)
    const deliveryFee = subtotal >= 30000 ? 0 : 1500 // Free delivery over ₹300, else ₹15

    // 5. Validate & apply coupon
    let discount = 0
    let resolvedCouponCode: string | undefined
    if (couponCode) {
      const coupon = await prisma.coupon.findFirst({
        where: {
          code: couponCode.toUpperCase(),
          isActive: true,
          validFrom: { lte: new Date() },
          validUntil: { gte: new Date() },
        },
      })
      if (!coupon) throw new AppError('Invalid or expired coupon', 400, 'INVALID_COUPON')
      if (coupon.usageLimit && coupon.usageCount >= coupon.usageLimit) {
        throw new AppError('Coupon usage limit reached', 400, 'COUPON_LIMIT')
      }
      if (subtotal < coupon.minOrder) {
        throw new AppError(
          `Minimum order ₹${coupon.minOrder / 100} required for this coupon`,
          400,
          'COUPON_MIN_ORDER'
        )
      }
      if (coupon.type === 'PERCENT') {
        discount = Math.round((subtotal * coupon.value) / 100)
        if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount)
      } else {
        discount = coupon.value
      }
      resolvedCouponCode = coupon.code
      await prisma.coupon.update({
        where: { id: coupon.id },
        data: { usageCount: { increment: 1 } },
      })
    }

    const total = subtotal + deliveryFee - discount
    const etaMinutes = EtaService.calculate(distanceKm, items.length)

    // 6. Deduct inventory atomically
    await InventoryService.deduct(
      store.id,
      items.map((i) => ({ productId: i.productId, quantity: i.quantity }))
    )

    // 7. Create Razorpay order if online payment
    let razorpayOrderId: string | undefined
    if (paymentMethod !== 'CASH_ON_DELIVERY') {
      const rzpOrder = await RazorpayService.createOrder(total, 'temp')
      razorpayOrderId = rzpOrder?.id
    }

    // 8. Create order in DB
    const order = await prisma.order.create({
      data: {
        userId,
        storeId: store.id,
        status: OrderStatus.PLACED,
        addressSnapshot: JSON.parse(JSON.stringify(address)),
        items: {
          create: itemTotals.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
            price: i.price,
            total: i.total,
          })),
        },
        subtotal,
        deliveryFee,
        discount,
        total,
        paymentMethod,
        paymentStatus: paymentMethod === 'CASH_ON_DELIVERY' ? 'PENDING' : 'PENDING',
        razorpayOrderId,
        couponCode: resolvedCouponCode,
        notes,
        etaMinutes,
      },
      include: { items: { include: { product: true } }, store: true, user: true },
    })

    // 9. Assign a rider
    const rider = await this.assignRider(store.id, order.id)

    // 10. Fire notifications & socket events
    const updatedOrder = await prisma.order.update({
      where: { id: order.id },
      data: {
        status: OrderStatus.CONFIRMED,
        confirmedAt: new Date(),
        riderId: rider?.id ?? null,
      },
      include: { items: { include: { product: true } }, store: true, rider: true },
    })

    try {
      emitNewOrder(store.id, rider?.id ?? null, {
        orderId: order.id,
        storeId: store.id,
        total,
        itemCount: items.length,
      })
      emitOrderStatusChanged(order.id, store.id, {
        orderId: order.id,
        status: OrderStatus.CONFIRMED,
        updatedAt: new Date().toISOString(),
      })
    } catch {
      // Socket may not be initialised in tests — ignore
    }

    // order includes user from the create call above
    const orderUser = (order as typeof order & { user: { fcmToken?: string | null } }).user
    if (orderUser?.fcmToken) {
      await NotificationService.notifyOrderConfirmed(orderUser.fcmToken, order.id, etaMinutes)
    }

    if (rider?.fcmToken) {
      const earning = 3500 + Math.round(distanceKm * 100)
      await NotificationService.notifyRiderNewOrder(rider.fcmToken, order.id, earning)
      try {
        emitRiderNewOrder(rider.id, {
          orderId: order.id,
          storeId: store.id,
          total,
          itemCount: items.length,
          earning,
        })
      } catch {
        // ignore
      }
    }

    return updatedOrder
  }

  /** Find best available rider at a store and assign. */
  static async assignRider(storeId: string, orderId: string) {
    const riders = await prisma.rider.findMany({
      where: { storeId, status: 'ONLINE', isActive: true },
      include: {
        orders: {
          where: {
            status: {
              notIn: ['DELIVERED', 'CANCELLED'],
            },
          },
        },
      },
    })

    if (riders.length === 0) return null

    // Pick rider with fewest active orders
    const best = riders.sort((a, b) => a.orders.length - b.orders.length)[0]!
    return best
  }

  /** Advance order through status pipeline. */
  static async updateStatus(
    orderId: string,
    status: OrderStatus,
    extra?: { riderId?: string }
  ) {
    const data: Record<string, unknown> = { status }

    if (status === OrderStatus.CONFIRMED) data.confirmedAt = new Date()
    if (status === OrderStatus.PICKING) data.pickedAt = new Date()
    if (status === OrderStatus.OUT_FOR_DELIVERY) data.outForDeliveryAt = new Date()
    if (status === OrderStatus.DELIVERED) data.deliveredAt = new Date()
    if (status === OrderStatus.CANCELLED) data.cancelledAt = new Date()
    if (extra?.riderId) data.riderId = extra.riderId

    const order = await prisma.order.update({
      where: { id: orderId },
      data,
      include: { rider: true, user: true, store: true },
    })

    try {
      emitOrderStatusChanged(orderId, order.storeId, {
        orderId,
        status,
        updatedAt: new Date().toISOString(),
      })
    } catch {
      // ignore
    }

    // On delivery — fire push to customer, record rider earning
    if (status === OrderStatus.DELIVERED && order.rider) {
      if (order.user.fcmToken) {
        await NotificationService.notifyDelivered(order.user.fcmToken, orderId)
      }
      const addrSnap = order.addressSnapshot as { lat?: number; lng?: number }
      const dist = addrSnap.lat && addrSnap.lng
        ? haversineKm(order.store.lat, order.store.lng, addrSnap.lat, addrSnap.lng)
        : 1.5
      await EarningService.recordDelivery(order.rider.id, orderId, dist)
    }

    // On out-for-delivery — push to customer
    if (status === OrderStatus.OUT_FOR_DELIVERY && order.rider) {
      if (order.user.fcmToken) {
        await NotificationService.notifyOutForDelivery(
          order.user.fcmToken,
          orderId,
          order.rider.name
        )
      }
    }

    // If cancelled, restore inventory
    if (status === OrderStatus.CANCELLED) {
      const items = await prisma.orderItem.findMany({ where: { orderId } })
      await InventoryService.restore(
        order.storeId,
        items.map((i) => ({ productId: i.productId, quantity: i.quantity }))
      )
    }

    return order
  }
}
