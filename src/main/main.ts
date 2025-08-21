import { app, BrowserWindow, shell, session } from 'electron'
import path from 'node:path'
import './ipc/auth'
import './ipc/plugins'
import './ipc/updates'
import './ipc/backup'
import { wireUpdateEvents } from './ipc/updates'
import { autoUpdater } from 'electron-updater'

const isDev = !!process.env.VITE_DEV_SERVER_URL
let win: BrowserWindow | null = null

function createWindow() {
  win = new BrowserWindow({
    width: 1100,
    height: 720,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.js'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      webSecurity: true,
      devTools: true
    }
  })

  win.once('ready-to-show', () => win?.show())

  // Security: open external links in default browser
  win.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url)
    return { action: 'deny' }
  })

  if (isDev) {
    win.loadURL(process.env.VITE_DEV_SERVER_URL!)
  } else {
    win.loadFile(path.join(__dirname, '../renderer/index.html'))
  }
}

app.whenReady().then(async () => {
  // Content Security Policy (basic example)
  session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
    const csp = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data:",
      "font-src 'self' data:",
      "connect-src 'self'"
    ].join('; ')
    const headers = {
      ...details.responseHeaders,
      'Content-Security-Policy': [csp]
    }
    callback({ responseHeaders: headers })
  })

  createWindow()

  // Auto-updater events to renderer
  wireUpdateEvents((channel, data) => {
    if (win && !win.isDestroyed()) {
      win.webContents.send(channel, data)
    }
  })

  try { autoUpdater.checkForUpdatesAndNotify() } catch {}
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow()
})
