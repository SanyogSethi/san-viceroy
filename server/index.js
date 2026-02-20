import express from 'express'
import cors from 'cors'
import mongoose from 'mongoose'
import { PORT, MONGODB_URI } from './config.js'
import authRoutes from './routes/auth.js'
import missionRoutes from './routes/missions.js'

const app = express()
app.use(cors({ origin: true, credentials: true }))
app.use(express.json())

app.use('/api/auth', authRoutes)
app.use('/api/missions', missionRoutes)

app.get('/health', (_, res) => res.json({ ok: true }))

// Connect to MongoDB first so queries don't buffer/timeout; then start HTTP server
mongoose.connect(MONGODB_URI, {
  serverSelectionTimeoutMS: 15000,
})
  .then(() => {
    console.log('MongoDB connected')
    app.listen(PORT, () => console.log(`San Viceroy API at http://localhost:${PORT}`))
  })
  .catch((err) => {
    console.error('MongoDB connection failed:', err.message)
    console.error('Check MONGODB_URI in .env, Atlas Network Access (IP), and credentials.')
    process.exit(1)
  })
