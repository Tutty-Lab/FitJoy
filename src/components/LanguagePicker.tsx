import { Menu } from '@base-ui/react/menu'
import { Check, ChevronDown } from 'lucide-react'
import { L, lang, setLang } from '../lib/i18n'

export default function LanguagePicker({ compact = false }: { compact?: boolean }) {
  const label = L('Sprache', 'Ngôn ngữ')
  return <div className="language-picker">
    {!compact && <span>{label}</span>}
    <Menu.Root modal={false}>
      <Menu.Trigger aria-label={label}>{lang === 'vi' ? 'Tiếng Việt' : 'Deutsch'} <ChevronDown size={16} aria-hidden /></Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner align="end" sideOffset={6} className="language-position">
          <Menu.Popup className="language-menu" aria-label={label}>
            <Menu.RadioGroup value={lang} onValueChange={value => { if (value === 'de' || value === 'vi') setLang(value) }}>
              {(['de','vi'] as const).map(code => <Menu.RadioItem key={code} value={code} className="language-option">
                {code === 'vi' ? 'Tiếng Việt' : 'Deutsch'}
                <Menu.RadioItemIndicator><Check size={16} aria-hidden /></Menu.RadioItemIndicator>
              </Menu.RadioItem>)}
            </Menu.RadioGroup>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  </div>
}
