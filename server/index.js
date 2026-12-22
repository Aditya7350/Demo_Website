import express from 'express'
import { appendFile, mkdir, readFile } from 'node:fs/promises'
import { timingSafeEqual } from 'node:crypto'
import { fileURLToPath } from 'node:url'

const root = new URL('..', import.meta.url)
const dataDir = new URL('data/', root)
const file = new URL('enquiries.jsonl', dataDir)
const app = express()
app.use(express.json({ limit: '10kb' }))

// Basic spam limit: 5 submissions per address per 10 minutes.
const hits = new Map()
function limit(req, res, next) {
  const now = Date.now()
  const recent = (hits.get(req.ip) || []).filter(t => now - t < 600_000)
  if (recent.length >= 5) return res.status(429).json({ error: 'Too many tries. Please wait a few minutes.' })
  hits.set(req.ip, [...recent, now])
  next()
}

app.post('/api/enquiries', limit, async (req, res, next) => {
  try {
    const { name, contact, message, website } = req.body ?? {}
    if (website) return res.status(201).json({ ok: true }) // bot trap
    const valid = (v, max) => typeof v === 'string' && v.trim() && v.length <= max
    if (!valid(name, 100) || !valid(contact, 150) || !valid(message, 2000))
      return res.status(400).json({ error: 'Please fill in all fields.' })
    await mkdir(dataDir, { recursive: true })
    await appendFile(file, JSON.stringify({ at: new Date().toISOString(), name: name.trim(), contact: contact.trim(), message: message.trim() }) + '\n')
    res.status(201).json({ ok: true })
  } catch (err) { next(err) }
})

// Read enquiries: needs ADMIN_KEY to be set on the server.
app.get('/api/enquiries', async (req, res, next) => {
  const key = Buffer.from(process.env.ADMIN_KEY || '')
  const given = Buffer.from(req.get('x-admin-key') || '')
  if (!key.length || key.length !== given.length || !timingSafeEqual(key, given)) return res.sendStatus(401)
  try {
    const text = await readFile(file, 'utf8').catch(e => { if (e.code === 'ENOENT') return ''; throw e })
    res.json(text.split('\n').filter(Boolean).map(line => JSON.parse(line)))
  } catch (err) { next(err) }
})

app.use(express.static(fileURLToPath(new URL('dist', root))))
app.use((err, req, res, next) => {
  console.error(err)
  res.status(err.status || 500).json({ error: 'Something went wrong. Please try again.' })
})

const port = process.env.PORT || 3000
app.listen(port, () => console.log(`Running on http://localhost:${port}`))
