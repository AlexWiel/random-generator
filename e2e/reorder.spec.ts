import { expect, test, type Page } from '@playwright/test'
import { importList } from './helpers'

const rows = (page: Page) => page.getByRole('listitem')

async function dragRow(page: Page, from: number, to: number) {
  const handles = page.getByTestId('drag-handle')
  await handles.nth(Math.max(from, to)).scrollIntoViewIfNeeded()
  const start = (await handles.nth(from).boundingBox())!
  const end = (await handles.nth(to).boundingBox())!
  const x = start.x + start.width / 2
  await page.mouse.move(x, start.y + start.height / 2)
  await page.mouse.down()
  // Paced like a hand: the list reorders between frames, not within one.
  for (let step = 1; step <= 20; step++) {
    await page.mouse.move(x, start.y + start.height / 2 + ((end.y - start.y) * step) / 20)
    await page.waitForTimeout(16)
  }
  await page.mouse.up()
}

for (const [name, viewport] of [
  ['desktop', { width: 1200, height: 900 }],
  ['phone', { width: 375, height: 1300 }],
] as const) {
  test(`reorders by drag and drop on a ${name} screen and keeps the order`, async ({ page }) => {
    await page.setViewportSize(viewport)
    await importList(page, ['A', 'B', 'C', 'D'])
    await dragRow(page, 0, 2)
    await expect(rows(page)).toHaveText(['B', 'C', 'A', 'D'])
    await page.waitForTimeout(500)
    await dragRow(page, 3, 0)
    await expect(rows(page)).toHaveText(['D', 'B', 'C', 'A'])
    // The list shows the new order at once; give the browser a moment to store it.
    await page.waitForTimeout(300)
    await page.reload()
    await expect(rows(page)).toHaveText(['D', 'B', 'C', 'A'])

    await page.getByLabel('A nach oben').click()
    await expect(rows(page)).toHaveText(['D', 'B', 'A', 'C'])
  })
}

test('reorders right after loading on a slow connection', async ({ page }) => {
  // Only the entry script arrives quickly; anything the app fetches later is late.
  await page.route(/assets\/(?!index-).*\.js/, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 3000))
    await route.continue().catch(() => {})
  })
  await importList(page, ['A', 'B', 'C', 'D'])
  await dragRow(page, 0, 2)
  await expect(rows(page)).toHaveText(['B', 'C', 'A', 'D'])
})

test('clicking the title edits the option', async ({ page }) => {
  await importList(page, ['Pizza', 'Tee'])
  await page.getByRole('button', { name: 'Tee', exact: true }).click()
  const name = page.getByLabel('Name', { exact: true })
  await expect(name).toHaveValue('Tee')
  await expect(name).toBeFocused()
  await name.fill('Kaffee')
  await name.press('Enter')
  await expect(rows(page)).toHaveText(['Pizza', 'Kaffee'])
})

test.describe('by touch', () => {
  test.use({ viewport: { width: 412, height: 839 }, hasTouch: true, isMobile: true })

  test('reorders with the very first drag after loading', async ({ page }) => {
    await importList(page, ['A', 'B', 'C', 'D'])
    await page.reload()
    const handle = page.getByTestId('drag-handle').first()
    await handle.evaluate((element) => scrollTo(0, element.getBoundingClientRect().top + scrollY - 100))
    await page.waitForTimeout(300)
    const box = (await handle.boundingBox())!
    const x = box.x + box.width / 2
    const y = box.y + box.height / 2
    const session = await page.context().newCDPSession(page)
    const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', at?: number) =>
      session.send('Input.dispatchTouchEvent', { type, touchPoints: at === undefined ? [] : [{ x, y: at }] })
    await touch('touchStart', y)
    for (let distance = 0; distance <= 150; distance += 6) {
      await touch('touchMove', y + distance)
      await page.waitForTimeout(16)
    }
    await touch('touchEnd')
    await expect(rows(page)).toHaveText(['B', 'C', 'A', 'D'])
  })
})
