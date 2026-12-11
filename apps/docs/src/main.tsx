import { StrictMode } from 'react'
import { hydrateRoot } from 'react-dom/client'
import { App } from './App'
import '@xunserver/xui/theme/trading-dark.css'
import '@xunserver/xui/theme/trading-light.css'
import '@xunserver/xui/styles.css'
import '@xunserver/xui/data-grid/styles.css'
import './styles.css'

const container = document.getElementById('root')
if (container === null) throw new Error('Missing #root element')

hydrateRoot(
  container,
  <StrictMode>
    <App path={window.location.pathname} />
  </StrictMode>,
)
