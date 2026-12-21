import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import './settings.css'
import { BackKey } from '../components/Adventure'
import { InkBook, InkChest, InkGear, InkHeart, InkLetter, InkMap, InkPhone, InkTag } from '../components/inkIcons'
import { VestibuMotion } from '../components/VestibuMotion'
import { L } from '../lib/i18n'

// Public privacy policy (linked from Settings and sign-in, and from the App Store listing: /privacy).
/** One question; a tap opens the answer below it. */
function Block({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return <details className="pv-item"><summary className="st-row">{icon}<b>{title}</b><i className="pv-open" aria-hidden="true" /></summary><p>{children}</p></details>
}

export default function Privacy() {
  const navigate = useNavigate()
  return <main className="adv-page is-flow is-ink st pv">
    <div className="adv-col">
      <header className="st-top"><BackKey onClick={() => window.history.state?.idx > 0 ? navigate(-1) : navigate('/profile', { replace: true })} /><h1>{L('Datenschutz', 'Chính sách bảo mật')}</h1><span className="st-gap" /></header>

      <section className="st-hello">
        <div className="st-talk">
          <p className="st-tag">{L('Kurz gesagt', 'Nói ngắn gọn', 'In short')}</p>
          <h2>{L('Wir verkaufen keine Daten.', 'Chúng tôi không bán dữ liệu.', 'We don’t sell data.')}</h2>
          <p>{L('Keine Werbung, kein Tracking durch Dritte.', 'Không quảng cáo, không công cụ theo dõi của bên thứ ba.', 'No ads, no third-party tracking.')}</p>
        </div>
        <div className="pv-hush"><VestibuMotion act="quiet" canvas={[14, -16, 372, 432]} /></div>
      </section>

      <div className="st-list">
        <Block icon={<InkBook />} title={L('Was wir speichern', 'Chúng tôi lưu gì')}>
          {L('Deinen Namen, deinen Benutzernamen und ein verschlüsseltes Passwort für dein Konto. Außerdem deinen Übungsfortschritt, die Ergebnisse deiner Selbsttests und deine Erinnerungszeiten, damit sie zwischen deinen Geräten synchronisiert werden.', 'Tên, tên đăng nhập và mật khẩu đã mã hóa cho tài khoản của bạn. Ngoài ra là tiến trình tập, kết quả các bài tự kiểm tra và giờ nhắc, để đồng bộ giữa các thiết bị của bạn.')}
        </Block>
        <Block icon={<InkPhone />} title={L('Ohne Konto', 'Khi chưa có tài khoản', 'Without an account')}>
          {L('Du kannst die App ohne Konto nutzen. Dann bleiben dein Fortschritt und deine Testergebnisse nur auf deinem Gerät.', 'Bạn có thể dùng ứng dụng mà không cần tài khoản. Khi đó tiến trình và kết quả kiểm tra chỉ nằm trên máy của bạn.', 'You can use the app without an account. Your progress and test results then stay on your device only.')}
        </Block>
        <Block icon={<InkTag />} title={L('Anmeldung mit Google', 'Đăng nhập với Google', 'Sign in with Google')}>
          {L('Wenn du dich mit Google anmeldest, erhalten wir von Google deinen Namen, deine E-Mail-Adresse und eine Konto-Kennung. Dein Google-Passwort sehen wir nie.', 'Nếu bạn đăng nhập với Google, chúng tôi nhận từ Google tên, địa chỉ email và một mã tài khoản của bạn. Chúng tôi không bao giờ thấy mật khẩu Google của bạn.', 'If you sign in with Google, we receive your name, e-mail address and an account ID from Google. We never see your Google password.')}
        </Block>
        <Block icon={<InkMap />} title={L('Wofür wir die Daten nutzen', 'Chúng tôi dùng dữ liệu để làm gì')}>
          {L('Nur um die App zu betreiben: dich anzumelden, deinen Plan und Fortschritt zu zeigen und das Übungsprogramm zu verbessern. Wir verkaufen keine Daten, zeigen keine Werbung und nutzen kein Tracking durch Dritte.', 'Chỉ để vận hành ứng dụng: đăng nhập, hiển thị lộ trình và tiến trình của bạn, và cải thiện chương trình tập. Chúng tôi không bán dữ liệu, không hiển thị quảng cáo và không dùng công cụ theo dõi của bên thứ ba.')}
        </Block>
        <Block icon={<InkChest />} title={L('Wo die Daten liegen', 'Dữ liệu được lưu ở đâu')}>
          {L('Auf Servern von Vercel und Neon (Postgres), verschlüsselt übertragen. Erinnerungen und Mitteilungen laufen auf deinem Gerät.', 'Trên máy chủ của Vercel và Neon (Postgres), được mã hóa khi truyền. Lời nhắc và thông báo được xử lý trên thiết bị của bạn.')}
        </Block>
        <Block icon={<InkGear />} title={L('Deine Möglichkeiten', 'Quyền của bạn')}>
          {L('Unter Einstellungen → Konto löschen entfernst du dein Konto und deinen gesamten Fortschritt dauerhaft.', 'Vào Cài đặt → Xóa tài khoản để xóa vĩnh viễn tài khoản và toàn bộ tiến trình.')}
        </Block>
        <Block icon={<InkHeart />} title={L('Gesundheitshinweis', 'Lưu ý sức khỏe')}>
          {L('Die App bietet allgemeine Gleichgewichtsübungen und ersetzt keine ärztliche Beratung. Sprich bei Beschwerden oder Unsicherheit vorher mit deiner Ärztin oder deinem Arzt.', 'Ứng dụng cung cấp các bài tập thăng bằng chung và không thay thế tư vấn y tế. Nếu có triệu chứng hoặc chưa chắc chắn, hãy hỏi ý kiến bác sĩ trước.')}
        </Block>
        <Block icon={<InkLetter />} title={L('Kontakt', 'Liên hệ')}>
          {L('Fragen oder Löschanfragen: Wende dich an den Support deines Anbieters.', 'Câu hỏi hoặc yêu cầu xóa dữ liệu: vui lòng liên hệ bộ phận hỗ trợ.')}
        </Block>
      </div>
    </div>
  </main>
}
