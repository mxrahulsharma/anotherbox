import { Router } from 'express'
import bcrypt from 'bcrypt'
import { z } from 'zod'
import { prisma } from '@anotherbox/db'
import { ok, fail } from '../types'
import { authRateLimiter } from '../middleware/rateLimiter'
import { generateOtp, storeOtp, verifyOtp, sendOtpSms } from '../utils/otp'
import { makeCustomerToken, makeRiderToken, makeAdminToken, makeSupplierToken } from '../utils/jwt'

const router = Router()

// ── POST /v1/auth/send-otp ────────────────────────────────────────────────────
router.post('/send-otp', authRateLimiter, async (req, res, next) => {
  try {
    const { phone } = z.object({ phone: z.string().regex(/^\+91[6-9]\d{9}$/, 'Invalid Indian phone number') }).parse(req.body)

    const otp = generateOtp()
    storeOtp(phone, otp)
    await sendOtpSms(phone, otp)

    res.json(ok({ message: 'OTP sent' }))
  } catch (err) {
    next(err)
  }
})

// ── POST /v1/auth/verify-otp ──────────────────────────────────────────────────
router.post('/verify-otp', authRateLimiter, async (req, res, next) => {
  try {
    const { phone, otp } = z.object({
      phone: z.string(),
      otp: z.string().length(6),
    }).parse(req.body)

    if (!verifyOtp(phone, otp)) {
      res.status(400).json(fail('Invalid or expired OTP'))
      return
    }

    // Upsert customer
    const user = await prisma.user.upsert({
      where: { phone },
      update: {},
      create: { phone },
    })

    const token = makeCustomerToken(user.id, phone)
    res.json(ok({ token, user: { id: user.id, phone: user.phone, name: user.name } }))
  } catch (err) {
    next(err)
  }
})

// ── POST /v1/auth/rider/login ─────────────────────────────────────────────────
router.post('/rider/login', authRateLimiter, async (req, res, next) => {
  try {
    const { phone, pin } = z.object({
      phone: z.string(),
      pin: z.string().length(4),
    }).parse(req.body)

    const rider = await prisma.rider.findUnique({ where: { phone } })
    if (!rider || !rider.isActive) {
      res.status(401).json(fail('Rider not found or account inactive'))
      return
    }

    const valid = await bcrypt.compare(pin, rider.pinHash)
    if (!valid) {
      res.status(401).json(fail('Invalid PIN'))
      return
    }

    const token = makeRiderToken(rider.id, phone)
    res.json(ok({
      token,
      rider: { id: rider.id, name: rider.name, phone: rider.phone, storeId: rider.storeId },
    }))
  } catch (err) {
    next(err)
  }
})

// ── POST /v1/auth/supplier/login ──────────────────────────────────────────────
router.post('/supplier/login', authRateLimiter, async (req, res, next) => {
  try {
    const { email, password } = z.object({
      email: z.string().email(),
      password: z.string().min(6),
    }).parse(req.body)

    const supplier = await prisma.supplier.findFirst({ where: { email } })
    if (!supplier || !supplier.passwordHash) {
      res.status(401).json(fail('Invalid credentials'))
      return
    }

    const valid = await bcrypt.compare(password, supplier.passwordHash)
    if (!valid) {
      res.status(401).json(fail('Invalid credentials'))
      return
    }

    const token = makeSupplierToken(supplier.id, email)
    res.json(ok({
      token,
      supplier: { id: supplier.id, name: supplier.name, email: supplier.email },
    }))
  } catch (err) {
    next(err)
  }
})

// ── POST /v1/auth/admin/login ─────────────────────────────────────────────────
router.post('/admin/login', authRateLimiter, async (req, res, next) => {
  try {
    const { email, password } = z.object({
      email: z.string().email(),
      password: z.string().min(6),
    }).parse(req.body)

    const admin = await prisma.adminUser.findUnique({ where: { email } })
    if (!admin || !admin.isActive) {
      res.status(401).json(fail('Invalid credentials'))
      return
    }

    const valid = await bcrypt.compare(password, admin.passwordHash)
    if (!valid) {
      res.status(401).json(fail('Invalid credentials'))
      return
    }

    const token = makeAdminToken(admin.id, email)
    res.json(ok({
      token,
      admin: { id: admin.id, name: admin.name, email: admin.email },
    }))
  } catch (err) {
    next(err)
  }
})

export default router
