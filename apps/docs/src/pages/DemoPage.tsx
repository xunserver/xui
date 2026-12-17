import { useEffect, useRef, useState } from 'react'
import { siteHref } from '../base'
import { ui } from '../i18n'
import type { Lang } from '../router'

type DemoStatus = 'loading' | 'ready' | 'failed'

const READY_TIMEOUT_MS = 3500
const LOAD_FALLBACK_MS = 700

const REQUIRED_TERMINAL_CONTROLS = [
  'terminal-root',
  'top-toolbar',
  'app-shell',
  'status-bar',
  'order-buy',
]

interface DemoCopy {
  title: string
  description: string
  openWindow: string
  skinNote: string
  loading: string
  ready: string
  failed: string
  failureOpen: string
  mobileTitle: string
  mobileBody: string
  mobileOpen: string
  mobileFeatureTitle: string
  mobileFeatures: string[]
  noscript: string
}

const copy: Record<Lang, DemoCopy> = {
  zh: {
    title: '模拟交易终端',
    description: '由真实 XUI 组件组成的模拟交易终端。',
    openWindow: '全窗口打开终端',
    skinNote:
      '站点顶栏的主题与密度只作用于文档外壳；终端内的 Skin 与 Density 控件独立控制模拟终端，两者不会联动。',
    loading: '正在加载模拟终端…',
    ready: '模拟终端已就绪',
    failed: '模拟终端未能加载。请检查脚本或网络后重试，或直接在新窗口打开终端。',
    failureOpen: '在新窗口直接打开终端',
    mobileTitle: '桌面优先的模拟终端',
    mobileBody:
      '内嵌终端需要较宽的桌面工作区；当前窗口较窄，未强行缩小终端。请在 1024px 及以上打开本页，或使用全窗口入口查看完整布局。',
    mobileOpen: '全窗口打开终端',
    mobileFeatureTitle: '终端包含',
    mobileFeatures: [
      '顶部工具栏：刷新、单步、暂停与恢复、View 菜单、标的搜索、策略设置以及皮肤与密度控件。',
      '左侧自选列表，中部行情图与持仓、委托、日志，右侧盘口与模拟下单。',
      '可拖动分栏并保存布局，支持复位、三档密度与三档皮肤。',
    ],
    noscript:
      '模拟终端需要 JavaScript 才能运行；请启用脚本，或通过下面的入口直接打开终端。',
  },
  en: {
    title: 'Simulated trading terminal',
    description: 'A simulated trading terminal built from real XUI components.',
    openWindow: 'Open full-window terminal',
    skinNote:
      'The site header theme and density only style the documentation shell. The Skin and Density controls inside the terminal are independent and never follow the site theme.',
    loading: 'Loading the simulated terminal...',
    ready: 'Simulated terminal ready',
    failed:
      'The simulated terminal did not load. Check scripts or network and try again, or open it directly in a new window.',
    failureOpen: 'Open the terminal directly',
    mobileTitle: 'Desktop-first simulated terminal',
    mobileBody:
      'The embedded terminal needs a wider desktop workspace. This window is narrower, so the terminal is not scaled down. Open this page at 1024px or wider, or use the full-window entry for the complete layout.',
    mobileOpen: 'Open full-window terminal',
    mobileFeatureTitle: 'Inside the terminal',
    mobileFeatures: [
      'Top toolbar: refresh, step, pause and resume, View menu, symbol search, strategy settings, skins, and density.',
      'Watchlist on the left, chart with positions, orders, and log in the center, order book and simulated order entry on the right.',
      'Resizable panels with saved layout, reset, three densities, and three skins.',
    ],
    noscript:
      'The simulated terminal requires JavaScript. Enable scripts, or use the direct terminal link below.',
  },
}

function terminalReady(document: Document | null): boolean {
  if (document === null) return false
  try {
    for (const testId of REQUIRED_TERMINAL_CONTROLS) {
      if (document.querySelector(`[data-testid="${testId}"]`) === null) return false
    }
    return true
  } catch {
    return false
  }
}

function readInitialStatus(): DemoStatus {
  if (typeof document === 'undefined') return 'loading'
  const hint = document.documentElement.dataset.xDemoPreStatus
  return hint === 'ready' || hint === 'failed' ? hint : 'loading'
}

export function DemoPage({ lang }: { lang: Lang }) {
  const strings = ui(lang)
  const pageCopy = copy[lang]
  const [status, setStatus] = useState<DemoStatus>(readInitialStatus)
  const iframeRef = useRef<HTMLIFrameElement>(null)

  useEffect(() => {
    delete document.documentElement.dataset.xDemoPreStatus
    const frame = iframeRef.current
    if (frame === null) return
    let cancelled = false
    let failureTimer: number | null = null
    let pollTimer: number | null = null
    let observer: MutationObserver | null = null
    let observedDocument: Document | null = null

    const markFailed = () => {
      if (cancelled) return
      setStatus((previous) => (previous === 'ready' ? previous : 'failed'))
    }

    const clearFailureTimer = () => {
      if (failureTimer !== null) {
        window.clearTimeout(failureTimer)
        failureTimer = null
      }
    }

    const readDocument = (): Document | null => {
      try {
        return frame.contentDocument
      } catch {
        return null
      }
    }

    const detachObserver = () => {
      observer?.disconnect()
      observer = null
      observedDocument = null
    }

    const stopPolling = () => {
      if (pollTimer !== null) {
        window.clearInterval(pollTimer)
        pollTimer = null
      }
    }

    const check = (): boolean => {
      if (cancelled) return false
      if (!terminalReady(readDocument())) return false
      setStatus('ready')
      clearFailureTimer()
      stopPolling()
      detachObserver()
      return true
    }

    const attachObserver = () => {
      const document = readDocument()
      if (document === null || document === observedDocument) return
      detachObserver()
      observedDocument = document
      if (typeof MutationObserver === 'undefined') return
      try {
        observer = new MutationObserver(() => {
          check()
        })
        observer.observe(document.documentElement ?? document, {
          childList: true,
          subtree: true,
        })
      } catch {
        observer = null
      }
    }

    const poll = () => {
      if (check()) return
      attachObserver()
    }

    const onLoad = () => {
      if (cancelled) return
      if (check()) return
      attachObserver()
      clearFailureTimer()
      failureTimer = window.setTimeout(() => {
        failureTimer = null
        if (!check()) markFailed()
      }, LOAD_FALLBACK_MS)
    }

    const overallTimer = window.setTimeout(() => {
      if (cancelled) return
      if (!check()) markFailed()
    }, READY_TIMEOUT_MS)

    frame.addEventListener('load', onLoad)
    pollTimer = window.setInterval(poll, 250)
    const initialDocument = readDocument()
    if (initialDocument?.readyState === 'complete') {
      onLoad()
    } else {
      poll()
    }

    return () => {
      cancelled = true
      frame.removeEventListener('load', onLoad)
      window.clearTimeout(overallTimer)
      clearFailureTimer()
      stopPolling()
      detachObserver()
    }
  }, [])

  const staticCopy = JSON.stringify({
    loading: pageCopy.loading,
    ready: pageCopy.ready,
    failed: pageCopy.failed,
    failureOpen: pageCopy.failureOpen,
    openHref: siteHref('/demo/'),
  })

  return (
    <article
      className="docs-page x-demo-page"
      data-testid="demo-page"
      data-x-demo-copy={staticCopy}
    >
      <header className="x-demo-header">
        <div className="x-demo-heading">
          <p className="docs-eyebrow">{strings.demoTitle}</p>
          <h1>{pageCopy.title}</h1>
        </div>
        <a
          className="x-demo-open"
          data-testid="demo-open"
          href={siteHref('/demo/')}
          target="_blank"
          rel="noreferrer"
        >
          {pageCopy.openWindow}
          <span aria-hidden="true">↗</span>
        </a>
      </header>

      <p className="x-demo-lede">{pageCopy.description}</p>

      <div className="x-demo-meta">
        <p className="x-demo-skin-note" data-testid="demo-skin-note">
          {pageCopy.skinNote}
        </p>
        <p
          className="x-demo-status"
          data-testid="demo-status"
          data-x-status={status}
          role="status"
          aria-live="polite"
        >
          {status === 'loading'
            ? pageCopy.loading
            : status === 'ready'
              ? pageCopy.ready
              : pageCopy.failed}
        </p>
      </div>

      <p className="x-demo-noscript" data-testid="demo-noscript">
        {pageCopy.noscript}{' '}
        <a
          className="x-demo-noscript-open"
          data-testid="demo-noscript-open"
          href={siteHref('/demo/')}
          target="_blank"
          rel="noreferrer"
        >
          {pageCopy.openWindow}
          <span aria-hidden="true">↗</span>
        </a>
      </p>

      <div className="x-demo-stage" data-testid="demo-stage" data-x-status={status}>
        <iframe
          ref={iframeRef}
          className="x-demo-frame"
          data-testid="demo-frame"
          title={strings.demoFrameTitle}
          tabIndex={0}
          src={siteHref('/demo/')}
        />
        {status === 'failed' ? (
          <div className="x-demo-failure" data-testid="demo-failure" role="alert">
            <p className="x-demo-failure-title">{pageCopy.failed}</p>
            <a
              className="x-demo-failure-link"
              data-testid="demo-failure-open"
              href={siteHref('/demo/')}
              target="_blank"
              rel="noreferrer"
            >
              {pageCopy.failureOpen}
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        ) : null}
      </div>

      <section
        className="x-demo-mobile-note"
        data-testid="demo-mobile-note"
        aria-labelledby="x-demo-mobile-title"
      >
        <h2 id="x-demo-mobile-title">{pageCopy.mobileTitle}</h2>
        <p>{pageCopy.description}</p>
        <p>{pageCopy.mobileBody}</p>
        <p>
          <a
            className="x-demo-open"
            href={siteHref('/demo/')}
            target="_blank"
            rel="noreferrer"
          >
            {pageCopy.mobileOpen}
            <span aria-hidden="true">↗</span>
          </a>
        </p>
        <h3>{pageCopy.mobileFeatureTitle}</h3>
        <ul>
          {pageCopy.mobileFeatures.map((feature) => (
            <li key={feature}>{feature}</li>
          ))}
        </ul>
      </section>
    </article>
  )
}
