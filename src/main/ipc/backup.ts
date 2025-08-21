import { dialog, ipcMain } from 'electron'
import path from 'node:path'
import { exportEncrypted, importEncrypted } from '../services/backup'

ipcMain.handle('backup:chooseExportPath', async () => {
  const res = await dialog.showSaveDialog({
    title: 'Save Encrypted Backup',
    defaultPath: path.join(process.cwd(), 'offlineapp-backup.offapp'),
    filters: [{ name: 'OfflineApp Encrypted', extensions: ['offapp'] }]
  })
  if (res.canceled || !res.filePath) return null
  return res.filePath
})

ipcMain.handle('backup:chooseImportFile', async () => {
  const res = await dialog.showOpenDialog({
    title: 'Open Encrypted Backup',
    filters: [{ name: 'OfflineApp Encrypted', extensions: ['offapp'] }],
    properties: ['openFile']
  })
  if (res.canceled || !res.filePaths[0]) return null
  return res.filePaths[0]
})

ipcMain.handle('backup:export', async (_e, { file, password }: { file: string, password: string }) => {
  if (!file || !password) throw new Error('file & password required')
  await exportEncrypted(file, password)
  return { ok: true }
})

ipcMain.handle('backup:import', async (_e, { file, password, backupExisting }: { file: string, password: string, backupExisting?: boolean }) => {
  if (!file || !password) throw new Error('file & password required')
  await importEncrypted(file, password, { backupExisting })
  return { ok: true }
})
