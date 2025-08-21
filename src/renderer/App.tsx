import React, { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

type User = { id: number, email: string }
type Plugin = { name:string; slug:string; version:string; description?:string; capabilities:string[] }

export default function App() {
  const { t, i18n } = useTranslation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [user, setUser] = useState<User | null>(null)
  const [message, setMessage] = useState<string>('')

  async function signup() {
    try {
      const u = await window.api.auth.signup(email, password)
      setMessage(`${t('hello', { email: u.email })} ✓`)
    } catch (e: any) {
      setMessage(e.message)
    }
  }
  async function login() {
    try {
      const u = await window.api.auth.login(email, password)
      setUser(u)
      setMessage(`${t('hello', { email: u.email })}`)
    } catch (e: any) {
      setMessage(e.message)
    }
  }
  function logout() {
    setUser(null)
    setEmail('')
    setPassword('')
    setMessage('')
  }

  return (
    <div style={{ fontFamily: 'system-ui, sans-serif', padding: 24 }}>
      <header style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
        <h1>{t('welcome')}</h1>
        <div>
          <button onClick={()=>i18n.changeLanguage('en')}>EN</button>
          <button onClick={()=>i18n.changeLanguage('es')}>ES</button>
        </div>
      </header>

      <section style={{ display:'grid', gap:12, maxWidth:360 }}>
        <label>
          {t('email')}
          <input value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" style={{ width:'100%' }} />
        </label>
        <label>
          {t('password')}
          <input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="••••••" style={{ width:'100%' }} />
        </label>
        <div style={{ display:'flex', gap:8 }}>
          <button onClick={signup}>{t('signup')}</button>
          <button onClick={login}>{t('login')}</button>
          {user && <button onClick={logout}>{t('logout')}</button>}
        </div>
        <div aria-live="polite">{message}</div>
      </section>

      <hr style={{ margin:'24px 0' }} />

      <div style={{ display:'grid', gap:24 }}>
        <PluginsArea />
        <UpdatesArea />
        <BackupArea />
      </div>
    </div>
  )
}

function PluginsArea() {
  const { t } = useTranslation()
  const [plugins, setPlugins] = useState<Plugin[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string>('')

  async function refresh() {
    try {
      const list = await window.api.plugins.list()
      setPlugins(list)
    } catch (e: any) {
      setError(e.message)
    }
  }
  useEffect(() => { refresh() }, [])

  async function chooseAndInstall() {
    setBusy(true)
    setError('')
    try {
      const folder = await window.api.plugins.chooseFolder()
      if (!folder) { setBusy(false); return }
      await window.api.plugins.installFromFolder(folder)
      await refresh()
    } catch (e: any) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section>
      <h2>{t('plugins')}</h2>
      <button onClick={chooseAndInstall} disabled={busy}>
        {busy ? 'Installing…' : t('installSample')}
      </button>
      {error && <div style={{ color: 'crimson', marginTop: 8 }}>{error}</div>}
      <ul style={{ marginTop: 12 }}>
        {plugins.map(p => (
          <li key={p.slug}>
            <strong>{p.name}</strong> <small>v{p.version}</small>
            {p.description ? <div style={{opacity:.8}}>{p.description}</div> : null}
            <div style={{opacity:.7}}>capabilities: {p.capabilities.join(', ') || 'none'}</div>
          </li>
        ))}
        {plugins.length === 0 && <li style={{opacity:.7}}>No plugins installed yet.</li>}
      </ul>
      <p style={{opacity:.7}}>
        Tip: A sample plugin ships in <code>plugins/sample-plugin</code>. Use the button above and choose that folder to install it.
      </p>
    </section>
  )
}

function UpdatesArea() {
  const [status, setStatus] = useState<string>('idle')
  const [log, setLog] = useState<any[]>([])

  useEffect(() => {
    window.api.updates.onEvent(ev => {
      setLog(l => [...l, ev])
      if (ev.type === 'downloaded') setStatus('downloaded')
    })
  }, [])

  async function check() {
    setStatus('checking')
    const res = await window.api.updates.checkNow()
    setLog(l => [...l, res])
  }

  return (
    <section>
      <h2>Updates</h2>
      <button onClick={check} disabled={status==='checking'}>{status==='checking' ? 'Checking…' : 'Check for updates'}</button>
      <div style={{ marginTop: 8, maxHeight: 160, overflow:'auto', background:'#0001', padding:8, borderRadius:8, fontFamily:'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize:12 }}>
        {log.map((e, i) => <div key={i}>{JSON.stringify(e)}</div>)}
      </div>
    </section>
  )
}

function BackupArea() {
  const [password, setPassword] = useState('')
  const [status, setStatus] = useState<string>('')

  async function doExport() {
    try {
      const file = await window.api.backup.chooseExportPath()
      if (!file) return
      setStatus('Exporting…')
      await window.api.backup.export(file, password)
      setStatus('Export complete ✓')
    } catch (e:any) {
      setStatus('Export failed: ' + e.message)
    }
  }

  async function doImport() {
    try {
      const file = await window.api.backup.chooseImportFile()
      if (!file) return
      setStatus('Importing…')
      await window.api.backup.import(file, password, true)
      setStatus('Import complete ✓ (restart app to take effect)')
    } catch (e:any) {
      setStatus('Import failed: ' + e.message)
    }
  }

  return (
    <section>
      <h2>Backup &amp; Restore</h2>
      <div style={{ display:'grid', gap:8, maxWidth:420 }}>
        <label>
          Password for encryption/decryption
          <input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Choose a strong password" style={{ width:'100%' }} />
        </label>
        <div style={{ display:'flex', gap:8 }}>
          <button onClick={doExport} disabled={!password}>Export Encrypted Backup</button>
          <button onClick={doImport} disabled={!password}>Import Encrypted Backup</button>
        </div>
        <div aria-live="polite" style={{opacity:.85}}>{status}</div>
        <p style={{opacity:.7, marginTop:4}}>Creates/reads <code>.offapp</code> archives (gzip + AES‑256‑GCM).</p>
      </div>
    </section>
  )
}
