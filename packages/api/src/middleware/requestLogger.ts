import morgan from 'morgan'
import { config } from '../config'

export const requestLogger = morgan(
  config.isDev
    ? ':method :url :status :response-time ms'
    : ':remote-addr :method :url :status :response-time ms - :res[content-length]'
)
