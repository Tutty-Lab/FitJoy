import { Menu } from '@base-ui/react/menu'
import { Check, ChevronDown } from 'lucide-react'
import { L, uiLang, setLang } from '../lib/i18n'

export default function LanguagePicker({ compact = false }: { compact?: boolean }) {
  const label = L('Sprache', 'Ngôn ngữ', 'Language')
  const names = {de:'Deutsch', en:'English', vi:'Tiếng Việt'}
  return <div className="language-picker">
    {!compact && <span>{label}</span>}
    <Menu.Root modal={false}>
      <Menu.Trigger aria-label={label}>{names[uiLang]} <ChevronDown size={16} aria-hidden /></Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner align="end" sideOffset={6} className="language-position">
          <Menu.Popup className="language-menu" aria-label={label}>
            <Menu.RadioGroup value={uiLang} onValueChange={value => { if (value === 'en' || value === 'de' || value === 'vi') setLang(value) }}>
              {(['de','en','vi'] as const).map(code => <Menu.RadioItem key={code} value={code} className="language-option">
                {names[code]}
                <Menu.RadioItemIndicator><Check size={16} aria-hidden /></Menu.RadioItemIndicator>
              </Menu.RadioItem>)}
            </Menu.RadioGroup>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  </div>
}
