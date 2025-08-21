/**
 * Security Capsule: window flags, sandbox, and constraints
 */
export const SecurityCapsule = {
  windows: {
    contextIsolation: true,
    sandbox: true,
    nodeIntegration: false
  },
  contentSecurityPolicy: "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'",
  ipc: 'whitelist channels, validate inputs, no file system access from renderer',
  crypto: 'argon2id for passwords; OS keychain recommended for secrets'
}
