import { Check } from 'lucide-react'
import { LANGUAGES, type Lang } from '../lib/i18n'
import { Sheet } from './Adventure'

/** List of all app languages, each written in its own language. */
export function LanguageSheet({ value, title, onPick, onClose }: { value: Lang; title: string; onPick: (lang: Lang) => void; onClose: () => void }) {
  return <Sheet title={title} onClose={onClose}>
    <div className="adv-list is-langs" role="radiogroup" aria-label={title}>
      {LANGUAGES.map(({ id, name }) => (
        <button key={id} type="button" role="radio" lang={id} aria-checked={value === id} onClick={() => { onClose(); onPick(id) }}>
          <span aria-hidden="true">{id.toUpperCase()}</span><b>{name}</b>
          {value === id && <i className="adv-ok" aria-hidden="true"><Check size={17} strokeWidth={4} /></i>}
        </button>
      ))}
    </div>
  </Sheet>
}
