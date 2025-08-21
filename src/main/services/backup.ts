import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'
import crypto from 'node:crypto'
import { app } from 'electron'

/**
 * File format:
 * magic(7 bytes) = "OFFAPP1"
 * salt(16)
 * iv(12)
 * ciphertext ... (gzip(stream(db)))
 * authTag(16) appended at end
 */
const MAGIC = Buffer.from('OFFAPP1')

function userDbPath() {
  const file = path.join(app.getPath('userData'), 'data', 'app.sqlite3')
  return file
}

function deriveKey(password: string, salt: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    crypto.scrypt(password, salt, 32, { N: 1 << 15, r: 8, p: 1 }, (err, key) => {
      if (err) reject(err); else resolve(key as Buffer)
    })
  })
}

export async function exportEncrypted(outputFile: string, password: string): Promise<void> {
  const dbFile = userDbPath()
  await fs.promises.access(dbFile, fs.constants.R_OK)

  const salt = crypto.randomBytes(16)
  const iv = crypto.randomBytes(12)
  const key = await deriveKey(password, salt)
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv)

  await fs.promises.mkdir(path.dirname(outputFile), { recursive: true })
  const out = fs.createWriteStream(outputFile)
  const header = Buffer.concat([MAGIC, salt, iv])
  out.write(header)

  await new Promise<void>((resolve, reject) => {
    const inp = fs.createReadStream(dbFile)
    const gzip = zlib.createGzip({ level: 9 })

    inp.on('error', reject)
    gzip.on('error', reject)
    cipher.on('error', reject)
    out.on('error', reject)
    out.on('finish', resolve)

    inp.pipe(gzip).pipe(cipher).pipe(out, { end: false })
    cipher.on('end', () => {
      const tag = cipher.getAuthTag()
      out.end(tag)
    })
    // finish the cipher when gzip ends
    gzip.on('end', () => cipher.end())
  })
}

export async function importEncrypted(inputFile: string, password: string, { backupExisting = true } = {}): Promise<void> {
  const dbFile = userDbPath()
  await fs.promises.access(inputFile, fs.constants.R_OK)
  const fd = await fs.promises.open(inputFile, 'r')
  try {
    const header = Buffer.alloc(7 + 16 + 12)
    await fd.read(header, 0, header.length, 0)
    const magic = header.subarray(0, 7)
    if (!magic.equals(MAGIC)) throw new Error('Invalid archive (magic)')
    const salt = header.subarray(7, 23)
    const iv = header.subarray(23, 35)

    const stat = await fd.stat()
    const tag = Buffer.alloc(16)
    await fd.read(tag, 0, 16, stat.size - 16)
    const key = await deriveKey(password, salt)
    const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv)
    decipher.setAuthTag(tag)

    const startPos = header.length
    const stream = fs.createReadStream(null as any, { fd: fd.fd, start: startPos, end: stat.size - 17 }) // end inclusive; we'll stop before tag

    const gunzip = zlib.createGunzip()

    const target = dbFile + '.restore.tmp'
    await fs.promises.mkdir(path.dirname(target), { recursive: true })
    const out = fs.createWriteStream(target, { flags: 'w', mode: 0o600 })

    await new Promise<void>((resolve, reject) => {
      stream.on('error', reject)
      decipher.on('error', reject)
      gunzip.on('error', reject)
      out.on('error', reject)
      out.on('finish', resolve)

      stream.pipe(decipher).pipe(gunzip).pipe(out)
    })

    // Backup current DB if requested
    if (backupExisting && fs.existsSync(dbFile)) {
      const bak = dbFile + '.bak-' + Date.now()
      await fs.promises.copyFile(dbFile, bak)
    }

    // Replace the DB atomically on best effort
    await fs.promises.rename(target, dbFile)
  } finally {
    await fd.close()
  }
}
