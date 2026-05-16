import crypto from 'crypto'
import { config } from '../config'
import { AppError } from '../middleware/errorHandler'

interface RazorpayOrderResponse {
  id: string
  amount: number
  currency: string
  receipt: string
}

export class RazorpayService {
  private static getRazorpay() {
    const { keyId, keySecret } = config.razorpay
    if (!keyId || !keySecret) return null
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const Razorpay = require('razorpay') as { default: new (opts: { key_id: string; key_secret: string }) => { orders: { create: (opts: Record<string, unknown>) => Promise<unknown> } } }
    return new Razorpay.default({ key_id: keyId, key_secret: keySecret })
  }

  /** Create a Razorpay order for the given amount (paise). */
  static async createOrder(
    amountPaise: number,
    orderId: string
  ): Promise<RazorpayOrderResponse | null> {
    const rzp = this.getRazorpay()
    if (!rzp) return null // Razorpay not configured — skip in dev

    try {
      const order = await rzp.orders.create({
        amount: amountPaise,
        currency: 'INR',
        receipt: `ab_${orderId}`,
        payment_capture: true,
      })
      return order as unknown as RazorpayOrderResponse
    } catch (err) {
      throw new AppError('Failed to create payment order', 500, 'PAYMENT_CREATE_FAILED')
    }
  }

  /** Verify Razorpay payment signature after client-side payment. */
  static verifyPayment(razorpayOrderId: string, razorpayPaymentId: string, signature: string): boolean {
    const { keySecret } = config.razorpay
    if (!keySecret) return true // skip in dev

    const expected = crypto
      .createHmac('sha256', keySecret)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest('hex')
    return expected === signature
  }

  /** Verify Razorpay webhook signature. */
  static verifyWebhookSignature(body: string, signature: string): boolean {
    const { webhookSecret } = config.razorpay
    if (!webhookSecret) return true

    const expected = crypto.createHmac('sha256', webhookSecret).update(body).digest('hex')
    return expected === signature
  }
}
