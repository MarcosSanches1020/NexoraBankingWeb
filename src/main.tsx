import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/tokens.css'
import './styles/global.css'
import { HomePage } from './features/home/HomePage'

const rootElement = document.getElementById('root')
if (!rootElement) {
  throw new Error('Element #root not found in index.html')
}

createRoot(rootElement).render(
  <StrictMode>
    <HomePage />
  </StrictMode>,
)
