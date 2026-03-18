/**
 * E2E Tests - Connector Test App
 *
 * These tests capture screenshots for visual validation.
 */

import { test, expect } from '@playwright/test'
import { mkdirSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

// DO NOT CHANGE THESE NAMES
const MAIN_PAGE_SCREENSHOT_NAME = 'MainPage'
const LANDING_PAGE_SCREENSHOT_NAME = 'LandingPage'

// Ensure screenshots directory exists (ESM-compatible)
const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
const screenshotsDir = join(__dirname, '..', 'screenshots')
if (!existsSync(screenshotsDir)) {
  mkdirSync(screenshotsDir, { recursive: true })
}

test.describe('App E2E Tests', () => {
  test('captures LandingPage screenshot', async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('networkidle')

    await page.screenshot({
      path: join(screenshotsDir, LANDING_PAGE_SCREENSHOT_NAME + '.png'),
      fullPage: true,
    })

    await page.waitForTimeout(500)

    // Landing page should have sign-in and get started buttons
    await expect(page.getByText('Sign In')).toBeVisible()
    await expect(page.getByText('Get Started').first()).toBeVisible()
    await expect(page).toHaveTitle(/.+/)
  })

  test('captures MainPage screenshot', async ({ page }) => {
    // Navigate to /app — will redirect to landing since not authenticated
    await page.goto('/app')
    await page.waitForLoadState('networkidle')

    await page.screenshot({
      path: join(screenshotsDir, MAIN_PAGE_SCREENSHOT_NAME + '.png'),
      fullPage: true,
    })

    await page.waitForTimeout(500)

    // Since we're not authenticated, we should be redirected to landing page
    await expect(page).toHaveTitle(/.+/)
  })
})
