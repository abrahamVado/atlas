import { _electron as electron, test, expect } from '@playwright/test'
import path from 'node:path'

test('app shows welcome and can type', async () => {
  const app = await electron.launch({ args: ['.'] })
  const page = await app.firstWindow()

  await expect(page.getByRole('heading', { name: /welcome/i })).toBeVisible()
  await page.getByPlaceholder('you@example.com').fill('user@example.com')
  await page.getByPlaceholder('••••••').fill('secret123')
  await app.close()
})
