export {}

declare global {
  interface Window {
    api: {
      auth: {
        signup(email: string, password: string): Promise<{ id: number, email: string }>;
        login(email: string, password: string): Promise<{ id: number, email: string }>;
      },
      plugins: {
        list(): Promise<Array<{ name:string; slug:string; version:string; description?:string; capabilities:string[] }>>;
        chooseFolder(): Promise<string | null>;
        installFromFolder(folder: string): Promise<{ slug: string }>;
      },
      updates: {
        checkNow(): Promise<{ status: string; updateInfo?: any; message?: string }>;
        onEvent(cb: (ev:any)=>void): void;
      },
      backup: {
        chooseExportPath(): Promise<string | null>;
        chooseImportFile(): Promise<string | null>;
        export(file: string, password: string): Promise<{ ok: true }>;
        import(file: string, password: string, backupExisting?: boolean): Promise<{ ok: true }>;
      },
      env: {
        platform: string
      }
    }
  }
}
