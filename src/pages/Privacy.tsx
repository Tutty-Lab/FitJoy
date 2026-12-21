import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { Page, TopBar } from '../components/Adventure'
import { L } from '../lib/i18n'

// Public privacy policy (linked from Profile and from the App Store listing: /privacy).
function Block({ title, children }: { title: string; children: ReactNode }) {
  return <section className="adv-card is-text"><h2>{title}</h2><p>{children}</p></section>
}

export default function Privacy() {
  const navigate = useNavigate()
  return (
    <Page>
      <TopBar onBack={() => window.history.state?.idx > 0 ? navigate(-1) : navigate('/profile', { replace: true })} title={L('Datenschutz', 'Chính sách bảo mật')} />
      <Block title={L('Was wir speichern', 'Chúng tôi lưu gì')}>
        {L('Deinen Namen, deinen Benutzernamen und ein verschlüsseltes Passwort für dein Konto. Außerdem deinen Übungsfortschritt, die Ergebnisse deiner Selbsttests und deine Erinnerungszeiten, damit sie zwischen deinen Geräten synchronisiert werden.', 'Tên, tên đăng nhập và mật khẩu đã mã hóa cho tài khoản của bạn. Ngoài ra là tiến trình tập, kết quả các bài tự kiểm tra và giờ nhắc, để đồng bộ giữa các thiết bị của bạn.')}
      </Block>
      <Block title={L('Ohne Konto', 'Khi chưa có tài khoản', 'Without an account')}>
        {L('Du kannst die App ohne Konto nutzen. Dann bleiben dein Fortschritt und deine Testergebnisse nur auf deinem Gerät.', 'Bạn có thể dùng ứng dụng mà không cần tài khoản. Khi đó tiến trình và kết quả kiểm tra chỉ nằm trên máy của bạn.', 'You can use the app without an account. Your progress and test results then stay on your device only.')}
      </Block>
      <Block title={L('Anmeldung mit Google', 'Đăng nhập với Google', 'Sign in with Google')}>
        {L('Wenn du dich mit Google anmeldest, erhalten wir von Google deinen Namen, deine E-Mail-Adresse und eine Konto-Kennung. Dein Google-Passwort sehen wir nie.', 'Nếu bạn đăng nhập với Google, chúng tôi nhận từ Google tên, địa chỉ email và một mã tài khoản của bạn. Chúng tôi không bao giờ thấy mật khẩu Google của bạn.', 'If you sign in with Google, we receive your name, e-mail address and an account ID from Google. We never see your Google password.')}
      </Block>
      <Block title={L('Wofür wir die Daten nutzen', 'Chúng tôi dùng dữ liệu để làm gì')}>
        {L('Nur um die App zu betreiben: dich anzumelden, deinen Plan und Fortschritt zu zeigen und das Übungsprogramm zu verbessern. Wir verkaufen keine Daten, zeigen keine Werbung und nutzen kein Tracking durch Dritte.', 'Chỉ để vận hành ứng dụng: đăng nhập, hiển thị lộ trình và tiến trình của bạn, và cải thiện chương trình tập. Chúng tôi không bán dữ liệu, không hiển thị quảng cáo và không dùng công cụ theo dõi của bên thứ ba.')}
      </Block>
      <Block title={L('Wo die Daten liegen', 'Dữ liệu được lưu ở đâu')}>
        {L('Auf Servern von Vercel und Neon (Postgres), verschlüsselt übertragen. Erinnerungen und Mitteilungen laufen auf deinem Gerät.', 'Trên máy chủ của Vercel và Neon (Postgres), được mã hóa khi truyền. Lời nhắc và thông báo được xử lý trên thiết bị của bạn.')}
      </Block>
      <Block title={L('Deine Möglichkeiten', 'Quyền của bạn')}>
        {L('Unter Profil → Konto löschen entfernst du dein Konto und deinen gesamten Fortschritt dauerhaft.', 'Vào Hồ sơ → Xóa tài khoản để xóa vĩnh viễn tài khoản và toàn bộ tiến trình.')}
      </Block>
      <Block title={L('Gesundheitshinweis', 'Lưu ý sức khỏe')}>
        {L('Die App bietet allgemeine Gleichgewichtsübungen und ersetzt keine ärztliche Beratung. Sprich bei Beschwerden oder Unsicherheit vorher mit deiner Ärztin oder deinem Arzt.', 'Ứng dụng cung cấp các bài tập thăng bằng chung và không thay thế tư vấn y tế. Nếu có triệu chứng hoặc chưa chắc chắn, hãy hỏi ý kiến bác sĩ trước.')}
      </Block>
      <Block title={L('Kontakt', 'Liên hệ')}>
        {L('Fragen oder Löschanfragen: Wende dich an den Support deines Anbieters.', 'Câu hỏi hoặc yêu cầu xóa dữ liệu: vui lòng liên hệ bộ phận hỗ trợ.')}
      </Block>
    </Page>
  )
}
