import { english } from './english'
// Story and exercise data currently ship in German and Vietnamese.
export type Lang = 'de' | 'vi' | 'en'
/** Every language the app can be used in. A new one also needs its texts (see `Lang`). */
export const LANGUAGES: { id: Lang; name: string; hello: string }[] = [
  { id: 'de', name: 'Deutsch', hello: 'Hallo!' },
  { id: 'en', name: 'English', hello: 'Hello!' },
  { id: 'vi', name: 'Tiếng Việt', hello: 'Xin chào!' },
]
const KEY = 'fitjoy.lang'
const known = (code?: string | null) => LANGUAGES.find(l => l.id === code?.slice(0, 2).toLowerCase())?.id
/** The chosen language, else the phone's, else German. */
export const uiLang: Lang = (() => {
  try {
    return known(localStorage.getItem(KEY)) ?? navigator.languages.map(known).find(Boolean) ?? 'de'
  } catch { return 'de' }
})()
export const lang = uiLang === 'vi' ? 'vi' : 'de'
/** The app's name in each language, in the parts the logo is set from: small word, main part, coloured end. index.html has the same names for the first picture. */
export const APP_NAME: Record<Lang, [string, string, string]> = {
  de: ['Der ', 'Gleichgewichts-', 'Code'],
  en: ['The ', 'Balance ', 'Code'],
  vi: ['', 'Mật mã ', 'cân bằng'],
}
export const appName = APP_NAME[uiLang].join('')
if (typeof document !== 'undefined') { document.documentElement.lang = uiLang; document.title = appName }

export const L = (de:string, vi:string, en = english[de] ?? de) => uiLang === 'vi' ? vi : uiLang === 'en' ? en : de
/** Puts the text in the quotation marks of the language it is written in. */
export const quoted = (text: string) => lang === 'vi' ? `“${text}”` : `„${text}“`
export const locale = { vi:'vi-VN', de:'de-DE', en:'en-US' }[uiLang]

export function setLang(next: Lang) {
  localStorage.setItem(KEY, next)
  localStorage.setItem('fitjoy.onboarding.lang', next)
  location.reload()
}
