/**
 * App Capsule: capabilities, IPC overview, routes
 * Keep this file short so LLMs and humans can grok the system quickly.
 */
export const AppCapsule = {
  name: 'OfflineApp',
  capabilities: [
    'local-auth', 'encrypted-storage', 'plugin-host', 'i18n'
  ],
  ipc: {
    auth: ['auth:signup(email,password)', 'auth:login(email,password)']
  },
  routes: [
    '/ (login/register)',
    '/plugins (install/manage)'
  ],
  data: 'SQLite (better-sqlite3) under userData/data/app.sqlite3'
}
