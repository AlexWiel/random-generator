import { expect, test, type Page } from '@playwright/test'

const png = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64',
)

const importFile = (labels: string[]) => ({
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

async function importList(page: Page, labels: string[]) {
  await page.goto('./#/options')
  await page.getByTestId('import-file').setInputFiles(importFile(labels))
  await expect(page.getByRole('listitem')).toHaveCount(labels.length)
}

/** Label of the segment under the pointer, read from the rendered rotation. */
const labelAtPointer = (page: Page) =>
  page.getByTestId('disc').evaluate((disc) => {
    const rotation = Number(/rotate\((-?[\d.]+)deg\)/.exec(disc.style.transform)![1])
    const labels = [...disc.querySelectorAll('text')].map((text) => text.textContent)
    const angle = ((-rotation % 360) + 360) % 360
    return labels[Math.floor(angle / (360 / labels.length))]
  })

test('creates options with icon, emoji and image that survive a reload', async ({ page }) => {
  await page.goto('./#/options')
  const name = page.getByLabel('Name', { exact: true })
  const add = page.getByRole('button', { name: 'Hinzufügen' })

  await add.click()
  await expect(page.getByRole('alert')).toHaveText('Bitte gib einen Namen ein.')

  await name.fill('Hund')
  await page.getByRole('button', { name: '#3a6ea5' }).click()
  await page.getByRole('button', { name: 'Icon', exact: true }).click()
  await page.getByLabel('Icon suchen').fill('hund')
  await page.getByRole('button', { name: 'Dog' }).click()
  await add.click()
  await expect(name).toHaveValue('')

  await name.fill('Party')
  await page.getByRole('button', { name: 'Emoji', exact: true }).click()
  await page.getByRole('button', { name: '🥳' }).click()
  await add.click()
  await expect(name).toHaveValue('')

  await name.fill('Foto')
  await page.getByRole('button', { name: 'Bild', exact: true }).click()
  const upload = page.locator('form input[type=file]')
  await upload.setInputFiles({ name: 'a.svg', mimeType: 'image/svg+xml', buffer: Buffer.from('<svg/>') })
  await expect(page.getByRole('alert')).toContainText('Dieses Format geht nicht')
  await upload.setInputFiles({ name: 'a.png', mimeType: 'image/png', buffer: png })
  await expect(page.locator('form label img')).toBeVisible()
  await add.click()

  await expect(page.getByRole('listitem')).toHaveCount(3)
  await page.reload()
  await expect(page.getByRole('listitem')).toHaveText(['Hund', '🥳Party', 'Foto'])
  const image = page.getByRole('listitem').nth(2).locator('img')
  await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0)

  await page.getByLabel('Foto nach oben').click()
  await expect(page.getByRole('listitem')).toHaveText(['Hund', 'Foto', '🥳Party'])
  await page.getByLabel('Hund bearbeiten').click()
  await name.fill('Katze')
  await page.getByRole('button', { name: 'Speichern' }).click()
  await expect(page.getByRole('listitem').first()).toHaveText('Katze')
  await page.getByLabel('Party löschen').click()
  await expect(page.getByRole('listitem')).toHaveText(['Katze', 'Foto'])
})

test('spins the wheel to the announced result', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 780 })
  await importList(page, ['A', 'B', 'C', 'D', 'E'])
  await page.getByRole('link', { name: 'Zum Generator' }).click()
  await page.getByRole('button', { name: 'Generieren' }).click()
  await expect(page.getByRole('button', { name: 'Dreht sich' })).toBeDisabled()
  const result = page.getByTestId('result')
  await expect(result).toBeVisible({ timeout: 12_000 })
  expect(await labelAtPointer(page)).toBe(await result.textContent())
  const label = await result.textContent()
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0)
  await page.keyboard.press('Escape')
  await expect(result).toBeHidden()
  await expect(page.getByRole('listitem')).toHaveCount(1)
  await expect(page.getByRole('listitem')).toContainText(label!)
})

test.describe('with reduced motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } })

  test('draws without replacement until empty and puts all back', async ({ page }) => {
    await importList(page, ['A', 'B', 'C', 'D'])
    await page.getByRole('link', { name: 'Zum Generator' }).click()
    await page.getByText('Ohne Zurücklegen').click()
    await page.getByRole('button', { name: 'Generieren' }).click()

    const result = page.getByTestId('result')
    const again = page.getByRole('button', { name: 'Nochmal' })
    const drawn: string[] = []
    for (let i = 1; i <= 4; i++) {
      await expect(page.getByRole('listitem', { includeHidden: true })).toHaveCount(i)
      const label = (await result.textContent())!
      expect(await labelAtPointer(page)).toBe(label)
      drawn.push(label)
      if (i < 4) await again.click()
    }
    expect(drawn.sort()).toEqual(['A', 'B', 'C', 'D'])

    await expect(again).toBeHidden()
    await page.getByRole('button', { name: 'Schließen' }).click()
    await expect(page.getByRole('heading', { name: 'Alles gezogen' })).toBeVisible()
    await page.getByRole('button', { name: 'Alle zurücklegen' }).first().click()
    await expect(page.getByText('4 von 4 übrig')).toBeVisible()

    await page.getByLabel('Verlauf löschen').click()
    await expect(page.getByText('Deine Ergebnisse erscheinen hier.')).toBeVisible()
  })
})

test('exports, rejects broken files and replaces the list', async ({ page }) => {
  await importList(page, ['A', 'B'])
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Exportieren' }).click()
  const path = await (await download).path()

  const input = page.getByTestId('import-file')
  await input.setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{}') })
  await expect(page.getByRole('status')).toContainText('kein gültiger Export')

  await input.setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: (await import('node:fs')).readFileSync(path) })
  await page.getByRole('dialog').getByRole('button', { name: 'Hinzufügen' }).click()
  await expect(page.getByRole('listitem')).toHaveText(['A', 'B', 'A', 'B'])

  await input.setInputFiles(importFile(['X']))
  await page.getByRole('button', { name: 'Liste ersetzen' }).click()
  await expect(page.getByRole('listitem')).toHaveText(['X'])
})

test('guides from the empty wheel to the options and remembers the language', async ({ page }) => {
  await page.goto('./')
  await page.getByRole('link', { name: 'Möglichkeiten eingeben' }).click()
  await page.getByRole('button', { name: 'Beispiele laden' }).click()
  await expect(page.getByRole('listitem')).toHaveCount(6)
  await page.getByRole('button', { name: 'Switch to English' }).click()
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Options', level: 1 })).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
})
