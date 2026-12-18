import { useEffect, useState } from 'react'
// Only index.html owns the splash. During navigation show a small progress bar.
export default function Loader() {
  return <div className="app-loader" role="status" aria-label="Loading">
    <img className="app-loader-mascot" src="/vestibu/wave-cut.webp" alt="" draggable={false} />
    <b className="app-loader-name">The Balance Code</b>
    <i className="app-loader-bar" aria-hidden />
  </div>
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
