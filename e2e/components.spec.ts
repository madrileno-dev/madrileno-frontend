import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

const prod = process.env.E2E_PROD === '1'

async function open(page: Page, colorScheme: 'light' | 'dark') {
  await page.emulateMedia({ colorScheme })
  await page.goto('/dev/components')
  await page.getByRole('heading', { name: 'Components' }).waitFor()
}

async function violations(page: Page) {
  await page.evaluate(
    'Promise.allSettled(document.getAnimations().filter((a) => a.effect.getComputedTiming().endTime !== Infinity).map((a) => a.finished))',
  )
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()
  return results.violations
}

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`shared components in ${colorScheme} mode`, () => {
    test.skip(prod, 'the page exists only in development')

    test('have no accessibility violations', async ({ page }) => {
      await open(page, colorScheme)
      expect(await violations(page)).toEqual([])
    })

    test('the menu works with the keyboard', async ({ page }) => {
      await open(page, colorScheme)
      const trigger = page.getByRole('button', { name: 'Actions' })
      await trigger.press('Enter')
      await expect(page.getByRole('menu')).toBeVisible()
      expect(await violations(page)).toEqual([])
      await page.keyboard.press('Escape')
      await expect(page.getByRole('menu')).toBeHidden()
      await expect(trigger).toBeFocused()
    })

    test('the confirmation keeps the focus until it closes', async ({ page }) => {
      await open(page, colorScheme)
      const trigger = page.getByRole('button', { name: 'Delete order' })
      const dialog = page.getByRole('alertdialog', { name: 'Delete this order?' })
      await trigger.press('Enter')
      await expect(dialog).toBeVisible()
      expect(await violations(page)).toEqual([])
      const cancel = dialog.getByRole('button', { name: 'Cancel' })
      const confirm = dialog.getByRole('button', { name: 'Delete' })
      await confirm.hover()
      expect(await violations(page)).toEqual([])
      await expect(cancel).toBeFocused()
      await page.keyboard.press('Tab')
      await expect(confirm).toBeFocused()
      await page.keyboard.press('Tab')
      await expect(cancel).toBeFocused()
      await page.keyboard.press('Escape')
      await expect(dialog).toBeHidden()
      await expect(trigger).toBeFocused()
    })
  })
}

test('a disabled button that keeps the focus looks disabled', async ({ page }) => {
  test.skip(prod, 'the page exists only in development')
  await open(page, 'light')
  const button = page.getByRole('button', { name: 'Saving…' })
  await button.focus()
  await expect(button).toBeFocused()
  await expect(button).toHaveCSS('opacity', '0.5')
})

test('the components page is not in a production build', async ({ page }) => {
  test.skip(!prod, 'needs the production build')
  await page.goto('/dev/components')
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible()
})
