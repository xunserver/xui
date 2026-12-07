import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { expect, test } from '@playwright/test'

const repoRoot = path.resolve(fileURLToPath(new URL('../..', import.meta.url)))

test('server page renders XUI markup without a page-level use client directive', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'next-rsc', 'Next SSR proof')

  const pageSource = readFileSync(path.join(repoRoot, 'fixtures/next-rsc/app/page.tsx'), 'utf8')
  expect(pageSource.trimStart().startsWith("'use client'")).toBe(false)
  expect(pageSource).toContain("from '@xui/react/table'")
  expect(pageSource).toContain("from '@xui/react/card'")

  const response = await page.request.get('/')
  const html = await response.text()
  expect(html).toContain('server-button')
  expect(html).toContain('xui-button')
  expect(html).toContain('field-input')
  expect(html).toContain('xui-field-label')
  expect(html).toContain('server-field-input')
  expect(html).toContain('Server-rendered description')
  expect(html).toContain('Server-rendered error')
  expect(html).toContain('xui-dialog-trigger')
  expect(html).toContain('server-alert-trigger')
  expect(html).toContain('xui-alert-dialog-trigger')
  expect(html).toContain('server-card')
  expect(html).toContain('xui-card')
  expect(html).toContain('Server card header')
  expect(html).toContain('xui-breadcrumb')
  expect(html).toContain('aria-current="page"')
  expect(html).toContain('server-panel')
  expect(html).toContain('xui-panel')
  expect(html).toContain('xui-panel-header')
  expect(html).toContain('Server panel body')
  expect(html).toContain('server-table')
  expect(html).toContain('xui-table')
  expect(html).toContain('<th')
  expect(html).toContain('Symbol')
  expect(html).toContain('server-tabs')
  expect(html).toContain('xui-tabs-list')
  expect(html).toContain('xui-tabs-trigger')
  expect(html).toContain('xui-tabs-content')
  expect(html).toContain('Overview')
  expect(html).toContain('Server-rendered panel')
  expect(html).toContain('Activity')

  const serverInput = /<input[^>]*data-testid="server-field-input"[^>]*>/.exec(html)?.[0] ?? ''
  expect(serverInput).not.toBe('')
  const ssrDescribedBy = /aria-describedby="([^"]+)"/.exec(serverInput)?.[1] ?? ''
  const ssrIds = ssrDescribedBy.split(' ').filter(Boolean)
  expect(ssrIds.length).toBeGreaterThanOrEqual(2)
  for (const id of ssrIds) {
    expect(html).toContain(`id="${id}"`)
  }
  expect(html).toMatch(
    new RegExp(`id="${ssrIds[0]}"[^>]*>[^<]*Server-rendered description`),
  )

  const pageErrors: string[] = []
  page.on('pageerror', (error) => pageErrors.push(error.message))
  await page.goto('/')
  await expect(page.getByTestId('server-button')).toBeVisible()
  await expect(page.getByTestId('server-field-input')).toBeVisible()
  await expect(page.getByTestId('button-default')).toBeVisible()
  await expect(page.getByTestId('field-input')).toBeVisible()
  await expect(page.getByTestId('server-alert-trigger')).toBeVisible()
  await expect(page.getByTestId('server-card')).toBeVisible()
  await expect(page.getByTestId('server-panel')).toBeVisible()
  await expect(page.getByTestId('server-table')).toBeVisible()
  await expect(page.getByTestId('server-tabs')).toBeVisible()
  await expect(page.getByTestId('server-tabs').getByRole('tab', { name: 'Overview' })).toBeVisible()

  const hydrated = await page.getByTestId('server-field-input').evaluate((input) => {
    const ids = (input.getAttribute('aria-describedby') ?? '').split(' ').filter(Boolean)
    return {
      ids,
      missing: ids.filter((id) => document.getElementById(id) === null),
      descriptionText: ids
        .map((id) => document.getElementById(id)?.textContent ?? '')
        .filter(Boolean),
    }
  })
  expect(hydrated.ids).toEqual(ssrIds)
  expect(hydrated.missing).toEqual([])
  expect(hydrated.descriptionText).toContain('Server-rendered description')
  expect(pageErrors).toEqual([])
})
