/*
 * Shared pixel detector for Tabs hover/focus/marker assertions.
 *
 * It samples the rendered trigger screenshot instead of inspecting CSS
 * implementation details. Foreground text is measured only inside the text
 * glyph bounding box, excluding borders, padding, hover background, marker,
 * and hairline; the hairline, marker, and focus ring are sampled separately.
 */

function parseRgb(value) {
  const match = value.match(/rgba?\(([^)]+)\)/)
  if (match === null) throw new Error(`unsupported color: ${value}`)
  const parts = match[1].split(',').map((part) => Number(part.trim()))
  return [parts[0], parts[1], parts[2], parts[3] ?? 1]
}

function maxChannelDifference(left, right) {
  return Math.max(
    Math.abs(left[0] - right[0]),
    Math.abs(left[1] - right[1]),
    Math.abs(left[2] - right[2]),
  )
}

export async function measureTabsTrigger(page, target) {
  const metrics = await target.evaluate((element) => {
    const rect = element.getBoundingClientRect()
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
    let union = null
    while (walker.nextNode()) {
      const node = walker.currentNode
      if (node.textContent === null || node.textContent.trim() === '') continue
      const range = document.createRange()
      range.selectNodeContents(node)
      for (const box of range.getClientRects()) {
        if (box.width <= 0 || box.height <= 0) continue
        union =
          union === null
            ? { left: box.left, top: box.top, right: box.right, bottom: box.bottom }
            : {
                left: Math.min(union.left, box.left),
                top: Math.min(union.top, box.top),
                right: Math.max(union.right, box.right),
                bottom: Math.max(union.bottom, box.bottom),
              }
      }
    }
    const probe = document.createElement('span')
    probe.style.position = 'absolute'
    probe.style.visibility = 'hidden'
    element.appendChild(probe)
    const token = (name) => {
      probe.style.color = `var(${name})`
      return getComputedStyle(probe).color
    }
    const divider = token('--x-divider')
    const primary = token('--x-primary')
    const focusRing = token('--x-focus-ring')
    probe.remove()
    const style = getComputedStyle(element)
    return {
      width: rect.width,
      height: rect.height,
      scale: window.devicePixelRatio,
      textBox:
        union === null
          ? {
              x: 2,
              y: 2,
              width: Math.max(1, rect.width - 4),
              height: Math.max(1, rect.height - 4),
            }
          : {
              x: union.left - rect.left,
              y: union.top - rect.top,
              width: union.right - union.left,
              height: union.bottom - union.top,
            },
      color: style.color,
      divider,
      primary,
      focusRing,
      backgroundImage: style.backgroundImage,
      outline: {
        width: style.outlineWidth,
        style: style.outlineStyle,
        offset: style.outlineOffset,
        color: style.outlineColor,
      },
      focusVisible: element.matches(':focus-visible'),
    }
  })
  const screenshot = await target.screenshot({ animations: 'disabled', caret: 'hide' })
  const analysis = await page.evaluate(
    async ({ base64, metrics: m }) => {
      const image = new Image()
      image.src = `data:image/png;base64,${base64}`
      await image.decode()
      const canvas = document.createElement('canvas')
      canvas.width = image.width
      canvas.height = image.height
      const context = canvas.getContext('2d')
      if (context === null) throw new Error('2d context unavailable')
      context.drawImage(image, 0, 0)
      const data = context.getImageData(0, 0, canvas.width, canvas.height).data
      const width = canvas.width
      const height = canvas.height
      const scaleX = width / m.width
      const scaleY = height / m.height
      const pixel = (x, y) => {
        const clampedX = Math.max(0, Math.min(width - 1, x))
        const clampedY = Math.max(0, Math.min(height - 1, y))
        const index = (clampedY * width + clampedX) * 4
        return [data[index], data[index + 1], data[index + 2]]
      }
      const key = (rgb) => `${rgb[0]},${rgb[1]},${rgb[2]}`
      const maxDiff = (a, b) =>
        Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]), Math.abs(a[2] - b[2]))
      const modeColor = (pixels) => {
        const counts = new Map()
        for (const rgb of pixels) {
          const k = key(rgb)
          counts.set(k, (counts.get(k) ?? 0) + 1)
        }
        let best = null
        let bestCount = -1
        for (const [k, count] of counts) {
          if (count > bestCount) {
            best = k.split(',').map(Number)
            bestCount = count
          }
        }
        return best ?? [0, 0, 0]
      }

      const x0 = Math.max(0, Math.floor(m.textBox.x * scaleX))
      const y0 = Math.max(0, Math.floor(m.textBox.y * scaleY))
      const x1 = Math.min(width, Math.ceil((m.textBox.x + m.textBox.width) * scaleX))
      const y1 = Math.min(height, Math.ceil((m.textBox.y + m.textBox.height) * scaleY))
      const textPixels = []
      for (let y = y0; y < y1; y += 1) {
        for (let x = x0; x < x1; x += 1) textPixels.push(pixel(x, y))
      }
      const dominant = modeColor(textPixels)
      let foreground = 0
      const foregroundThreshold = 60
      for (const rgb of textPixels) {
        if (maxDiff(rgb, dominant) >= foregroundThreshold) foreground += 1
      }

      // Bottom 1 CSS px across the middle of the trigger.
      const hairlinePixels = []
      const hairlineRowCount = Math.max(1, Math.round(scaleY))
      const bottomStart = Math.max(0, height - hairlineRowCount)
      const left = Math.floor(width * 0.2)
      const right = Math.ceil(width * 0.8)
      for (let y = bottomStart; y < height; y += 1) {
        for (let x = left; x < right; x += 1) hairlinePixels.push(pixel(x, y))
      }
      const hairlineColor = modeColor(hairlinePixels)

      // Selected marker: bottom 2 CSS px at the horizontal center.
      const centerX = Math.floor(width / 2)
      const markerRows = Math.max(1, Math.round(2 * scaleY))
      const markerPixels = []
      for (let y = Math.max(0, height - markerRows); y < height; y += 1) {
        markerPixels.push(pixel(centerX, y))
      }

      // Focus ring pixels excluding the bottom marker band.
      const focusRgb = m.focusRing
        .match(/rgba?\(([^)]+)\)/)[1]
        .split(',')
        .slice(0, 3)
        .map((part) => Number(part.trim()))
      const focusBandExclude = Math.round(3 * scaleY)
      let focusRingPixels = 0
      for (let y = 0; y < height - focusBandExclude; y += 1) {
        for (let x = 0; x < width; x += 1) {
          if (maxDiff(pixel(x, y), focusRgb) <= 12) focusRingPixels += 1
        }
      }

      return {
        imageWidth: width,
        imageHeight: height,
        textAreaPixels: textPixels.length,
        textDominantColor: key(dominant),
        textForegroundPixels: foreground,
        hairlineColor: key(hairlineColor),
        hairlineRows: hairlineRowCount,
        markerColors: markerPixels.map(key),
        focusRingPixels,
      }
    },
    { base64: screenshot.toString('base64'), metrics },
  )
  const scale = Math.max(1, Math.round(metrics.scale))
  const textVisible =
    analysis.textForegroundPixels >= Math.max(8, Math.round(analysis.textAreaPixels * 0.01))
  const hairlineMatch =
    maxChannelDifference(
      parseRgb(`rgb(${analysis.hairlineColor})`),
      parseRgb(metrics.divider),
    ) <= 4
  const markerExpectedRows = 2 * scale
  const markerMatch =
    analysis.markerColors.length === markerExpectedRows &&
    analysis.markerColors.every(
      (color) =>
        maxChannelDifference(parseRgb(`rgb(${color})`), parseRgb(metrics.primary)) <= 4,
    )
  const focusRingVisible =
    metrics.focusVisible &&
    metrics.outline.width === '2px' &&
    metrics.outline.offset === '-2px' &&
    analysis.focusRingPixels >= 20 * scale
  return {
    ...metrics,
    ...analysis,
    screenshot,
    checks: {
      textVisible,
      hairlineMatch,
      markerMatch,
      focusRingVisible,
    },
  }
}

export function assertCleanHover(result) {
  if (!result.checks.textVisible) {
    throw new Error(
      `foreground text not visible in text area: ${result.textForegroundPixels}/${result.textAreaPixels} pixels, dominant ${result.textDominantColor}`,
    )
  }
  if (!result.checks.hairlineMatch) {
    throw new Error(
      `bottom hairline expected ${result.divider}, got rgb(${result.hairlineColor})`,
    )
  }
}

export function assertInjectedOcclusionFails(result) {
  if (result.backgroundImage === 'none') {
    throw new Error('injected occlusion must keep a non-none background-image for the control case')
  }
  if (result.checks.textVisible) {
    throw new Error(
      `occluded hover unexpectedly still reported visible text: ${result.textForegroundPixels}/${result.textAreaPixels} pixels`,
    )
  }
}

const OCCLUSION_STYLE = `
  .x-tabs-trigger:hover::before {
    content: '';
    position: absolute;
    inset: 0;
    background-color: var(--x-muted);
  }
`

export async function runTabsPixelCase(browser, baseURL, theme, scale) {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    deviceScaleFactor: scale,
  })
  await context.addInitScript(
    ({ themeName }) => {
      window.localStorage.setItem('x-docs-theme', themeName)
      window.localStorage.setItem('x-docs-density', 'default')
      window.localStorage.setItem('x-docs-lang', 'en')
    },
    { themeName: theme },
  )
  const page = await context.newPage()
  const url = new URL('/en/components/tabs/', baseURL).toString()
  await page.goto(url)
  const frame = page.getByTestId('docs-example-tabs-basic')
  await frame.waitFor()
  await page.evaluate(() => document.fonts.ready)
  const tabs = frame.locator('.x-tabs').first()
  const orders = tabs.getByRole('tab', { name: 'Orders' })
  const overview = tabs.getByRole('tab', { name: 'Overview' })
  await page.mouse.move(1, 1)

  await orders.hover()
  await page.waitForTimeout(160)
  const cleanHover = await measureTabsTrigger(page, orders)

  await overview.hover()
  await page.waitForTimeout(160)
  const active = await measureTabsTrigger(page, overview)

  await page.mouse.move(1, 1)
  const styleHandle = await page.addStyleTag({ content: OCCLUSION_STYLE })
  await orders.hover()
  await page.waitForTimeout(160)
  const injected = await measureTabsTrigger(page, orders)
  await styleHandle.evaluate((element) => element.remove())
  await page.mouse.move(1, 1)
  await orders.hover()
  await page.waitForTimeout(160)
  const restored = await measureTabsTrigger(page, orders)

  await page.mouse.move(1, 1)
  await page.evaluate(() => document.activeElement?.blur())
  await orders.evaluate((element) => element.focus())
  await page.keyboard.press('Shift+Tab')
  await page.keyboard.press('Tab')
  await orders.hover()
  await page.waitForTimeout(160)
  const focusHover = await measureTabsTrigger(page, orders)

  await context.close()
  return { theme, scale, cleanHover, active, focusHover, injected, restored }
}

export function validateTabsPixelCase(result) {
  assertCleanHover(result.cleanHover)
  if (!result.active.checks.textVisible || !result.active.checks.markerMatch) {
    throw new Error(
      `active tab check failed: text=${result.active.checks.textVisible}, marker=${result.active.checks.markerMatch}, markerColors=${result.active.markerColors.join('|')}, primary=${result.active.primary}`,
    )
  }
  if (!result.focusHover.checks.textVisible || !result.focusHover.checks.focusRingVisible) {
    throw new Error(
      `focus+hover check failed: text=${result.focusHover.checks.textVisible}, focus=${result.focusHover.checks.focusRingVisible}, ringPixels=${result.focusHover.focusRingPixels}`,
    )
  }
  assertInjectedOcclusionFails(result.injected)
  assertCleanHover(result.restored)
}
