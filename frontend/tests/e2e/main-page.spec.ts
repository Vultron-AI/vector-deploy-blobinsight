/**
 * E2E Tests - Main Page UI Elements
 *
 * Tests for the landing page and main app page structure.
 */

import { test, expect } from '@playwright/test'

test.describe('Landing Page', () => {
  test('shows sign-in button', async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    await expect(page.getByText('Sign In')).toBeVisible()
  })

  test('shows get started button', async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    await expect(page.getByText('Get Started').first()).toBeVisible()
  })

  test('shows app name', async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    await expect(page.getByText('Connector Test App')).toBeVisible()
  })

  test('shows features section', async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    await expect(page.getByText('Three Vector services, one seamless flow')).toBeVisible()
  })
})

test.describe('Main Page (unauthenticated)', () => {
  test('redirects to landing when not authenticated', async ({ page }) => {
    await page.goto('/app')
    await page.waitForLoadState('networkidle')
    // Should be redirected to landing page
    await expect(page.getByText('Sign In')).toBeVisible()
  })
})
