import { useEffect, useState } from 'react'

// Pictures ready to paint: loaded and unpacked. A scene made of several parts shows once all of them are, never piece by piece.
const pending = new Map<string, Promise<void>>(), ready = new Set<string>()
const kept: HTMLImageElement[] = [] // held, so the phone keeps them at hand

export function loadPicture(url: string) {
  if (!pending.has(url)) {
    const picture = new Image()
    kept.push(picture)
    picture.src = url
    pending.set(url, picture.decode().then(() => { ready.add(url) }, () => { pending.delete(url) }))
  }
  return pending.get(url)!
}

/** True once all are ready; at the latest after `timeout`, so a missing file never holds up a screen. */
export function usePictures(urls: string[], timeout = 4000) {
  const key = urls.join(), all = urls.every(u => ready.has(u))
  const [shown, setShown] = useState('')
  useEffect(() => {
    if (all) return
    let here = true
    const show = () => { if (here) setShown(key) }
    void Promise.all(urls.map(loadPicture)).then(show)
    const late = setTimeout(show, timeout)
    return () => { here = false; clearTimeout(late) }
  }, [key]) // eslint-disable-line react-hooks/exhaustive-deps
  return all || shown === key
}
