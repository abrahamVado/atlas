

## Backup & Restore (Encrypted Export/Import)
- Streaming **gzip → AES‑256‑GCM** with password-derived key (scrypt: N=32768, r=8, p=1, key=256‑bit).
- Header contains magic (OFFAPP1), 16‑byte salt, 12‑byte IV; 16‑byte auth tag appended at the end.
- On **export**, we read the SQLite DB from `<userData>/data/app.sqlite3`, compress and encrypt to `*.offapp`.
- On **import**, we decrypt+decompress into a temporary file, optionally back up the existing DB, and atomically replace it.
- UI lives in the **Backup & Restore** section; IPC channels under `backup:*`.
