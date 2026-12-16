import { english } from './english'
// Story and exercise data currently ship in German and Vietnamese.
export type Lang = 'de' | 'vi' | 'en'
const KEY = 'fitjoy.lang'
export const uiLang: Lang = (() => {
  try {
    const saved = localStorage.getItem(KEY)
    return saved === 'vi' || saved === 'en' ? saved : 'de'
  } catch { return 'de' }
})()
export const lang = uiLang === 'vi' ? 'vi' : 'de'
if (typeof document !== 'undefined') document.documentElement.lang = uiLang

export const L = (de:string, vi:string, en = english[de] ?? de) => uiLang === 'vi' ? vi : uiLang === 'en' ? en : de
export const locale = { vi:'vi-VN', de:'de-DE', en:'en-US' }[uiLang]

export function setLang(next: Lang) {
  localStorage.setItem(KEY, next)
  localStorage.setItem('fitjoy.onboarding.lang', next)
  location.reload()
}
