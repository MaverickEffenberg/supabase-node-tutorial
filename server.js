import express from 'express'
import cors from 'cors'
import studentRoutes from './src/routes/studentRoutes.js'
import path from 'path'
import { fileURLToPath } from 'url'
import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

dotenv.config({
  path: path.join(__dirname, '.env')
})

if (!process.env.SUPABASE_URL || !process.env.SUPABASE_KEY) {
  throw new Error(`SUPABASE_URL and SUPABASE_KEY are required. Check ${path.join(__dirname, '.env')}`)
}

const app = express()
const PORT = Number(process.env.PORT) || 3000

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_KEY
)

// Middleware
app.use(cors())
app.use(express.json())
app.use(express.static(path.join(__dirname, 'public')))

// Student API routes
app.use('/api/students', studentRoutes)

// Homepage
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'))
})

const clients = new Set()

app.get('/events', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache, no-transform')
  res.setHeader('Connection', 'keep-alive')
  res.flushHeaders()
  res.write('data: connected\n\n')

  clients.add(res)

  req.on('close', () => {
    clients.delete(res)
  })
})

const channel = supabase
  .channel('realtime-students')
  .on(
    'postgres_changes',
    { event: '*', schema: 'public', table: 'students' },
    (payload) => {
      const data = `data: ${JSON.stringify(payload)}\n\n`
      clients.forEach((client) => {
        if (!client.writableEnded) {
          client.write(data)
        } else {
          clients.delete(client)
        }
      })
    }
  )
  .subscribe((status, err) => {
    console.log('Supabase channel status:', status)
    if (err) console.error('Supabase Realtime error:', err)
  })

// Start Express server
const server = app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`)
})

// Handle graceful shutdown
const shutdown = async () => {
  console.log('Shutting down server...')
  clients.forEach((client) => client.end())
  clients.clear()
  await supabase.removeChannel(channel)
  server.close(() => process.exit(0))
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)
