# OfflineApp — Electron + React + TypeScript (Offline‑first)

Secure boilerplate with:
- Electron (contextIsolation, sandbox, no nodeIntegration)
- React + TypeScript + Vite
- SQLite (better-sqlite3) for local storage
- Local auth with Argon2id (email + password)
- i18n (en, es)
- Minimal plugin system (manifest.json + sandboxed panel)
- Playwright e2e
- electron-builder for Win/macOS/Linux packaging

## Dev
```bash
npm install
npm run dev
```
- Wait for Vite on :5173 and the Electron window will open.
- DB path: `<userData>/data/app.sqlite3`

## Build installers
```bash
npm run dist
```
Edit `package.json > build.publish` for your auto-update feed.

## Security
- Renderer has no Node. All privileged work goes via preload IPC.
- Basic CSP injected in main. Adjust for dev vs prod as needed.
- Passwords hashed with Argon2id. Use OS keychain for additional secrets.

## Plugins
Copy a plugin folder (like `plugins/sample-plugin`) into `<userData>/plugins/<slug>`
so the host can discover it (see `src/main/services/plugins.ts`). Extend the UI to list and open panels.

## Testing
```bash
npm run test
```

## Notes
- For SQLCipher-at-rest, ship a SQLCipher build of SQLite or encrypt sensitive columns using Node's `crypto` (AES-GCM) before storing.
- This repo favors minimal moving parts so it runs cross-OS without native setup pains.
