import { expect, type Page } from '@playwright/test'

export const importFile = (labels: string[]) => ({
  name: 'list.json',
  mimeType: 'application/json',
  buffer: Buffer.from(
    JSON.stringify({
      app: 'random-generator',
      version: 1,
      options: labels.map((label, i) => ({
        label,
        color: ['#f2542d', '#f5c21b', '#2a9d8f', '#3a6ea5'][i % 4],
        visual: { type: 'none' },
      })),
    }),
  ),
})

export async function importList(page: Page, labels: string[]) {
  await page.goto('./#/options')
  await page.getByTestId('import-file').setInputFiles(importFile(labels))
  await expect(page.getByRole('listitem')).toHaveCount(labels.length)
}
