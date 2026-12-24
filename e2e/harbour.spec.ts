import { expect, test } from '@playwright/test'
import fs from 'node:fs'
import path from 'node:path'

const artifacts = '/opt/cursor/artifacts'

test.beforeAll(() => {
  fs.mkdirSync(artifacts, { recursive: true })
})

test('desktop harbour explorer, drawer, amenities, moods, engine modal', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))

  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/?qa=1')
  await expect(page.getByTestId('map-stage')).toBeVisible()
  await page.waitForFunction(() => window.__HP_MAP_READY === true, null, { timeout: 60_000 })
  await expect(page.locator('canvas.maplibregl-canvas')).toBeVisible()
  await page.waitForTimeout(3500)

  await page.screenshot({ path: path.join(artifacts, '01-desktop-harbour-hero.png'), fullPage: false, animations: 'disabled', timeout: 60_000 })

  await expect(page.getByTestId('rail-toggle')).toBeVisible()
  await page.getByTestId('rail-toggle').click()
  await expect(page.getByTestId('listings-rail')).toHaveClass(/is-collapsed/)
  await page.getByTestId('rail-toggle').click()
  await expect(page.getByTestId('card-HP-01')).toBeVisible()

  await page.getByTestId('card-HP-01').click()
  await expect(page.getByTestId('property-drawer')).toBeVisible()
  await expect(page.getByText('Placeholder listing — concept only').first()).toBeVisible()
  await expect(page.getByTestId('drawer-hero')).toBeVisible()
  await page.waitForFunction(() => {
    const img = document.querySelector('[data-testid="drawer-hero"]')
    return img instanceof HTMLImageElement && img.complete && img.naturalWidth > 0 && getComputedStyle(img).opacity === '1'
  })
  await page.waitForFunction(() => window.__HP_FOOTPRINT === true)
  await page.waitForTimeout(2800)
  await page.getByTestId('toggle-floorplan').click()
  await expect(page.getByText('Indicative floorplan — not to scale')).toBeVisible()
  await expect(page.getByTestId('duty-result')).toContainText('$637,237')
  await page.getByTestId('amenity-cat-parks').click()
  await page.getByTestId('amenity-cat-ferry').click()
  await page.locator('.drawer-body').evaluate((node) => { node.scrollTop = 0 })
  await page.waitForFunction(() => {
    const marker = document.querySelector('[data-testid="marker-HP-01"]')
    if (!(marker instanceof HTMLElement)) return false
    const rect = marker.getBoundingClientRect()
    return rect.left > 430 && rect.right < 980 && rect.top > 220 && rect.bottom < 760
  }, null, { timeout: 20_000 })
  await page.waitForTimeout(800)

  const pills = await page.locator('[data-testid="neighbourhood-pills"]').boundingBox()
  const drawer = await page.getByTestId('property-drawer').boundingBox()
  const rail = await page.getByTestId('listings-rail').boundingBox()
  const attrib = await page.locator('.maplibregl-ctrl-attrib').boundingBox()
  expect(pills && drawer && pills.x + pills.width).toBeLessThanOrEqual((drawer?.x ?? 0) + 1)
  expect(attrib && rail && attrib.x).toBeGreaterThanOrEqual((rail?.x ?? 0) + (rail?.width ?? 0) - 1)
  expect(attrib && drawer && attrib.x + attrib.width).toBeLessThanOrEqual((drawer?.x ?? 0) + 1)

  await page.screenshot({ path: path.join(artifacts, '02-desktop-property-drawer.png'), fullPage: false, animations: 'disabled', timeout: 60_000 })

  await page.getByTestId('mood-dusk').click()
  await page.waitForTimeout(3500)
  await page.getByTestId('mood-night').click()
  await page.waitForTimeout(3500)
  await page.screenshot({ path: path.join(artifacts, '03-night-mood.png'), fullPage: false, animations: 'disabled', timeout: 90_000 })

  await page.getByTestId('engine-google').click()
  await expect(page.getByTestId('overlay-engine')).toBeVisible()
  await expect(page.getByTestId('google-key-input')).toBeVisible()
  await page.getByTestId('overlay-engine').getByRole('button', { name: 'Close' }).click()

  expect(errors, errors.join('\n')).toEqual([])
})

test('mobile layout renders map and listings sheet', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/?qa=1')
  await page.waitForFunction(() => window.__HP_MAP_READY === true, null, { timeout: 60_000 })
  await expect(page.getByTestId('listings-rail')).toBeVisible()
  await expect(page.getByTestId('mobile-controls')).toBeVisible()
  await expect(page.getByTestId('mobile-amenities')).toBeVisible()
  await expect(page.getByTestId('preset-aerial')).toBeHidden()
  await expect(page.getByTestId('amenity-cat-parks')).toBeHidden()
  await page.waitForTimeout(2500)

  const clearRatio = await page.evaluate(() => {
    const width = window.innerWidth
    const height = window.innerHeight
    let clear = 0
    let total = 0
    for (let y = 4; y < height; y += 12) {
      for (let x = 4; x < width; x += 12) {
        total += 1
        const el = document.elementFromPoint(x, y)
        if (el instanceof HTMLCanvasElement || el?.closest('.maplibregl-canvas-container')) clear += 1
      }
    }
    return clear / total
  })
  expect(clearRatio).toBeGreaterThanOrEqual(0.75)

  await page.screenshot({ path: path.join(artifacts, '04-mobile-harbour.png'), fullPage: false, animations: 'disabled', timeout: 60_000 })

  await page.getByTestId('mobile-controls').click()
  await expect(page.getByTestId('preset-aerial')).toBeVisible()
  await page.getByTestId('mobile-amenities').click()
  await expect(page.getByTestId('amenity-cat-parks')).toBeVisible()
  await expect(page.getByTestId('preset-aerial')).toBeHidden()

  expect(errors, errors.join('\n')).toEqual([])
})
