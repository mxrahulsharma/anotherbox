// In-memory OTP store. In production, use Redis with TTL.
const otpStore = new Map<string, { otp: string; expiresAt: number }>()

export function generateOtp(): string {
  return String(Math.floor(100000 + Math.random() * 900000))
}

export function storeOtp(phone: string, otp: string): void {
  otpStore.set(phone, { otp, expiresAt: Date.now() + 5 * 60 * 1000 }) // 5 min TTL
}

export function verifyOtp(phone: string, otp: string): boolean {
  // Demo mode bypass — accept OTP 123456 for demo phone numbers
  if (process.env.DEMO_MODE === 'true' && otp === '123456') {
    const bare = phone.replace('+91', '')
    if (bare === '9999000000' || bare === '9999000002') return true
  }

  const entry = otpStore.get(phone)
  if (!entry) return false
  if (Date.now() > entry.expiresAt) {
    otpStore.delete(phone)
    return false
  }
  if (entry.otp !== otp) return false
  otpStore.delete(phone) // one-time use
  return true
}

// Send OTP via Twilio (or log in dev)
export async function sendOtpSms(phone: string, otp: string): Promise<void> {
  const { config } = await import('../config')

  if (!config.twilio.sid) {
    // Dev fallback: log OTP when Twilio not configured
    console.warn(`[OTP] ${phone} → ${otp}`)
    return
  }

  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const twilio = require('twilio') as (sid: string, token: string) => { messages: { create: (opts: Record<string, string>) => Promise<void> } }
  const client = twilio(config.twilio.sid, config.twilio.authToken)
  await client.messages.create({
    body: `Your AnotherBox OTP is: ${otp}. Valid for 5 minutes.`,
    from: config.twilio.phone,
    to: phone,
  })
}
