import { StrictMode } from 'react'
import { hydrateRoot } from 'react-dom/client'
import { App } from './App'
import '@xui/theme/trading-dark.css'
import '@xui/theme/trading-light.css'
import '@xui/react/styles.css'
import '@xui/data-grid/styles.css'
import './styles.css'

const container = document.getElementById('root')
if (container === null) throw new Error('Missing #root element')

hydrateRoot(
  container,
  <StrictMode>
    <App path={window.location.pathname} />
  </StrictMode>,
)
