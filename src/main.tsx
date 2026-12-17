import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/quicksand/600.css'
import '@fontsource/quicksand/700.css'
import '@fontsource/nunito/600.css'
import '@fontsource/nunito/700.css'
import '@fontsource/nunito/800.css'
import './styles.css'
import { App } from './App'
import { GameProvider } from './state/GameProvider'

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    const sw = new URL('sw.js', document.baseURI)
    const scope = new URL('./', document.baseURI)
    navigator.serviceWorker.register(sw.href, { scope: scope.href }).catch((error: unknown) => {
      console.warn('Service worker was not registered', error)
    })
  })
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <GameProvider>
      <App />
    </GameProvider>
  </StrictMode>,
)
