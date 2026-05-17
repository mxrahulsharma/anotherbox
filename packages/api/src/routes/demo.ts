import { Router } from 'express'
import bcrypt from 'bcrypt'
import { prisma } from '@anotherbox/db'
import { ok, fail } from '../types'
import { makeCustomerToken } from '../utils/jwt'

const router = Router()

// POST /v1/admin/setup-demo
// Idempotent — safe to run multiple times. Creates demo accounts and sample orders.
router.post('/setup-demo', async (_req, res, next) => {
  try {
    if (process.env.DEMO_MODE !== 'true') {
      res.status(403).json(fail('Demo setup only available in DEMO_MODE'))
      return
    }

    const hash = async (pw: string) => bcrypt.hash(pw, 10)

    // ── Admin ──────────────────────────────────────────────────────────────────
    const adminHash = await hash('demo1234')
    await prisma.adminUser.upsert({
      where: { email: 'demo@anotherbox.in' },
      update: { passwordHash: adminHash },
      create: { email: 'demo@anotherbox.in', name: 'Demo Admin', passwordHash: adminHash, role: 'ADMIN' },
    })

    // ── Supplier ───────────────────────────────────────────────────────────────
    const supplierHash = await hash('supplier1234')
    await prisma.supplier.upsert({
      where: { phone: '+910000000099' },
      update: { passwordHash: supplierHash, email: 'supplier@anotherbox.in' },
      create: {
        phone: '+910000000099',
        email: 'supplier@anotherbox.in',
        name: 'Demo Supplier',
        passwordHash: supplierHash,
        categories: ['Vegetables', 'Fruits'],
        address: 'Demo Market, Udhampur',
        rating: 4.5,
      },
    })

    // ── Customer ───────────────────────────────────────────────────────────────
    const demoCustomer = await prisma.user.upsert({
      where: { phone: '+919999000000' },
      update: {},
      create: { phone: '+919999000000', name: 'Demo Customer' },
    })

    // Add a demo address if none exists
    const existingAddr = await prisma.address.findFirst({ where: { userId: demoCustomer.id } })
    let demoAddress = existingAddr
    if (!existingAddr) {
      demoAddress = await prisma.address.create({
        data: {
          userId: demoCustomer.id,
          label: 'Home',
          line1: 'H.No. 42, Near SBI Bank',
          area: 'Railway Colony',
          city: 'Udhampur',
          pincode: '182101',
          lat: 32.9272,
          lng: 75.1378,
          isDefault: true,
        },
      })
    }

    // ── Rider ──────────────────────────────────────────────────────────────────
    const riderPinHash = await hash('1234')
    const store = await prisma.store.findFirst()

    await prisma.rider.upsert({
      where: { phone: '+919999000002' },
      update: { pinHash: riderPinHash },
      create: {
        phone: '+919999000002',
        name: 'Demo Rider',
        pinHash: riderPinHash,
        storeId: store!.id,
        vehicleType: 'motorcycle',
        vehicleNo: 'JK02AB1234',
        status: 'ONLINE',
        isVerified: true,
        isActive: true,
      },
    })

    // ── Sample orders (skip if already have 5+) ────────────────────────────────
    const existingOrders = await prisma.order.count({ where: { userId: demoCustomer.id } })
    if (existingOrders < 5 && store && demoAddress) {
      const products = await prisma.product.findMany({ take: 5, where: { isActive: true } })

      const statuses = ['DELIVERED', 'DELIVERED', 'DELIVERED', 'CONFIRMED', 'PLACED'] as const
      for (let i = 0; i < Math.min(5, products.length); i++) {
        const product = products[i]!
        await prisma.order.create({
          data: {
            userId: demoCustomer.id,
            storeId: store.id,
            status: statuses[i]!,
            subtotal: product.price,
            total: product.price + 1500,
            deliveryFee: 1500,
            discount: 0,
            paymentMethod: 'CASH_ON_DELIVERY',
            paymentStatus: statuses[i] === 'DELIVERED' ? 'PAID' : 'PENDING',
            addressSnapshot: {
              line1: demoAddress.line1,
              area: demoAddress.area,
              city: demoAddress.city,
              pincode: demoAddress.pincode,
              lat: demoAddress.lat,
              lng: demoAddress.lng,
            },
            placedAt: new Date(Date.now() - i * 24 * 60 * 60 * 1000),
            ...(statuses[i] === 'DELIVERED' ? { deliveredAt: new Date(Date.now() - i * 24 * 60 * 60 * 1000 + 25 * 60 * 1000) } : {}),
            items: {
              create: [{
                productId: product.id,
                quantity: 1,
                price: product.price,
                total: product.price,
              }],
            },
          },
        })
      }
    }

    const customerToken = makeCustomerToken(demoCustomer.id, demoCustomer.phone)

    res.json(ok({
      message: 'Demo accounts ready',
      credentials: {
        admin: { email: 'demo@anotherbox.in', password: 'demo1234' },
        supplier: { email: 'supplier@anotherbox.in', password: 'supplier1234' },
        customer: { phone: '9999000000', otp: '123456' },
        rider: { phone: '9999000002', pin: '1234' },
      },
      customerToken,
    }))
  } catch (err) {
    next(err)
  }
})

export default router
