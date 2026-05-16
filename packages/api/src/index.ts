import http from 'http'
import { createApp } from './app'
import { createSocketServer } from './socket'
import { config } from './config'
import { prisma } from '@anotherbox/db'

async function bootstrap() {
  // Verify DB connection before accepting traffic
  try {
    await prisma.$queryRaw`SELECT 1`
    console.log('✓ Database connected')
  } catch (err) {
    console.error('✗ Database connection failed:', err)
    process.exit(1)
  }

  const app = createApp()
  const server = http.createServer(app)
  createSocketServer(server)

  server.listen(config.port, () => {
    console.log(`🚀 AnotherBox API running on http://localhost:${config.port}`)
    console.log(`   Socket.io: ws://localhost:${config.port}/orders`)
    console.log(`   Health:    http://localhost:${config.port}/v1/health`)
    console.log(`   Env:       ${config.nodeEnv}`)
  })

  // Graceful shutdown
  const shutdown = async (signal: string) => {
    console.log(`\n[${signal}] Shutting down gracefully...`)
    await prisma.$disconnect()
    server.close(() => {
      console.log('Server closed.')
      process.exit(0)
    })
  }

  process.on('SIGTERM', () => shutdown('SIGTERM'))
  process.on('SIGINT', () => shutdown('SIGINT'))
}

bootstrap().catch((err) => {
  console.error('Bootstrap failed:', err)
  process.exit(1)
})
