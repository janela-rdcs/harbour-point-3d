import { expect, test, type Page } from '@playwright/test'
import fs from 'node:fs'
import path from 'node:path'

const artifacts = '/opt/cursor/artifacts'

test.beforeAll(() => {
  fs.mkdirSync(artifacts, { recursive: true })
})

async function collectIssues(page: Page) {
  const errors: string[] = []
  const missing: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text())
  })
  page.on('response', (response) => {
    const url = response.url()
    if (response.status() === 404 && /localhost|127\.0\.0\.1/.test(url) && !url.includes('openfreemap') && !url.includes('amazonaws')) {
      missing.push(`${response.status()} ${url}`)
    }
  })
  return { errors, missing }
}

async function assertMap(page: Page) {
  await expect(page.getByTestId('map-stage')).toBeVisible()
  await page.waitForFunction(() => window.__HP_MAP_READY === true, null, { timeout: 60_000 })
  const canvas = page.locator('canvas.maplibregl-canvas')
  await expect(canvas).toBeVisible()
  const box = await canvas.boundingBox()
  expect(box?.width ?? 0).toBeGreaterThan(200)
  expect(box?.height ?? 0).toBeGreaterThan(200)
}

async function clearMapRatio(page: Page) {
  return page.evaluate(() => {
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
}

for (const route of [
  { path: '/editorial/', name: 'editorial', card: 'card-HP-01' },
  { path: '/monolith/', name: 'monolith', card: 'card-HP-01' },
  { path: '/pavilion/', name: 'pavilion', card: 'card-HP-01' },
] as const) {
  test(`${route.name} desktop visual QA`, async ({ page }) => {
    const issues = await collectIssues(page)
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto(`${route.path}?qa=1`)
    await assertMap(page)
    await expect(page.getByTestId('version-switcher')).toBeVisible()
    await page.waitForTimeout(2800)
    await page.screenshot({
      path: path.join(artifacts, `${route.name}_desktop.png`),
      fullPage: false,
      animations: 'disabled',
    })

    if (route.name === 'editorial') {
      await page.getByTestId(route.card).click()
      await page.getByTestId('open-dossier').click()
    } else if (route.name === 'monolith') {
      await expect(page.getByTestId('telemetry-hud')).toBeVisible()
      await page.getByTestId(route.card).click()
      await expect(page.getByTestId('telemetry-hud')).toBeVisible()
      await page.getByTestId('sun-golden').click()
      await page.getByTestId('ring-300').click()
      await page.getByTestId('open-dossier').click()
    } else {
      await page.getByTestId('chapter-bridge').click()
      await page.getByTestId(route.card).click()
    }

    await expect(page.getByTestId('property-drawer')).toBeVisible()
    await expect(page.getByTestId('drawer-hero')).toBeVisible()
    await expect(page.getByTestId('drawer-hero')).toHaveAttribute('src', /01-kirribilli-waterfront-ext/)
    await page.waitForFunction(() => {
      const img = document.querySelector('[data-testid="drawer-hero"]')
      return img instanceof HTMLImageElement && img.complete && img.naturalWidth > 0 && getComputedStyle(img).opacity === '1'
    })
    await expect(page.getByTestId('duty-result')).toBeVisible()
    await page.waitForTimeout(1800)
    await page.screenshot({
      path: path.join(artifacts, `${route.name}_desktop_dossier.png`),
      fullPage: false,
      animations: 'disabled',
    })

    expect(issues.errors, issues.errors.join('\n')).toEqual([])
    expect(issues.missing, issues.missing.join('\n')).toEqual([])
  })

  test(`${route.name} mobile visual QA`, async ({ page }) => {
    const issues = await collectIssues(page)
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(`${route.path}?qa=1`)
    await assertMap(page)
    await page.waitForTimeout(2200)
    const ratio = await clearMapRatio(page)
    expect(ratio).toBeGreaterThanOrEqual(route.name === 'editorial' ? 0.28 : 0.42)
    if (route.name === 'pavilion') {
      await expect(page.getByTestId('chapter-inspection')).toBeVisible()
      const inspect = await page.getByTestId('chapter-inspection').boundingBox()
      expect(inspect && inspect.x + inspect.width).toBeLessThanOrEqual(390)
    }
    await page.screenshot({
      path: path.join(artifacts, `${route.name}_mobile.png`),
      fullPage: false,
      animations: 'disabled',
    })
    expect(issues.errors, issues.errors.join('\n')).toEqual([])
    expect(issues.missing, issues.missing.join('\n')).toEqual([])
  })

  test(`${route.name} tablet visual QA`, async ({ page }) => {
    const issues = await collectIssues(page)
    await page.setViewportSize({ width: 768, height: 1024 })
    await page.goto(`${route.path}?qa=1`)
    await assertMap(page)
    await page.waitForTimeout(1800)
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)
    expect(overflow).toBeFalsy()
    await page.screenshot({
      path: path.join(artifacts, `${route.name}_tablet.png`),
      fullPage: false,
      animations: 'disabled',
    })
    expect(issues.errors, issues.errors.join('\n')).toEqual([])
    expect(issues.missing, issues.missing.join('\n')).toEqual([])
  })
}

test('editorial mobile story to map dossier', async ({ page }) => {
  const issues = await collectIssues(page)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/editorial/?qa=1')
  await assertMap(page)
  await page.getByTestId('view-story').click()
  await page.getByTestId('card-HP-01').click()
  await expect(page.getByTestId('editorial-map-dock')).toBeVisible()
  await page.getByTestId('open-dossier').click()
  await expect(page.getByTestId('property-drawer')).toBeVisible()
  await expect(page.getByTestId('drawer-hero')).toHaveAttribute('src', /01-kirribilli-waterfront-ext/)
  await page.waitForFunction(() => {
    const img = document.querySelector('[data-testid="drawer-hero"]')
    return img instanceof HTMLImageElement && img.complete && img.naturalWidth > 0 && getComputedStyle(img).opacity === '1'
  })
  expect(issues.errors, issues.errors.join('\n')).toEqual([])
  expect(issues.missing, issues.missing.join('\n')).toEqual([])
})

test('classic smoke check and version switcher', async ({ page }) => {
  const issues = await collectIssues(page)
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/?qa=1')
  await assertMap(page)
  await expect(page.getByTestId('version-switcher')).toBeVisible()
  await page.getByTestId('version-editorial').click()
  await expect(page).toHaveURL(/editorial/)
  await assertMap(page)
  expect(issues.errors, issues.errors.join('\n')).toEqual([])
})
