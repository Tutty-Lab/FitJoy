import { playGameSound } from './lib/gameAudio'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import './story.css'
import './adventure.css'
import './flow.css'
import './dark.css'
import './palette.css'
import { applyTheme } from './lib/theme'
import { apiEnabled } from './lib/api'
import { pullCatalog, pullUser } from './services/remote'

// Soft tap sound on every enabled button, link and tappable control (respects the sound setting).
document.addEventListener('click', e => {
  if ((e.target as Element | null)?.closest?.('button:not(:disabled), a[href], [role="button"]:not([aria-disabled="true"])')) playGameSound('tap')
}, { capture: true })

async function boot() {
  // Refresh the local cache from the API before any screen reads it (workouts and progress
  // read their caches when their modules load, so App is imported only afterwards).
  // Wait at most a moment, so the app also starts without a network; the refresh keeps going in the background.
  if (apiEnabled) {
    const pull = Promise.allSettled([pullUser(), pullCatalog()])
    const known = !!localStorage.getItem('fitjoy.profile')
    await Promise.race([pull, new Promise(r => setTimeout(r, known ? 600 : 2000))])
  }
  applyTheme()
  const { default: App } = await import('./App')
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </StrictMode>,
  )
  endIntro()
}

// One intro only: it stays up until the first screen has drawn and no loader is showing underneath.
function endIntro() {
  const intro = document.getElementById('boot')
  if (!intro) return
  const root = document.getElementById('root')!
  const latest = Date.now() + 8000
  const timer = setInterval(() => {
    if (Date.now() < latest && (!root.querySelector('.route-enter')?.childElementCount || root.querySelector('.is-coming') || document.querySelector('.app-loader'))) return
    clearInterval(timer)
    intro.classList.add('out')
    setTimeout(() => intro.remove(), 350)
  }, 50)
}

boot()
