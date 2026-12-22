import { createPortal } from 'react-dom'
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
