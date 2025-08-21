import { app } from 'electron'
import path from 'node:path'
import fs from 'node:fs'
import { z } from 'zod'
import type { PluginManifest } from '@core/types'

const ManifestSchema = z.object({
  name: z.string(),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  version: z.string(),
  description: z.string().optional(),
  capabilities: z.array(z.enum(['readProfile','writeNotes','openDialog'])),
  panelHtml: z.string().optional()
})

export function pluginsRoot() {
  return path.join(app.getPath('userData'), 'plugins')
}

export function listPlugins(): PluginManifest[] {
  const root = pluginsRoot()
  if (!fs.existsSync(root)) fs.mkdirSync(root, { recursive: true })
  const dirs = fs.readdirSync(root, { withFileTypes: true }).filter(d => d.isDirectory())
  const results: PluginManifest[] = []
  for (const dir of dirs) {
    const p = path.join(root, dir.name, 'manifest.json')
    if (fs.existsSync(p)) {
      try {
        const data = JSON.parse(fs.readFileSync(p, 'utf-8'))
        const parsed = ManifestSchema.parse(data)
        results.push(parsed)
      } catch (e) {
        // ignore invalid plugin
      }
    }
  }
  return results
}

// For demo: "install" by copying a plugin folder into the plugins dir
export function installFromFolder(sourceFolder: string) {
  const root = pluginsRoot()
  const manifestPath = path.join(sourceFolder, 'manifest.json')
  if (!fs.existsSync(manifestPath)) throw new Error('Invalid plugin: missing manifest.json')
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'))
  ManifestSchema.parse(manifest)

  const target = path.join(root, manifest.slug)
  fs.rmSync(target, { recursive: true, force: true })
  fs.mkdirSync(target, { recursive: true })

  // copy files
  for (const entry of fs.readdirSync(sourceFolder)) {
    const from = path.join(sourceFolder, entry)
    const to = path.join(target, entry)
    fs.cpSync(from, to, { recursive: true })
  }
  return manifest.slug
}
