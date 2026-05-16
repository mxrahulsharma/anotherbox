import dotenv from 'dotenv'
import path from 'path'

// load .env from repo root when running locally
dotenv.config({ path: path.resolve(__dirname, '../../../../.env') })

function required(key: string): string {
  const val = process.env[key]
  if (!val) throw new Error(`Missing required env var: ${key}`)
  return val
}

function optional(key: string, fallback = ''): string {
  return process.env[key] ?? fallback
}

export const config = {
  port: parseInt(optional('PORT', '4000'), 10),
  nodeEnv: optional('NODE_ENV', 'development'),
  isDev: optional('NODE_ENV', 'development') === 'development',

  db: {
    url: required('DATABASE_URL'),
  },

  redis: {
    url: optional('REDIS_URL', 'redis://localhost:6379'),
  },

  jwt: {
    secret: optional('JWT_SECRET', 'anotherbox-dev-secret-key-minimum-32-chars'),
    expiresIn: optional('JWT_EXPIRES_IN', '7d'),
  },

  firebase: {
    projectId: optional('FIREBASE_PROJECT_ID'),
    privateKey: optional('FIREBASE_PRIVATE_KEY'),
    clientEmail: optional('FIREBASE_CLIENT_EMAIL'),
  },

  razorpay: {
    keyId: optional('RAZORPAY_KEY_ID'),
    keySecret: optional('RAZORPAY_KEY_SECRET'),
    webhookSecret: optional('RAZORPAY_WEBHOOK_SECRET'),
  },

  aws: {
    region: optional('AWS_REGION', 'ap-south-1'),
    accessKeyId: optional('AWS_ACCESS_KEY_ID'),
    secretAccessKey: optional('AWS_SECRET_ACCESS_KEY'),
    s3Bucket: optional('AWS_S3_BUCKET', 'anotherbox-assets'),
  },

  twilio: {
    sid: optional('TWILIO_SID'),
    authToken: optional('TWILIO_AUTH_TOKEN'),
    phone: optional('TWILIO_PHONE'),
  },

  delivery: {
    basePickingMinutes: 2,
    pickingMinutesPerItem: 0.5,
    kmToMinutes: 3,       // 1 km ≈ 3 min at 20 km/h with stops
    etaDisplayCapMinutes: 10,
    maxStoreRadiusKm: 3,
    riderBaseEarningPaise: 3500, // ₹35 base per delivery
  },
} as const
