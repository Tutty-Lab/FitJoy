import type { Copy } from './story'

// Official customer companion story "Schatzsuche – Momente sammeln", split into 3 session beats per day
// (open → middle → close) so every lượt reads as its own moment. German from the customer file, Vietnamese translated.
// Days not yet authored fall back to the harbor story in story.ts.
export type CompanionDay = { title: Copy; beats: [Copy, Copy, Copy] }

const c = (de: string, vi: string): Copy => ({ de, vi })

export const companionStory: Record<number, CompanionDay> = {
  1: {
    title: c('Der erste Fund', 'Phát hiện đầu tiên'),
    beats: [
      c('In der Küche wartest du darauf, dass das Wasser kocht, und verlagerst dein Gewicht von einem Fuß auf den anderen.', 'Trong bếp, bạn chờ nước sôi và dồn trọng tâm từ chân này sang chân kia.'),
      c('Für dich ist das eine beiläufige Bewegung, für Vestibu der erste Fund. Er schreibt auf einen Zettel: „Gewicht verlagert, ohne darüber nachzudenken.“', 'Với bạn đó là động tác thoáng qua, với Vestibu là phát hiện đầu tiên. Cậu ghi lên mẩu giấy: "Đã dồn trọng tâm mà chẳng cần nghĩ."'),
      c('Darunter setzt er die Frage, mit der die Suche beginnt: „Woher wusstest du, was zu tun war?“', 'Bên dưới, cậu viết câu hỏi mở đầu cuộc tìm kiếm: "Làm sao bạn biết phải làm gì?"'),
    ],
  },
  2: {
    title: c('Druck spüren', 'Cảm nhận áp lực'),
    beats: [
      c('Du sitzt am Küchentisch und stützt das Gesicht kurz in die Hände.', 'Bạn ngồi ở bàn bếp, chống nhẹ khuôn mặt vào hai bàn tay.'),
      c('Der Druck deiner Hände auf den Wangen ist deutlich zu spüren.', 'Áp lực của bàn tay lên gò má hiện lên thật rõ.'),
      c('Vestibu ergänzt den ersten Zettel um „Druck spüren“ und überlegt, ob unter deinen Füßen etwas Ähnliches passiert.', 'Vestibu thêm vào mẩu giấy đầu tiên dòng "cảm nhận áp lực", và tự hỏi dưới bàn chân bạn có điều gì tương tự.'),
    ],
  },
  3: {
    title: c('Der Blick', 'Ánh nhìn'),
    beats: [
      c('Hinter dir klickt der Wasserkocher, und du drehst den Kopf zum Geräusch.', 'Sau lưng, ấm nước kêu tách một tiếng, và bạn quay đầu về phía âm thanh.'),
      c('Als du wieder nach vorn schaust, findest du ohne Suchen die Zeile auf deinem Einkaufszettel wieder.', 'Khi nhìn lại phía trước, bạn tìm thấy ngay dòng chữ trên tờ mua sắm mà không phải dò.'),
      c('Vestibu legt einen zweiten Zettel mit dem Wort „Blick“ an und merkt, dass der erste Zettel schon Gesellschaft braucht.', 'Vestibu lập mẩu giấy thứ hai với chữ "ánh nhìn", và thấy mẩu giấy đầu tiên đã cần có bạn.'),
    ],
  },
  4: {
    title: c('Erst danach bemerkt', 'Nhận ra sau đó'),
    beats: [
      c('Du klemmst das Telefon zwischen Ohr und Schulter, um einen Stift zu suchen.', 'Bạn kẹp điện thoại giữa tai và vai để tìm một cây bút.'),
      c('Als das Gespräch vorbei ist, legst du das Telefon ab und bemerkst, wie deine Schulter sinkt.', 'Khi cuộc gọi xong, bạn đặt điện thoại xuống và nhận ra vai mình chùng hẳn.'),
      c('Vestibu schreibt „erst danach bemerkt“ neben den Eintrag über die Füße – auch gestern war der Hinweis schon da, bevor du ihn beachtet hast.', 'Vestibu ghi "nhận ra sau đó" cạnh dòng về bàn chân – hôm qua tín hiệu cũng đã ở đó trước khi bạn để ý.'),
    ],
  },
  5: {
    title: c('Wie du sitzt', 'Bạn ngồi thế nào'),
    beats: [
      c('Beim Sitzen legst du die Hände auf die Oberschenkel und merkst erst jetzt, wie weit vorn du auf dem Stuhl sitzt.', 'Khi ngồi, bạn đặt tay lên đùi và lúc này mới thấy mình ngồi xa về phía trước ghế đến vậy.'),
      c('Vestibu hat das bisher für eine Frage der Möbel gehalten.', 'Bấy lâu Vestibu cứ tưởng đó là chuyện của cái ghế.'),
      c('Er legt den Zettel über den Druck deiner Hände neben den über die Füße und fragt sich, ob man auch im Sitzen merkt, wo man gerade ist.', 'Cậu đặt mẩu giấy về áp lực của tay cạnh mẩu về bàn chân, và tự hỏi: ngồi yên vẫn biết được mình đang ở đâu chứ?'),
    ],
  },
  6: {
    title: c('Gehört', 'Đã nghe thấy'),
    beats: [
      c('An der Wohnungstür hörst du ein Rascheln und erwartest den Postboten.', 'Ở cửa, bạn nghe tiếng sột soạt và ngỡ là người đưa thư.'),
      c('Hinter der Tür liegt bloß ein Werbezettel, den der Luftzug bewegt hat.', 'Sau cánh cửa chỉ là tờ quảng cáo bị luồng gió làm lay động.'),
      c('„Gehört“ schreibt Vestibu auf den nächsten Zettel und lässt darunter Platz für das, was du an der Tür wirklich gefunden hast.', 'Vestibu ghi "đã nghe thấy" lên mẩu giấy kế tiếp, chừa chỗ bên dưới cho điều bạn thật sự thấy ở cửa.'),
    ],
  },
  7: {
    title: c('Tiefendruck', 'Lực sâu'),
    beats: [
      c('Vor dem Haus rückt Vestibu einen Blumentopf zurecht.', 'Trước nhà, Vestibu chỉnh lại một chậu hoa.'),
      c('Wenn er Erde in den Händen zusammendrückt, versorgt der Tiefendruck Muskeln und Gelenke und beruhigt das Nervensystem.', 'Khi bóp đất trong lòng bàn tay, lực sâu nuôi cơ và khớp, làm dịu hệ thần kinh.'),
      c('Auf seinen Zettel schreibt er: „Ich justiere meine Tiefensensibilität, um meine Kraft fein zu dosieren.“', 'Cậu ghi lên mẩu giấy: "Tôi tinh chỉnh cảm nhận sâu để điều lực thật khéo."'),
    ],
  },
  8: {
    title: c('Finger wissen es', 'Ngón tay tự biết'),
    beats: [
      c('Du greifst in die Jackentasche nach dem Schlüssel und ziehst ihn zwischen zwei Münzen hervor.', 'Bạn thọc tay vào túi áo tìm chìa khóa và rút nó ra giữa hai đồng xu.'),
      c('Der Blick hätte gern mitgeraten, hatte aber von dort oben keine Sicht.', 'Ánh nhìn muốn đoán giúp, nhưng từ trên ấy chẳng thấy gì.'),
      c('Vestibu fällt auf, dass die Finger ihm schon die zweite Beobachtung liefern, bei der der Blick abwesend war.', 'Vestibu nhận ra ngón tay đã cho cậu phát hiện thứ hai mà ánh nhìn vắng mặt.'),
    ],
  },
  9: {
    title: c('Rechts und links', 'Phải và trái'),
    beats: [
      c('Du legst den Schlüssel rechts neben das Spülbecken und öffnest links eine Schublade.', 'Bạn đặt chìa khóa bên phải bồn rửa rồi mở ngăn kéo bên trái.'),
      c('Als du dich umdrehst, ist das Spülbecken plötzlich auf deiner linken Seite.', 'Khi quay người lại, bồn rửa bỗng nằm bên trái bạn.'),
      c('Vestibu dreht den Zettel mit „rechts“ und „links“ um: Entscheidend ist, von wo aus du schaust.', 'Vestibu lật mẩu giấy "phải" và "trái" lại: điều quyết định là bạn nhìn từ đâu.'),
    ],
  },
  10: {
    title: c('Aufgeschrieben', 'Đã ghi lại'),
    beats: [
      c('Du schreibst „Milch“ auf einen Einkaufszettel, bevor dir noch etwas einfällt.', 'Bạn viết "sữa" lên tờ mua sắm, trước khi nghĩ ra thứ khác.'),
      c('Als du den Stift ablegst, bemerkst du den Abdruck, den er am Finger hinterlassen hat.', 'Khi đặt bút xuống, bạn thấy vết hằn nó để lại trên ngón tay.'),
      c('Vestibu übernimmt die Idee, fortan festzuhalten, was du im jeweiligen Moment überhaupt gebraucht hast.', 'Vestibu học theo: từ nay sẽ ghi lại điều bạn thật sự cần trong mỗi khoảnh khắc.'),
    ],
  },
}

export const companionDay = (day: number): CompanionDay | undefined => companionStory[Math.floor(day)]
export function companionBeat(day: number, session: number): Copy | undefined {
  const d = companionDay(day)
  if (!d) return undefined
  return d.beats[Math.min(2, Math.max(0, session - 1))]
}
export const companionTitle = (day: number): Copy | undefined => companionDay(day)?.title
