import argon2 from 'argon2'

export async function hashPassword(pwd: string) {
  return argon2.hash(pwd, { type: argon2.argon2id, memoryCost: 19456, timeCost: 2, parallelism: 1 })
}
export async function verifyPassword(hash: string, pwd: string) {
  return argon2.verify(hash, pwd)
}
