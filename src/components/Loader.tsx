import { createPortal } from 'react-dom'
import { useEffect, useState } from 'react'
import { appName } from '../lib/i18n'
// Loading screen for lazy screens: same look as the boot splash in index.html.
export default function Loader() {
  // Rendered on <body> so the screen fade-in never hides it (no blank white flash).
  return createPortal(<div className="app-loader" role="status" aria-label="Loading">
    <img className="app-loader-mascot" src="/vestibu/line/wave.webp" alt="" draggable={false} decoding="sync" />
    <b className="app-loader-name" translate="no">{appName}</b>
    <i className="app-loader-bar" aria-hidden />
  </div>, document.body)
}

const loaded = new Set<string>()
// True once every image is decoded (or after a safety timeout), so a screen can keep the loader up until its art is ready.
export function useImagesReady(urls: string[], timeout = 4000) {
  const [ready, setReady] = useState(() => urls.every(u => loaded.has(u)))
  useEffect(() => {
    if (ready) return
    let left = urls.length
    const done = () => { if (--left <= 0) setReady(true) }
    urls.forEach(u => { const i = new Image(); i.onload = i.onerror = () => { loaded.add(u); done() }; i.src = u })
    const t = setTimeout(() => setReady(true), timeout)
    return () => clearTimeout(t)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  return ready
}
