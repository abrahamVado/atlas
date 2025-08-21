export type User = {
  id: number;
  email: string;
  passwordHash: string; // Argon2id
  createdAt: number;
  updatedAt: number;
}

export type Session = {
  userId: number;
  createdAt: number;
}

export type PluginCapability =
  | 'readProfile'
  | 'writeNotes'
  | 'openDialog';

export type PluginManifest = {
  name: string;
  slug: string;
  version: string;
  description?: string;
  capabilities: PluginCapability[];
  panelHtml?: string; // local file path for plugin panel (sandboxed)
}
