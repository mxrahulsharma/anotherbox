import type { Server as HttpServer } from 'http'
import { Server } from 'socket.io'
import jwt from 'jsonwebtoken'
import { config } from './config'
import type { JwtPayload } from './types'

let io: Server

export function createSocketServer(httpServer: HttpServer): Server {
  io = new Server(httpServer, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST'],
    },
    path: '/socket.io',
  })

  // Auth middleware for socket connections
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token as string | undefined
    if (!token) {
      // allow unauthenticated for public order tracking
      socket.data.user = null
      return next()
    }
    try {
      socket.data.user = jwt.verify(token, config.jwt.secret) as JwtPayload
      next()
    } catch {
      next(new Error('Invalid token'))
    }
  })

  // ── /orders namespace ─────────────────────────────────────────────────────
  const ordersNs = io.of('/orders')

  ordersNs.on('connection', (socket) => {
    // Join a room per order so events can be targeted
    socket.on('join:order', (orderId: string) => {
      socket.join(`order:${orderId}`)
    })

    // Rider joins their own room for targeted assignment
    socket.on('join:rider', (riderId: string) => {
      socket.join(`rider:${riderId}`)
    })

    // Admin joins store rooms for live dashboards
    socket.on('join:store', (storeId: string) => {
      socket.join(`store:${storeId}`)
    })

    socket.on('disconnect', () => {
      // rooms auto-cleaned by socket.io
    })
  })

  return io
}

export function getIo(): Server {
  if (!io) throw new Error('Socket.io not initialised — call createSocketServer first')
  return io
}

// ── Emit helpers (called from services) ─────────────────────────────────────

export function emitOrderStatusChanged(
  orderId: string,
  storeId: string,
  payload: { orderId: string; status: string; updatedAt: string }
): void {
  const ns = getIo().of('/orders')
  ns.to(`order:${orderId}`).emit('order:status_changed', payload)
  ns.to(`store:${storeId}`).emit('order:status_changed', payload)
}

export function emitRiderLocation(
  orderId: string,
  payload: { riderId: string; lat: number; lng: number }
): void {
  getIo().of('/orders').to(`order:${orderId}`).emit('rider:location', payload)
}

export function emitNewOrder(
  storeId: string,
  riderId: string | null,
  payload: { orderId: string; storeId: string; total: number; itemCount: number }
): void {
  const ns = getIo().of('/orders')
  ns.to(`store:${storeId}`).emit('order:new', payload)
  if (riderId) {
    ns.to(`rider:${riderId}`).emit('rider:new_order', payload)
  }
}

export function emitRiderNewOrder(
  riderId: string,
  payload: { orderId: string; storeId: string; total: number; itemCount: number; earning: number }
): void {
  getIo().of('/orders').to(`rider:${riderId}`).emit('rider:new_order', payload)
}
