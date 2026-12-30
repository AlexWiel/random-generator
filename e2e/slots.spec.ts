import { expect, test, type Page } from '@playwright/test'
import { importList } from './helpers'

const lever = (page: Page) => page.getByRole('button', { name: 'Hebel ziehen' })
const result = (page: Page) => page.getByTestId('result')

/** Labels of the tiles behind the middle of the payline, one per reel. */
const payline = (page: Page) =>
  page.getByTestId('payline').evaluate((line) => {
    const box = line.getBoundingClientRect()
    const middle = box.top + box.height / 2
    return [...document.querySelectorAll('[data-testid=reel]')].map((reel) => {
      const labels = [...reel.querySelectorAll('span.truncate')]
      const tile = labels.find((label) => {
        const { top, bottom } = label.parentElement!.getBoundingClientRect()
        return top < middle && bottom > middle
      })
      return tile?.textContent
    })
  })

async function openSlots(page: Page, labels: string[]) {
  await importList(page, labels)
  await page.getByRole('link', { name: 'Bandit' }).click()
  await expect(lever(page)).toBeVisible()
}

async function dragLever(page: Page, share: number) {
  const box = (await lever(page).boundingBox())!
  const x = box.x + box.width / 2
  const y = box.y + box.height * 0.13
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x, y + box.height * 0.74 * share, { steps: 8 })
  await page.mouse.up()
}

test('pulling the lever shows the result on all three reels', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 })
  await openSlots(page, ['A', 'B', 'C', 'D', 'E'])
  // Navigation and settings share one line even on phones.
  const headerTops = await page.locator('header :is(a, button)').evaluateAll((all) => all.map((item) => item.getBoundingClientRect().top))
  expect(new Set(headerTops).size).toBe(1)

  // Letting go too early does not start the machine.
  await dragLever(page, 0.3)
  await expect(page.getByRole('button', { name: 'Generieren' })).toBeEnabled()

  await dragLever(page, 0.9)
  await expect(page.getByRole('button', { name: 'Dreht sich' })).toBeDisabled()
  await expect(result(page)).toBeVisible({ timeout: 12_000 })
  const label = (await result(page).textContent())!
  expect(await payline(page)).toEqual([label, label, label])
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0)

  await page.getByRole('button', { name: 'Schließen' }).click()
  await expect(page.getByRole('listitem')).toHaveCount(1)
  await expect(page.getByRole('listitem')).toContainText(label)
  // The options page leads back to the mode used last.
  await page.getByRole('link', { name: 'Möglichkeiten' }).click()
  await page.getByRole('link', { name: 'Zum Generator' }).click()
  await expect(lever(page)).toBeVisible()
})

test('switching modes discards a running spin', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await openSlots(page, ['A', 'B', 'C'])
  await lever(page).click()
  await expect(page.getByRole('button', { name: 'Dreht sich' })).toBeVisible()
  await page.getByRole('link', { name: 'Rad', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Generieren' })).toBeEnabled()
  await page.waitForTimeout(5000)
  await expect(result(page)).toBeHidden()
  await expect(page.getByText('Deine Ergebnisse erscheinen hier.')).toBeVisible()
  expect(errors).toEqual([])
})

test.describe('with reduced motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } })

  test('draws by keyboard without replacement until empty', async ({ page }) => {
    await openSlots(page, ['A', 'B', 'C'])
    await page.getByText('Ohne Zurücklegen').click()
    const drawn: string[] = []
    for (let i = 1; i <= 3; i++) {
      await lever(page).focus()
      await page.keyboard.press('Enter')
      await expect(result(page)).toBeVisible()
      const label = (await result(page).textContent())!
      expect(await payline(page)).toEqual([label, label, label])
      drawn.push(label)
      await expect(page.getByRole('listitem', { includeHidden: true })).toHaveCount(i)
      await page.keyboard.press('Escape')
      await expect(result(page)).toBeHidden()
    }
    expect(drawn.sort()).toEqual(['A', 'B', 'C'])
    await expect(page.getByRole('heading', { name: 'Alles gezogen' })).toBeVisible()
  })
})

test.describe('with a long name on a phone', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' }, viewport: { width: 360, height: 740 } })

  test('nothing widens the page', async ({ page }) => {
    const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
    await openSlots(page, ['Schwarzwälder Kirschtorte mit extra viel Sahne', 'Donaudampfschifffahrtsgesellschaftskapitänsmütze'])
    await page.getByText('Ohne Zurücklegen').click()
    for (let i = 1; i <= 2; i++) {
      await lever(page).click()
      await expect(result(page)).toBeVisible()
      await expect(page.getByRole('listitem', { includeHidden: true })).toHaveCount(i)
      expect(await overflow()).toBe(0)
      await page.keyboard.press('Escape')
    }
    await page.getByRole('link', { name: 'Möglichkeiten' }).click()
    await expect(page.getByRole('listitem')).toHaveCount(2)
    expect(await overflow()).toBe(0)
  })
})
