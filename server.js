import express from 'express'
import cors from 'cors'
import studentRoutes from './src/routes/studentRoutes.js'
import path from 'path'
import { fileURLToPath } from 'url'
import dotenv from 'dotenv'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

dotenv.config({
  path: path.join(__dirname, '.env')
})

const supabaseUrl = process.env.SUPABASE_URL
const supabaseKey = process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_KEY

function isPublishableKey(key) {
  if (key.startsWith('sb_publishable_')) return true

  try {
    const claims = JSON.parse(Buffer.from(key.split('.')[1], 'base64url').toString('utf8'))
    return claims.role === 'anon'
  } catch {
    return false
  }
}

if (!supabaseUrl || !supabaseKey) {
  throw new Error(`SUPABASE_URL and a Supabase publishable key are required. Check ${path.join(__dirname, '.env')}`)
}

if (!isPublishableKey(supabaseKey)) {
  throw new Error('SUPABASE_KEY must be a publishable/anon key; never expose a service-role or secret key')
}

const app = express()
const PORT = Number(process.env.PORT) || 3000

// Middleware
app.use(cors())
app.use(express.json())
app.use(express.static(path.join(__dirname, 'public')))

app.get('/api/config', (req, res) => {
  res.json({ supabaseUrl, supabaseKey })
})

// Student API routes
app.use('/api/students', studentRoutes)

// Homepage
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'))
})

// Start Express server
const server = app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`)
})

// Handle graceful shutdown
const shutdown = () => {
  console.log('Shutting down server...')
  server.close(() => process.exit(0))
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)
