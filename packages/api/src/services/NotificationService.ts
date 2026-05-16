import { config } from '../config'

interface PushPayload {
  title: string
  body: string
  data?: Record<string, string>
}

export class NotificationService {
  private static firebaseApp: ReturnType<typeof import('firebase-admin').initializeApp> | null = null

  private static getApp() {
    if (this.firebaseApp) return this.firebaseApp

    const { projectId, privateKey, clientEmail } = config.firebase
    if (!projectId || !privateKey || !clientEmail) {
      // Firebase not configured — push notifications silently skipped in dev
      return null
    }

    const admin = require('firebase-admin') as typeof import('firebase-admin')
    this.firebaseApp = admin.initializeApp({
      credential: admin.credential.cert({
        projectId,
        privateKey: privateKey.replace(/\\n/g, '\n'),
        clientEmail,
      }),
    })
    return this.firebaseApp
  }

  static async sendToToken(fcmToken: string, payload: PushPayload): Promise<void> {
    const app = this.getApp()
    if (!app || !fcmToken) return

    try {
      const admin = require('firebase-admin') as typeof import('firebase-admin')
      await admin.messaging(app).send({
        token: fcmToken,
        notification: { title: payload.title, body: payload.body },
        data: payload.data ?? {},
        android: { priority: 'high' },
        apns: { payload: { aps: { sound: 'default', badge: 1 } } },
      })
    } catch (err) {
      console.error('[FCM] Failed to send push:', err)
    }
  }

  static async notifyOrderConfirmed(fcmToken: string, orderId: string, eta: number): Promise<void> {
    await this.sendToToken(fcmToken, {
      title: 'Order confirmed! 🟢',
      body: `Your order #${orderId.slice(-6).toUpperCase()} is being packed. Arriving in ~${eta} min.`,
      data: { orderId, screen: 'order_tracking' },
    })
  }

  static async notifyOutForDelivery(fcmToken: string, orderId: string, riderName: string): Promise<void> {
    await this.sendToToken(fcmToken, {
      title: `${riderName} is on the way! 🛵`,
      body: 'Your order is out for delivery. Track live on the map.',
      data: { orderId, screen: 'order_tracking' },
    })
  }

  static async notifyDelivered(fcmToken: string, orderId: string): Promise<void> {
    await this.sendToToken(fcmToken, {
      title: 'Delivered! ✅',
      body: 'Your order has been delivered. Rate your experience.',
      data: { orderId, screen: 'rate_order' },
    })
  }

  static async notifyRiderNewOrder(
    fcmToken: string,
    orderId: string,
    earningPaise: number
  ): Promise<void> {
    await this.sendToToken(fcmToken, {
      title: 'New order! ⚡',
      body: `You have a new delivery. Earn ₹${(earningPaise / 100).toFixed(0)}. Tap to accept.`,
      data: { orderId, screen: 'incoming_order' },
    })
  }
}
