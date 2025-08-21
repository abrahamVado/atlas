import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('api', {
  auth: {
    signup: (email: string, password: string) => ipcRenderer.invoke('auth:signup', { email, password }),
    login: (email: string, password: string) => ipcRenderer.invoke('auth:login', { email, password })
  },
  plugins: {
    list: () => ipcRenderer.invoke('plugins:list'),
    chooseFolder: () => ipcRenderer.invoke('plugins:chooseFolder'),
    installFromFolder: (folder: string) => ipcRenderer.invoke('plugins:installFromFolder', folder)
  },
  updates: {
    checkNow: () => ipcRenderer.invoke('updates:checkNow'),
    onEvent: (cb: (ev: any) => void) => {
      ipcRenderer.removeAllListeners('updates:event')
      ipcRenderer.on('updates:event', (_e, data) => cb(data))
    }
  },
  backup: {
    chooseExportPath: () => ipcRenderer.invoke('backup:chooseExportPath'),
    chooseImportFile: () => ipcRenderer.invoke('backup:chooseImportFile'),
    export: (file: string, password: string) => ipcRenderer.invoke('backup:export', { file, password }),
    import: (file: string, password: string, backupExisting = True) => ipcRenderer.invoke('backup:import', { file, password, backupExisting })
  },
  env: {
    platform: process.platform
  }
})
