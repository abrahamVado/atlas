import { ipcMain } from 'electron'
import { getDb } from '../services/db'
import { hashPassword, verifyPassword } from '../services/crypto'

type SignUpPayload = { email: string, password: string }
type LoginPayload = { email: string, password: string }

ipcMain.handle('auth:signup', async (_e, payload: SignUpPayload) => {
  const { email, password } = payload
  const db = getDb()
  const stmt = db.prepare('SELECT id FROM users WHERE email = ?')
  const exists = stmt.get(email)
  if (exists) throw new Error('User already exists')
  const passwordHash = await hashPassword(password)
  const now = Date.now()
  const ins = db.prepare('INSERT INTO users (email, passwordHash, createdAt, updatedAt) VALUES (?, ?, ?, ?)')
  const info = ins.run(email, passwordHash, now, now)
  return { id: info.lastInsertRowid, email }
})

ipcMain.handle('auth:login', async (_e, payload: LoginPayload) => {
  const { email, password } = payload
  const db = getDb()
  const stmt = db.prepare('SELECT * FROM users WHERE email = ?')
  const user = stmt.get(email)
  if (!user) throw new Error('Invalid credentials')
  const ok = await verifyPassword(user.passwordHash, password)
  if (!ok) throw new Error('Invalid credentials')
  return { id: user.id, email: user.email }
})
