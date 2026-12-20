import { useState } from 'react'
import { saveProfile } from '../lib/profile'
import { ensureNotificationPermission } from '../lib/reminders'
import { GoldButton, Plain, Sheet } from './Adventure'
import { AlarmIcon, MoonIcon } from './adventureArt'

/** "Später erinnern": postpones the self-test, with a reminder tonight or at a chosen time. Texts come from the client's wording file. */
export function RemindLater({ t, onClose, onDone }: { t: (de: string, en: string, vi: string) => string; onClose: () => void; onDone: () => void }) {
  const [time, setTime] = useState('')
  const [set, setSet] = useState<string>()
  const remind = (at: string) => {
    const [h, m] = at.split(':').map(Number), when = new Date()
    when.setHours(h, m, 0, 0)
    if (when.getTime() < Date.now()) when.setDate(when.getDate() + 1)
    saveProfile({ checkReminderAt: when.toISOString() })
    ensureNotificationPermission()
    setSet(at)
  }
  if (set) return <Sheet title={t('Alles klar!', 'All set!', 'Đã hẹn nhé!')} onClose={onDone}>
    <p role="status">{t(`Ich erinnere dich um ${set} Uhr. Lass die App dafür geöffnet oder angepinnt.`, `I’ll remind you at ${set}. Keep the app open or pinned for this.`, `Mình sẽ nhắc bạn lúc ${set}. Hãy để ứng dụng mở hoặc ghim nó lại.`)}</p>
    <GoldButton onClick={onDone}>{t('Zur Startseite', 'Go to home', 'Về màn chính')}</GoldButton>
  </Sheet>
  return <Sheet title={t('Später erinnern', 'Remind me later', 'Nhắc tôi sau')} onClose={onClose}>
    <p>{t('Falls es gerade nicht passt, ist das kein Problem. Du kannst den Test jederzeit nachholen, wenn du zu Hause Ruhe hast.', 'If now isn’t a good time, that’s fine. You can do the test anytime when it’s quiet at home.', 'Nếu bây giờ chưa tiện cũng không sao. Bạn có thể làm bài bất cứ lúc nào khi ở nhà yên tĩnh.')}</p>
    <div className="adv-list">
      <button type="button" onClick={() => remind('19:00')}><span><MoonIcon /></span><b>{t('Heute Abend (19:00 Uhr)', 'This evening (7 pm)', 'Tối nay (19:00)')}</b></button>
      <label><span><AlarmIcon /></span><b>{t('Eigene Zeit wählen', 'Choose your own time', 'Tự chọn giờ')}</b><input type="time" value={time} onChange={e => setTime(e.target.value)} /></label>
    </div>
    {time && <GoldButton onClick={() => remind(time)}>{t(`Um ${time} erinnern`, `Remind me at ${time}`, `Nhắc mình lúc ${time}`)}</GoldButton>}
    <Plain onClick={onDone}>{t('Ohne Erinnerung weiter', 'Continue without a reminder', 'Không cần nhắc')}</Plain>
  </Sheet>
}
