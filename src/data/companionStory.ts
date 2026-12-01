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
  11: {
    title: c('Die feine Drehung', 'Cú xoay tinh tế'),
    beats: [
      c('Vestibu hält den Schlüssel hoch; auf der Holztür wirkt sein Schatten riesig.', 'Vestibu giơ chìa khóa lên; trên cánh cửa gỗ, bóng của nó trông to như mở được cả cổng kho.'),
      c('Der Schlüssel stößt neben dem Schloss ans Holz. Vestibu schaut auf den schmalen Schlitz und hebt die Hand gerade so weit, bis er hineinpasst.', 'Chìa chạm vào gỗ ngay cạnh ổ. Vestibu nhìn khe hẹp và nâng tay vừa đủ cho chìa lọt vào.'),
      c('Der Fund ist die winzige Drehung: Sehen, Tastsinn und Tiefensensibilität steuern gemeinsam die feine Korrektur der Finger.', 'Phát hiện chính là cú xoay bé xíu: mắt, xúc giác và cảm nhận sâu cùng điều khiển sự chỉnh tay thật tinh.'),
    ],
  },
  12: {
    title: c('Ein fester Punkt', 'Một điểm cố định'),
    beats: [
      c('Du hebst den Blick vom Einkaufszettel und siehst ein Fenster auf der anderen Straßenseite.', 'Bạn rời mắt khỏi tờ mua sắm và nhìn thấy ô cửa sổ bên kia đường.'),
      c('Dein Blick folgt kurz jemandem auf dem Gehweg und kehrt zum Fenster zurück.', 'Ánh nhìn của bạn theo một người trên vỉa hè rồi quay về ô cửa.'),
      c('Der Fensterrahmen ist ein fester Punkt, auch wenn dein Blick weiterwandert.', 'Khung cửa là một điểm cố định, dù ánh nhìn vẫn tiếp tục lướt đi.'),
    ],
  },
  13: {
    title: c('Der Boden meldet sich', 'Mặt sàn lên tiếng'),
    beats: [
      c('Du ziehst zu Hause die Schuhe aus und merkst, an welcher Stelle der Teppich beginnt.', 'Về nhà cởi giày, bạn nhận ra chỗ tấm thảm bắt đầu.'),
      c('Die Fußsohlen melden sich zum ersten Mal ausdrücklich zu Wort.', 'Lòng bàn chân lần đầu tiên lên tiếng thật rõ.'),
      c('Vestibu legt den Teppichzettel zum Schlüssel: An beiden Stellen verrät die Berührung, was unter dir oder in deiner Hand ist.', 'Vestibu để mẩu "thảm" cạnh mẩu "chìa khóa": cả hai nơi, cái chạm đều hé lộ điều ở dưới chân hay trong tay bạn.'),
    ],
  },
  14: {
    title: c('Halten und bewegen', 'Giữ và làm'),
    beats: [
      c('Auf der Brücke bleibt Vestibu stehen und schaut zu, wie das Wasser unter den festen Brettern weiterzieht.', 'Trên cầu, Vestibu dừng lại nhìn dòng nước trôi dưới những tấm ván chắc.'),
      c('Ihm fällt das Schraubglas ein: Eine Hand hielt es fest, die andere drehte den Deckel – das Glas bewegte sich nicht.', 'Cậu nhớ cái lọ vặn nắp: một tay giữ chặt, tay kia vặn – cái lọ chẳng hề nhúc nhích.'),
      c('Auf den Glaszettel schreibt er: Die Muskulatur stabilisiert uns, damit Arme und Hände feine Bewegungen ausführen können.', 'Cậu ghi lên mẩu "cái lọ": cơ giữ ta vững để tay và cánh tay làm được những động tác tinh.'),
    ],
  },
  15: {
    title: c('Ruhe in Bewegung', 'Tĩnh trong động'),
    beats: [
      c('Du gießt Wasser ein und siehst, wie es nach dem Abstellen noch ein wenig hin und her schwappt.', 'Bạn rót nước và thấy nó còn sóng sánh qua lại sau khi đặt xuống.'),
      c('Vestibu beobachtet, dass auch dein Stand kleine Bewegungen enthält, selbst wenn du am selben Platz bleibst.', 'Vestibu để ý thế đứng của bạn cũng chứa những chuyển động nhỏ, dù bạn vẫn ở nguyên chỗ.'),
      c('Der Zettel vom ersten Tag bekommt einen Nachtrag: Du kannst dein Gewicht verlagern und trotzdem auf derselben Stelle bleiben.', 'Mẩu giấy ngày đầu được thêm dòng: bạn có thể dồn trọng tâm mà vẫn đứng yên một chỗ.'),
    ],
  },
  16: {
    title: c('Einen Moment Bedenkzeit', 'Một lát để nghĩ'),
    beats: [
      c('Du hörst eine Anfrage am Telefon und bist schon beim Ja, bevor du den Kalender geöffnet hast.', 'Bạn nghe một lời nhờ qua điện thoại và đã "vâng" trước cả khi mở lịch.'),
      c('Als du um einen Moment Bedenkzeit bittest, bemerkst du, wie hoch du die Schultern gezogen hast.', 'Khi xin một lát để suy nghĩ, bạn nhận ra mình đã nhướn vai lên cao thế nào.'),
      c('Vestibu notiert „Eile“ neben „erst danach bemerkt“ und fragt sich, was dir bei der nächsten Pause auffällt.', 'Vestibu ghi "vội" cạnh "nhận ra sau đó", và tự hỏi lần nghỉ tới bạn sẽ thấy gì.'),
    ],
  },
  17: {
    title: c('Was bleibt am Platz', 'Cái gì ở yên'),
    beats: [
      c('Du drehst eine Tasse am Henkel herum, damit jemand sie bequem greifen kann.', 'Bạn xoay quai cốc để người khác cầm cho tiện.'),
      c('Der Henkel steht danach anders, deine Füße stehen noch genauso wie vorher.', 'Quai cốc đổi hướng, còn bàn chân bạn vẫn y như cũ.'),
      c('Die Frage wird genauer: „Was bewegt sich, und woran merkst du, was an seinem Platz bleibt?“', 'Câu hỏi rõ hơn: "Cái gì đang chuyển động, và nhờ đâu bạn biết cái gì vẫn ở yên chỗ?"'),
    ],
  },
  18: {
    title: c('Der Arm verrät es', 'Cánh tay mách bảo'),
    beats: [
      c('Für die Pfeilspitze reicht Vestibus Arm fast bis an sein Ende.', 'Để vẽ đầu mũi tên, cánh tay Vestibu duỗi gần hết cỡ.'),
      c('Er tritt näher an den Pfosten und malt die Ecke mit locker gebeugtem Arm fertig.', 'Cậu bước lại gần cột và vẽ nốt góc với cánh tay chùng thoải mái.'),
      c('Rezeptoren in Gelenken, Sehnen und Muskeln melden dem Gehirn ohne Hinzuschauen, dass du deine Position rechtzeitig anpassen solltest.', 'Thụ thể ở khớp, gân và cơ báo cho não — không cần nhìn — rằng bạn nên chỉnh tư thế kịp lúc.'),
    ],
  },
  19: {
    title: c('Wenn ein Ton verklingt', 'Khi âm thanh lắng xuống'),
    beats: [
      c('Du stellst ein Glas ab und hörst den kleinen Ton, bis er verklungen ist.', 'Bạn đặt ly xuống và lắng tiếng ngân nhỏ cho đến khi tắt hẳn.'),
      c('Vestibu wartet ebenfalls – für ihn eine ungewohnte Form der Mitarbeit.', 'Vestibu cũng chờ cùng – với cậu, đó là kiểu "làm việc" lạ lẫm.'),
      c('Ihm fällt auf, dass ein Hinweis auch verschwinden kann, und er behält die Frage, woran du dich dann orientierst.', 'Cậu nhận ra một tín hiệu cũng có thể biến mất, và giữ lại câu hỏi: khi đó bạn lấy gì làm điểm tựa.'),
    ],
  },
  20: {
    title: c('Deinen Stand wählen', 'Chọn thế đứng'),
    beats: [
      c('Vor dem Küchenschrank findest du eine Stellung, in der du bequem an zwei Fächer kommst.', 'Trước tủ bếp, bạn tìm được thế đứng với tới hai ngăn cho thoải mái.'),
      c('Deine Füße haben ihren Platz längst gefunden, als Vestibu noch überlegt, wie er ihn beschreiben soll.', 'Bàn chân bạn đã tìm xong chỗ của nó khi Vestibu còn đang nghĩ cách mô tả.'),
      c('Vestibu legt eine Gegenfrage dazu: „Kannst du deinen Stand auch bewusst verändern, wenn er gerade nicht passt?“', 'Vestibu đặt thêm câu hỏi ngược: "Bạn có thể chủ động đổi thế đứng khi thấy nó chưa hợp không?"'),
    ],
  },
  21: {
    title: c('Hören und spüren', 'Nghe và cảm'),
    beats: [
      c('Am offenen Fenster hört Vestibu das Klappern vom Hafen und sortiert seine Zettel.', 'Bên cửa sổ mở, Vestibu nghe tiếng lanh canh từ bến cảng và sắp lại các mẩu giấy.'),
      c('Er summt vor sich hin und bemerkt eine leise Schwingung im Gesicht.', 'Cậu khẽ ngân nga và nhận ra một rung động nhẹ trên mặt.'),
      c('Er trägt es ein: Das Gehirn verknüpft Hören und Spüren zugleich. Ein Fund, der sich seiner Ordnung widersetzt.', 'Cậu ghi lại: não nối nghe và cảm cùng một lúc. Một phát hiện chẳng chịu nằm yên trong trật tự.'),
    ],
  },
  22: {
    title: c('Das erste Paar', 'Cặp đầu tiên'),
    beats: [
      c('Du schaust vom Fenster auf einen Baum, während unten ein Fahrrad vorbeifährt.', 'Từ cửa sổ, bạn nhìn một cái cây trong khi bên dưới một chiếc xe đạp lướt qua.'),
      c('Der Baum bleibt an seinem Platz, und Vestibu sieht, warum der Blick solche festen Anhaltspunkte schätzt.', 'Cái cây đứng yên chỗ của nó, và Vestibu hiểu vì sao ánh nhìn quý những mốc cố định như thế.'),
      c('Jetzt hat er sein erstes Paar: Die Fußsohlen melden, was unter dir ist, der Blick findet, was vor dir an seinem Platz bleibt.', 'Giờ cậu có cặp đầu tiên: lòng bàn chân báo cái ở dưới, ánh nhìn tìm cái ở yên trước mặt.'),
    ],
  },
  23: {
    title: c('Ein Moment zum Sitzen', 'Một lúc ngồi nghỉ'),
    beats: [
      c('Nach dem Heimkommen setzt du dich und streichst eine Falte aus dem Hosenbein.', 'Về tới nhà, bạn ngồi xuống và vuốt phẳng một nếp ở ống quần.'),
      c('Erst dabei bemerkst du, wie lange du schon auf den Beinen warst.', 'Chính lúc ấy bạn mới thấy mình đã đứng trên chân lâu đến thế nào.'),
      c('Vestibu ergänzt, wie verschieden sich derselbe Heimweg anfühlt, je nachdem, wann du dir einen Moment zum Sitzen nimmst.', 'Vestibu ghi thêm: cùng một đường về mà cảm giác khác hẳn, tùy lúc bạn cho mình ngồi nghỉ.'),
    ],
  },
  24: {
    title: c('Wo bleibt die Aufmerksamkeit', 'Chú ý ở đâu'),
    beats: [
      c('Du wärmst dir die Hände an einem Becher, während auf dem Telefon eine Nachricht aufleuchtet.', 'Bạn ủ ấm tay bên chiếc cốc trong khi điện thoại sáng lên một tin nhắn.'),
      c('Du siehst kurz hin und lässt das Telefon liegen.', 'Bạn liếc nhìn một thoáng rồi cứ để điện thoại đó.'),
      c('Interessanter als die warme Tasse findet Vestibu, dass du selbst entschieden hast, wo deine Aufmerksamkeit bleibt.', 'Điều Vestibu thấy thú vị hơn cả hơi ấm chiếc cốc là: chính bạn đã chọn để sự chú ý của mình ở đâu.'),
    ],
  },
  25: {
    title: c('Nah und fern', 'Gần và xa'),
    beats: [
      c('Vestibu sieht ein Boot direkt hinter dem Blumentopf und neigt den Kopf ein wenig zur Seite.', 'Vestibu thấy một chiếc thuyền ngay sau chậu hoa, và nghiêng đầu nhẹ sang bên.'),
      c('Der Topf rückt im Bild ein ganzes Stück zur Seite, das Boot ist kaum weitergefahren.', 'Trong khung nhìn, chậu hoa dịch hẳn sang bên, còn chiếc thuyền thì gần như chưa đi thêm.'),
      c('Sobald du den Kopf neigst, melden innere Sensoren den Blickwinkel, und das Gehirn berechnet sofort die Verschiebung von Nah und Fern.', 'Hễ bạn nghiêng đầu, cảm biến bên trong báo góc nhìn đổi, và não tính ngay độ xê dịch của vật gần với vật xa.'),
    ],
  },
  26: {
    title: c('Klein darf es sein', 'Nhỏ cũng được'),
    beats: [
      c('Du spülst Obst ab und schüttelst ein paar Wassertropfen von den Händen.', 'Bạn rửa trái cây và vẩy vài giọt nước khỏi tay.'),
      c('Die Schultern kommen diesmal kaum mit, und Vestibu bemerkt, wie klein die Bewegung sein darf.', 'Lần này vai gần như không theo, và Vestibu thấy động tác có thể nhỏ đến mức nào.'),
      c('Vestibu legt alle Zettel zusammen, auf denen sich ein Körperteil bewegt, während der Rest ruhig bleibt.', 'Vestibu gom mọi mẩu giấy mà một phần cơ thể chuyển động còn phần còn lại giữ yên.'),
    ],
  },
  27: {
    title: c('Der richtige Moment', 'Đúng thời điểm'),
    beats: [
      c('Du bekommst eine Schüssel gereicht und merkst an den Fingerspitzen, wann ihr Gewicht ganz bei dir ist.', 'Ai đó đưa bạn một cái tô, và đầu ngón tay báo đúng lúc trọng lượng của nó đã hẳn sang tay bạn.'),
      c('Vestibu erkennt etwas, das sich bisher schlecht einordnen ließ: Hilfe hat manchmal einen genauen Zeitpunkt.', 'Vestibu nhận ra điều bấy lâu khó xếp chỗ: sự giúp đỡ đôi khi có một thời điểm rất chính xác.'),
      c('Er hängt den Zettel vom Glas dazu: Auch hier spüren die Hände den Moment, in dem sich das Gewicht verändert.', 'Cậu ghép thêm mẩu "cái lọ": ở đây tay cũng cảm được khoảnh khắc trọng lượng đổi thay.'),
    ],
  },
  28: {
    title: c('Nur für einen Stempel', 'Chỉ vì một con dấu'),
    beats: [
      c('Vestibu beugt sich vor, um den Stempel aufs Papier zu drücken, kippt etwas nach vorn und richtet sich wieder auf.', 'Vestibu cúi xuống đóng dấu lên giấy, hơi chúi về trước rồi đứng thẳng lại.'),
      c('Die Fußsohlen melden, dass der Druck dabei von vorn wieder nach hinten wandert.', 'Lòng bàn chân báo áp lực dịch từ phía trước ra lại phía sau.'),
      c('Gleichgewicht, Fußsohlen und Gehirn arbeiten blitzschnell zusammen, damit du nicht umkippst. „Nur für einen Stempel“, murmelt er, „bemerkenswert.“', 'Thăng bằng, bàn chân và não phối hợp chớp nhoáng để bạn không ngã. "Chỉ để đóng một con dấu thôi," cậu lẩm bẩm, "vậy mà đáng nể."'),
    ],
  },
  29: {
    title: c('Zur Seite treten', 'Bước sang bên'),
    beats: [
      c('In der Küche machst du einen Schritt zur Seite, damit sich eine Schublade öffnen lässt.', 'Trong bếp, bạn bước sang bên để mở được một ngăn kéo.'),
      c('Vestibu hatte sich die Spur als gerade Linie vorgestellt.', 'Vestibu cứ ngỡ dấu vết là một đường thẳng.'),
      c('Zum ersten Mal zeigt die Spur ihm, wozu das Ausweichen im Alltag gut ist.', 'Lần đầu tiên, dấu vết cho cậu thấy việc "né" có ích thế nào trong đời thường.'),
    ],
  },
  30: {
    title: c('Drei Zettel für morgen', 'Ba mẩu cho ngày mai'),
    beats: [
      c('Du ziehst deine Jacke aus und bemerkst, wie weit die Ellenbogen dabei nach hinten gehen.', 'Bạn cởi áo khoác và nhận ra khuỷu tay đưa ra sau xa đến thế nào.'),
      c('Vestibu legt die Notizen nebeneinander und fragt sich, welche Beobachtungen auch außerhalb der Wohnung gelten.', 'Vestibu xếp các ghi chú cạnh nhau, tự hỏi quan sát nào còn đúng cả khi ra khỏi nhà.'),
      c('Er steckt drei Zettel für morgen ein: den vom Stand, den vom Blick und den vom Ausweichen.', 'Cậu bỏ túi ba mẩu cho ngày mai: thế đứng, ánh nhìn và né tránh.'),
    ],
  },
  31: {
    title: c('Nicht nur die Sohlen', 'Không chỉ bàn chân'),
    beats: [
      c('An der Haustür ziehst du die Schuhe an und bemerkst, wie sich eine Fußspitze zum Schuh dreht.', 'Ở cửa, bạn mang giày và nhận ra một mũi chân xoay theo chiếc giày.'),
      c('Vestibu fragt die Fußsohlen, ob sie alles über die Stellung der Füße wissen.', 'Vestibu hỏi lòng bàn chân: liệu chúng có biết hết về tư thế của đôi chân không.'),
      c('Im Flur schlägt er den Zettel vom ersten Tag auf und hört, was neben den Fußsohlen auch die Beine zu sagen haben.', 'Nơi hành lang, cậu mở lại mẩu ngày đầu và lắng nghe thêm điều mà cẳng chân — chứ không chỉ bàn chân — muốn nói.'),
    ],
  },
  32: {
    title: c('Der Boden als Anker', 'Sàn làm điểm neo'),
    beats: [
      c('Auf dem Kissen sinkt Vestibu tiefer ein als erwartet, und sein Oberkörper neigt sich zur Seite.', 'Trên chiếc nệm, Vestibu lún sâu hơn tưởng, và thân trên nghiêng sang bên.'),
      c('Mit beiden Füßen fest am Boden richtet er sich wieder auf und kommt bequem an die Kissenkante.', 'Hai chân bám chắc xuống sàn, cậu ngồi thẳng lại và với tới mép nệm cho thoải mái.'),
      c('Seine Sensoren melden die Seitneigung und nutzen den Gegendruck des Bodens als stabilen Anker.', 'Cảm biến của cậu báo độ nghiêng và lấy lực chống từ sàn làm điểm neo vững.'),
    ],
  },
  33: {
    title: c('Um die Pfütze', 'Vòng qua vũng nước'),
    beats: [
      c('Auf dem Gehweg gehst du um eine Pfütze herum und setzt den nächsten Fuß kürzer auf.', 'Trên vỉa hè, bạn đi vòng qua một vũng nước và đặt bước kế tiếp ngắn lại.'),
      c('Vestibu merkt, wie schnell du die Schrittlänge wechselst.', 'Vestibu để ý bạn đổi độ dài bước nhanh đến thế nào.'),
      c('Er hält den Zettel vom Seitenschritt an die Skizze der Pfütze: Du änderst deinen Weg, weil etwas im Weg ist.', 'Cậu đặt mẩu "bước sang bên" cạnh hình vũng nước: bạn đổi đường vì có vật chắn lối.'),
    ],
  },
  34: {
    title: c('Platz machen', 'Nhường chỗ'),
    beats: [
      c('Du sitzt an der Haltestelle und rückst die Knie zur Seite, als sich jemand neben dich setzt.', 'Bạn ngồi ở bến xe và dịch đầu gối sang bên khi có người ngồi xuống cạnh.'),
      c('Deine Füße behalten ihren Platz.', 'Bàn chân bạn vẫn giữ nguyên chỗ.'),
      c('Aus dem Eintrag vom Sitzen wird ein Gegenbeispiel zur Pfütze: Manchmal reicht es, Platz zu machen, ohne einen Schritt zu tun.', 'Từ mẩu "ngồi" thành một ví dụ ngược với vũng nước: đôi khi chỉ cần nhường chỗ, chẳng cần bước đi.'),
    ],
  },
  35: {
    title: c('Federleicht oder schwer', 'Nhẹ như lông hay nặng'),
    beats: [
      c('Der Vogel auf dem Geländer sieht zu, wie Vestibu eine Feder mit ganz wenig Druck zwischen zwei Fingern hält.', 'Chú chim trên lan can nhìn Vestibu kẹp một chiếc lông vũ thật nhẹ giữa hai ngón.'),
      c('Er denkt an die Einkaufstüte, die er vorhin mit beiden Händen von unten gestützt hatte.', 'Cậu nhớ cái túi mua sắm lúc nãy phải đỡ từ dưới bằng cả hai tay.'),
      c('Er schreibt: „Hände tasten zart oder mit Druck und passen die Muskelspannung genau an.“ Der Vogel ist fort – ihm war das wohl längst klar.', 'Cậu ghi: "Tay chạm nhẹ hay mạnh và chỉnh lực cơ thật khéo." Chú chim đã bay đi – có lẽ nó biết điều đó từ lâu.'),
    ],
  },
  36: {
    title: c('Aufstehen der Reihe nach', 'Đứng lên theo thứ tự'),
    beats: [
      c('Du stehst von einer Bank auf und merkst, wie sich der Druck unter deinen Füßen verändert.', 'Bạn đứng dậy khỏi ghế băng và thấy áp lực dưới bàn chân đổi khác.'),
      c('Die Beine bekommen Gesellschaft vom Rücken, der sich mit nach vorn bewegt.', 'Đôi chân có thêm bạn đồng hành là lưng, cùng chồm về phía trước.'),
      c('Vestibu bittet Beine und Rücken, ihre Meldungen in der Reihenfolge abzugeben, in der sie dir beim Aufstehen geholfen haben.', 'Vestibu nhờ chân và lưng kể lại theo đúng thứ tự chúng đã giúp bạn đứng lên.'),
    ],
  },
  37: {
    title: c('Der Blick allein?', 'Chỉ mình ánh nhìn?'),
    beats: [
      c('Du gehst in einem weiten Bogen um ein abgestelltes Fahrrad.', 'Bạn đi một vòng cung rộng tránh chiếc xe đạp dựng bên đường.'),
      c('Der Blick entdeckt den freien Weg und ist überzeugt, damit sei die Sache erledigt.', 'Ánh nhìn tìm ra lối trống và đinh ninh thế là xong.'),
      c('Vestibu merkt sich diese Behauptung – der Blick allein wisse den Weg – für die nächste Kurve.', 'Vestibu ghi nhớ lời tuyên bố "chỉ mắt là biết đường" ấy, để dành cho khúc cua tới.'),
    ],
  },
  38: {
    title: c('Mit und ohne Gewicht', 'Có và không trọng lượng'),
    beats: [
      c('Du setzt die Einkaufstasche auf den Boden und bemerkst, dass du dich anders aufrichtest, sobald das Gewicht weg ist.', 'Bạn đặt túi mua sắm xuống sàn và nhận ra mình đứng thẳng khác hẳn khi hết nặng.'),
      c('Vestibu lässt den Rücken erzählen, wie sich der Unterschied anfühlt.', 'Vestibu để cái lưng kể lại sự khác biệt ấy ra sao.'),
      c('Auf dem Zettel von der Bank ergänzt er den Unterschied zwischen dem Aufrichten mit und ohne Gewicht.', 'Trên mẩu "ghế băng", cậu ghi thêm khác biệt giữa đứng thẳng khi có và khi không mang nặng.'),
    ],
  },
  39: {
    title: c('Ein Ankerpunkt', 'Một điểm neo'),
    beats: [
      c('Unter der Lampe versucht Vestibu, einen kleinen Kreis zu malen; in der Luft eiert der Pinsel um die Kurve.', 'Dưới ngọn đèn, Vestibu thử vẽ một vòng tròn nhỏ; để tay lơ lửng thì cây cọ run rẩy quanh đường cong.'),
      c('Beim zweiten Versuch legt er den Unterarm auf den Tisch – jetzt reicht eine kleine Bewegung aus der Hand.', 'Lần hai, cậu đặt cẳng tay lên bàn – giờ chỉ cần một cử động nhỏ của bàn tay.'),
      c('Liegt der Unterarm auf, geben Sensoren dem Gehirn einen festen Ankerpunkt, sodass die feine Handmuskulatur den Pinsel präzise steuert.', 'Khi cẳng tay có điểm tựa, cảm biến cho não một điểm neo chắc, để cơ tay tinh điều khiển cây cọ thật chính xác.'),
    ],
  },
  40: {
    title: c('Ruhig und doch bewegt', 'Yên mà vẫn động'),
    beats: [
      c('Nach dem Heimkommen hältst du kurz eine Hand auf den Brustkorb.', 'Về tới nhà, bạn đặt một tay lên lồng ngực trong chốc lát.'),
      c('Unter der Hand ist eine kleine Bewegung zu spüren, obwohl du schon stillstehst.', 'Dưới bàn tay có một chuyển động nhỏ, dù bạn đã đứng yên.'),
      c('„Ruhig kann sich bewegen“, liest Vestibu – jetzt mit zwei Beispielen: deinem Stand und der Bewegung unter deiner Hand.', '"Tĩnh vẫn có thể động", Vestibu đọc lại – giờ đã có hai ví dụ: thế đứng của bạn và chuyển động dưới bàn tay.'),
    ],
  },
  41: {
    title: c('Welcher Daumen oben', 'Ngón cái nào trên'),
    beats: [
      c('Du verschränkst am Tisch die Hände und bemerkst, welcher Daumen oben landet.', 'Bạn đan tay trên bàn và để ý ngón cái nào nằm trên.'),
      c('Beim Wechsel fühlt sich dieselbe Geste plötzlich ungewohnt an.', 'Khi đổi lại, cũng động tác ấy bỗng thấy lạ.'),
      c('Vestibu schreibt dazu, dass Vertrautheit offenbar auch eine Frage der Reihenfolge ist.', 'Vestibu ghi thêm: sự quen thuộc hóa ra cũng là chuyện thứ tự.'),
    ],
  },
  42: {
    title: c('Der erste Stein', 'Viên đá đầu tiên'),
    beats: [
      c('Über dem Bach liegt eine Reihe Trittsteine, und der erste sieht ganz verlässlich aus.', 'Qua suối có một hàng đá bước, và viên đầu trông thật đáng tin.'),
      c('Als Vestibu ihn berührt, merkt er, dass die Oberfläche glitschig ist.', 'Khi Vestibu chạm vào, cậu nhận ra mặt đá trơn.'),
      c('„Die Augen planen den Weg voraus. Erst die Fußsohle meldet, was dich erwartet, und das Gehirn sorgt sofort für Gleichgewicht.“', '"Mắt vạch đường trước. Phải tới lòng bàn chân mới báo điều đang chờ, và não lo thăng bằng ngay tức thì."'),
    ],
  },
  43: {
    title: c('Halten und schieben', 'Giữ và đẩy'),
    beats: [
      c('Du schiebst einen Teller zur Seite, während die andere Hand ein Glas festhält.', 'Bạn đẩy một cái đĩa sang bên trong khi tay kia giữ chiếc ly.'),
      c('Das Glas bleibt an seinem Platz.', 'Chiếc ly vẫn ở yên chỗ của nó.'),
      c('Vestibu erkennt dieselbe Arbeitsteilung wie beim Schraubglas: Eine Hand hält fest, die andere bewegt sich.', 'Vestibu nhận ra cùng cách chia việc như với cái lọ vặn nắp: một tay giữ chặt, tay kia làm.'),
    ],
  },
  44: {
    title: c('Das Geräusch passt', 'Âm thanh khớp'),
    beats: [
      c('Du hörst vom Flur aus ein Klirren und schaust in Richtung Küche.', 'Từ hành lang, bạn nghe tiếng loảng xoảng và nhìn về phía bếp.'),
      c('Dort siehst du den Löffel, der vom Tellerrand gerutscht ist.', 'Ở đó, bạn thấy chiếc thìa vừa trượt khỏi mép đĩa.'),
      c('Für Vestibu ist der Löffel das Gegenstück zum Rascheln an der Tür: Diesmal passt das Geräusch zu dem, was du findest.', 'Với Vestibu, chiếc thìa là cái đối của tiếng sột soạt ở cửa: lần này âm thanh khớp với điều bạn thấy.'),
    ],
  },
  45: {
    title: c('Derselbe Kontakt', 'Cùng một tiếp xúc'),
    beats: [
      c('An deinem Arbeitsplatz rückst du den Stuhl heran und stellst die Füße wieder unter den Tisch.', 'Ở nơi làm việc, bạn kéo ghế lại gần và đặt chân về dưới bàn.'),
      c('Vestibu erkennt denselben Wechsel wie beim Aufstehen von der Bank, nur kleiner.', 'Vestibu nhận ra cùng sự đổi tiếp xúc như lúc đứng dậy khỏi ghế băng, chỉ nhỏ hơn.'),
      c('Dass du denselben Kontakt zu Stuhl und Boden wiederfindest, bestärkt ihn, seine Funde nach Situation und Hinweis zu ordnen.', 'Việc bạn tìm lại đúng cảm giác tiếp xúc với ghế và sàn khiến cậu thêm chắc: nên xếp các phát hiện theo tình huống và tín hiệu.'),
    ],
  },
  46: {
    title: c('Die Augen gleichen aus', 'Mắt tự bù trừ'),
    beats: [
      c('Ein Blatt vom Blätterdach hängt Vestibu vor der Nase.', 'Một chiếc lá từ vòm cây rủ ngay trước mũi Vestibu.'),
      c('Er schiebt den Kopf zur Seite und behält einen kleinen Ast am anderen Ufer im Blick; erst hinterher merkt er, wie selbstverständlich seine Augen die Bewegung ausgeglichen haben.', 'Cậu nghiêng đầu sang bên mà vẫn giữ một cành nhỏ bên kia bờ trong tầm mắt; mãi sau mới thấy mắt mình đã bù trừ chuyển động tự nhiên đến thế.'),
      c('Bewegt sich der Kopf, meldet das Gleichgewichtsorgan Richtung und Tempo an die Augen, die blitzschnell entgegengesetzt drehen, damit das Ziel scharf bleibt.', 'Khi đầu động, cơ quan thăng bằng báo hướng và tốc độ cho mắt, mắt xoay ngược lại chớp nhoáng để mục tiêu luôn rõ.'),
    ],
  },
  47: {
    title: c('Eine kleine Drehung', 'Một cú xoay nhỏ'),
    beats: [
      c('Du drehst dich im Flur ein wenig um, um die Jacke vom Haken zu holen.', 'Nơi hành lang, bạn xoay người một chút để lấy áo khoác trên móc.'),
      c('Erst dabei fällt dir auf, wie viel die Füße bei so einer kleinen Drehung mitmachen.', 'Chính lúc ấy bạn mới thấy bàn chân tham gia nhiều thế nào trong một cú xoay nhỏ.'),
      c('Vestibu heftet die Drehung an den Zettel über den Stand im Flur.', 'Vestibu ghim cú xoay vào mẩu "thế đứng nơi hành lang".'),
    ],
  },
  48: {
    title: c('Führen und nachgeben', 'Dẫn và nhường'),
    beats: [
      c('Du rollst am Tisch einen Stift zwischen beiden Händen in die richtige Richtung.', 'Trên bàn, bạn lăn cây bút giữa hai tay cho về đúng hướng.'),
      c('Eine Hand gibt nach, die andere übernimmt, und wenig später wechseln sie die Rollen.', 'Một tay nhường, tay kia nhận, rồi lát sau chúng đổi vai.'),
      c('Vestibu notiert: Wer eben geführt hat, kann im nächsten Moment nachgeben.', 'Vestibu ghi: ai vừa dẫn dắt có thể nhường lại ở nhịp sau.'),
    ],
  },
  49: {
    title: c('Ohne Hinsehen', 'Không cần nhìn'),
    beats: [
      c('Auf einem Stein am Bach öffnet Vestibu seine Ledertasche und ertastet den gefalteten Fahrrad-Zettel, ohne hineinzuschauen.', 'Trên tảng đá bên suối, Vestibu mở túi da và sờ thấy mẩu "xe đạp" đã gấp mà không cần nhìn.'),
      c('Dein Gehirn kennt die Position deiner Finger und erkennt Gegenstände allein über die Fingerkuppen.', 'Não bạn biết vị trí các ngón tay và nhận ra đồ vật chỉ bằng đầu ngón.'),
      c('Er streicht das Wort „immer“ in seinem Satz über den Blick durch und steckt den Zettel ganz nach vorn.', 'Cậu gạch bỏ chữ "luôn luôn" trong câu về ánh nhìn, rồi để mẩu giấy lên đầu tiên.'),
    ],
  },
  50: {
    title: c('Langsamer gehen', 'Đi chậm hơn'),
    beats: [
      c('Du gehst im Hausflur langsamer, weil hinter einer Tür noch jemand spricht.', 'Bạn đi chậm lại trong hành lang vì sau một cánh cửa còn có người đang nói.'),
      c('Auf einmal bemerkst du, wie sich ein Schritt an den anderen anschließt.', 'Bỗng nhiên bạn nhận ra bước này nối tiếp bước kia.'),
      c('Vestibu ergänzt beim Pfützen-Zettel: Beim langsameren Gehen verändert sich vor allem die Zeit, in der du jeden Kontakt bemerken kannst.', 'Vestibu ghi thêm vào mẩu "vũng nước": đi chậm chủ yếu thay đổi khoảng thời gian bạn kịp cảm nhận mỗi lần chạm đất.'),
    ],
  },
  51: {
    title: c('Nach der Drehung', 'Sau khi xoay'),
    beats: [
      c('Du drehst dich in der Küche langsam zur Tür und siehst nacheinander Arbeitsplatte, Stuhllehne und Türrahmen.', 'Bạn xoay người trong bếp ra phía cửa, lần lượt thấy mặt bàn, lưng ghế rồi khung cửa.'),
      c('Am Türrahmen bleibt dein Blick kurz hängen.', 'Ánh nhìn bạn dừng lại một thoáng ở khung cửa.'),
      c('Vestibu versteht, warum du nach der Drehung an vertrauten Stellen so schnell wieder einen Bezug findest.', 'Vestibu hiểu vì sao sau khi xoay, bạn nhanh chóng tìm lại điểm tựa ở những chỗ quen.'),
    ],
  },
  52: {
    title: c('Für einen Moment gemeinsam', 'Chung nhau một thoáng'),
    beats: [
      c('Beim Abräumen reichst du einen Teller von einer Hand in die andere.', 'Lúc dọn bàn, bạn chuyền một cái đĩa từ tay này sang tay kia.'),
      c('Für einen kurzen Moment tragen ihn beide Hände.', 'Trong một khoảnh khắc ngắn, cả hai tay cùng đỡ nó.'),
      c('Unter „gemeinsam“ hält Vestibu fest, dass beide Hände beim Weiterreichen einen Augenblick dieselbe Aufgabe haben.', 'Dưới chữ "cùng nhau", Vestibu ghi: khi chuyền, hai tay có chung một nhiệm vụ trong chốc lát.'),
    ],
  },
  53: {
    title: c('Ein Schritt nach vorn', 'Một bước ra trước'),
    beats: [
      c('Das Reh senkt den Kopf zur Schale. Vestibu will sie anheben, merkt aber beim Vorbeugen, wie er sich auf die Zehen verlagert.', 'Con nai cúi đầu xuống bát. Vestibu định nhấc nó lên, nhưng khi cúi tới cậu thấy mình dồn lên mũi chân.'),
      c('Er setzt einen Fuß etwas weiter vor und erreicht sie, ohne sich so weit hinüberlehnen zu müssen.', 'Cậu đặt một chân ra trước xa hơn một chút và với tới mà không phải nghiêng người quá.'),
      c('Verlagert sich der Schwerpunkt auf die Zehen, melden Druckrezeptoren die drohende Instabilität, und ein Schritt nach vorn vergrößert die Unterstützungsfläche.', 'Khi trọng tâm dồn lên mũi chân, thụ thể áp lực báo nguy cơ mất vững, và một bước ra trước mở rộng chân đế.'),
    ],
  },
  54: {
    title: c('Auf weniger Platz', 'Trên khoảng hẹp hơn'),
    beats: [
      c('Beim Gehen änderst du die Richtung, als jemand aus einer Tür tritt.', 'Đang đi, bạn đổi hướng khi có người bước ra từ một cánh cửa.'),
      c('Erst nach dem Schritt fällt dir auf, dass du einen kleinen Ausweichweg gewählt hast.', 'Sau bước đi bạn mới nhận ra mình đã chọn một lối né nhỏ.'),
      c('Vestibu vergleicht den Ausweichschritt mit der Kurve um das Fahrrad: dieselbe Lösung auf weniger Platz.', 'Vestibu so bước né ấy với khúc cua qua xe đạp: cùng một lời giải trên khoảng hẹp hơn.'),
    ],
  },
  55: {
    title: c('Die Sitzfläche weiß es', 'Mặt ghế biết'),
    beats: [
      c('Du sitzt auf einem Stuhl und rückst ein Stück zur Mitte zurück.', 'Bạn ngồi trên ghế và nhích về phía giữa một đoạn.'),
      c('Vestibu muss weder die Füße noch den Flur befragen – die Sitzfläche liefert schon eine brauchbare Meldung.', 'Vestibu chẳng cần hỏi bàn chân hay hành lang – mặt ghế đã cho một tín hiệu đủ dùng.'),
      c('Im Sitzen kann dir die Sitzfläche Auskunft geben, auch wenn der Blick gerade bei etwas anderem ist.', 'Khi ngồi, mặt ghế có thể cho bạn biết, dù ánh nhìn đang bận chỗ khác.'),
    ],
  },
  56: {
    title: c('Hören im Dunkeln', 'Nghe trong bóng tối'),
    beats: [
      c('Im dunklen Wald hält Vestibu ein kleines Licht in den Händen. Neben dem Baumstumpf raschelt es, und er dreht sich ins Dunkle.', 'Trong rừng tối, Vestibu cầm một đốm sáng nhỏ. Cạnh gốc cây có tiếng sột soạt, cậu xoay về phía bóng tối.'),
      c('Im Licht liegt ein Blatt, das eben noch klang, als hätte es viele Beine.', 'Trong vùng sáng là một chiếc lá, vừa nãy nghe cứ như có nhiều chân.'),
      c('Ihm fällt auf, dass er sich ohne Licht dem Rascheln zugewandt hat. Er schreibt: „Das Richtungshören im Dunkeln funktioniert.“', 'Cậu nhận ra mình đã quay đúng hướng tiếng động khi chưa có đèn. Cậu ghi: "Nghe ra phương hướng trong bóng tối vẫn hoạt động."'),
    ],
  },
  57: {
    title: c('Die Tischplatte', 'Mặt bàn'),
    beats: [
      c('Du legst die Hände auf die Tischplatte und nimmst wahr, wie fest sie ist.', 'Bạn đặt tay lên mặt bàn và cảm nhận nó chắc đến thế nào.'),
      c('Vestibu stellt fest, dass auch die Hände sagen, wo dein Körper im Verhältnis zur Umgebung ist.', 'Vestibu nhận ra bàn tay cũng cho biết thân mình đang ở đâu so với xung quanh.'),
      c('Er ergänzt die Tischplatte auf der Liste der Dinge, die dir über Berührung einen festen Bezug geben.', 'Cậu thêm mặt bàn vào danh sách những thứ cho bạn một điểm tựa qua cái chạm.'),
    ],
  },
  58: {
    title: c('Deine eigene Zeile', 'Dòng của riêng bạn'),
    beats: [
      c('Du schaust vom Fenster wieder auf deinen Einkaufszettel.', 'Bạn nhìn ra cửa sổ rồi quay lại tờ mua sắm.'),
      c('Diesmal fällt dir selbst auf, wie schnell du die Zeile wiederfindest, und du benennst, woran du dich orientiert hast.', 'Lần này chính bạn nhận ra mình tìm lại dòng chữ nhanh thế nào, và tự gọi tên điều mình đã dựa vào.'),
      c('Vestibu lässt auf seinem nächsten Zettel eine Zeile für deine Beobachtungen frei.', 'Vestibu chừa một dòng trên mẩu kế tiếp cho những quan sát của bạn.'),
    ],
  },
  59: {
    title: c('Zwei Berichte', 'Hai bản báo cáo'),
    beats: [
      c('Du führst die Hände hinter dem Rücken zusammen und merkst, wann sich die Finger berühren.', 'Bạn đưa hai tay ra sau lưng và cảm nhận lúc các ngón chạm nhau.'),
      c('Vestibu hätte gern von beiden Händen denselben Bericht, bekommt aber einen von links und einen von rechts.', 'Vestibu muốn hai tay cùng một báo cáo, nhưng nhận một từ bên trái, một từ bên phải.'),
      c('Er fragt Hände und Blick getrennt und merkt, wie unterschiedlich ihre Berichte ausfallen.', 'Cậu hỏi riêng tay và mắt, và thấy báo cáo của chúng khác nhau thế nào.'),
    ],
  },
  60: {
    title: c('Karte und Blick', 'Bản đồ và hướng nhìn'),
    beats: [
      c('Auf der Karte zeigt der Weg zum Leuchtturm nach rechts, doch vor Vestibu steht der Turm links.', 'Trên bản đồ, lối ra hải đăng chỉ sang phải, nhưng trước mặt Vestibu tòa tháp lại ở bên trái.'),
      c('Er dreht sich ein Stück und hält die Karte so, wie er auf die Landschaft schaut – jetzt passt beides zusammen.', 'Cậu xoay người một đoạn và cầm bản đồ theo đúng hướng mình nhìn ra cảnh vật – giờ cả hai khớp nhau.'),
      c('Das Gehirn verknüpft Sehen, Gleichgewicht und Tiefensensibilität zur räumlichen Orientierung. „Sammelst du auch solche Funde? Was hat dir zuletzt geholfen, dich zurechtzufinden?“', 'Não nối thị giác, thăng bằng và cảm nhận sâu thành khả năng định hướng. "Bạn cũng đang góp nhặt những phát hiện như thế chứ? Điều gì vừa giúp bạn định hướng?"'),
    ],
  },
  61: {
    title: c('Dein eigener Fund', 'Phát hiện của chính bạn'),
    beats: [
      c('Du stehst vom Küchentisch auf und bemerkst, wie sich dein Gewicht auf die Füße verlagert.', 'Bạn đứng dậy khỏi bàn bếp và nhận ra trọng tâm dồn lên bàn chân.'),
      c('Seit Vestibu dich nach deinen eigenen Beobachtungen gefragt hat, fallen dir solche Wechsel häufiger auf.', 'Từ khi Vestibu hỏi về quan sát của riêng bạn, những chuyển đổi như thế đập vào mắt bạn thường hơn.'),
      c('Du nennst als Erstes den Druck unter den Füßen, und Vestibu trägt deinen Fund in die freie Zeile ein.', 'Bạn nêu trước tiên: áp lực dưới bàn chân, và Vestibu ghi phát hiện của bạn vào dòng để trống.'),
    ],
  },
  62: {
    title: c('Wo es langsamer wird', 'Chỗ chậm lại'),
    beats: [
      c('Du ziehst beim Telefonieren mit der Hand eine kleine Spirale in die Luft.', 'Vừa nói điện thoại, bạn vừa vẽ một vòng xoắn nhỏ trong không khí bằng tay.'),
      c('Dabei merkst du, wie leicht der Anfang ist und wo die Bewegung langsamer wird.', 'Bạn thấy đoạn mở đầu nhẹ nhàng thế nào và chỗ nào chuyển động chậm lại.'),
      c('Du ergänzt selbst Vestibus Notiz über das Bewegungstempo.', 'Chính bạn bổ sung vào ghi chú của Vestibu về nhịp chuyển động.'),
    ],
  },
  63: {
    title: c('Der Arm hilft mit', 'Cánh tay đỡ cùng'),
    beats: [
      c('Vestibu legt am Küstenweg eine Hand auf das Holzgeländer und schaut hinaus.', 'Trên lối ven biển, Vestibu đặt tay lên lan can gỗ và nhìn ra xa.'),
      c('Beim Abstützen des Arms bemerkt er, wie sich der Druck unter seinen Füßen verändert.', 'Khi tì cánh tay, cậu nhận ra áp lực dưới bàn chân đổi khác.'),
      c('Der Arm übernimmt Gewicht, und die Fußsohlen melden die Entlastung, damit der Stand stabil bleibt. „Beobachtest du so etwas auch schon?“', 'Cánh tay gánh bớt trọng lượng, và lòng bàn chân báo sự nhẹ đi để thế đứng vẫn vững. "Bạn cũng để ý điều này rồi chứ?"'),
    ],
  },
  64: {
    title: c('Kante und Kontakt', 'Mép bậc và cái chạm'),
    beats: [
      c('Du setzt am Treppenabsatz einen Fuß auf die nächste Stufe.', 'Ở chiếu nghỉ cầu thang, bạn đặt một chân lên bậc kế tiếp.'),
      c('Dein Blick hatte die Höhe schon erfasst, die Fußsohle meldet den Kontakt erst jetzt.', 'Mắt bạn đã ước lượng độ cao từ trước, lòng bàn chân giờ mới báo cái chạm.'),
      c('Vestibu möchte morgen darauf achten, wann ein Kontakt wieder aufhört.', 'Vestibu muốn ngày mai để ý xem khi nào một cái chạm kết thúc.'),
    ],
  },
  65: {
    title: c('Halten und loslassen', 'Nắm và buông'),
    beats: [
      c('Du öffnest die Finger, nachdem du eine Weile den Schlüssel festgehalten hast.', 'Bạn xòe ngón tay ra sau một lúc nắm chặt chìa khóa.'),
      c('Erst jetzt merkst du, dass du noch genauso fest zupackst wie vor der Haustür.', 'Giờ bạn mới thấy mình vẫn siết chặt y như lúc ở trước cửa.'),
      c('An den Fingern merkst du, wann du festhältst und wann du freigibst.', 'Ở ngón tay, bạn nhận ra khi nào mình nắm và khi nào buông.'),
    ],
  },
  66: {
    title: c('Ein Blick nach hinten', 'Liếc ra sau'),
    beats: [
      c('Du siehst dich im Flur um, bevor du einen Schritt zurücktrittst, um die Tür zu öffnen.', 'Bạn nhìn quanh hành lang trước khi lùi một bước để mở cửa.'),
      c('Während du Platz machst, siehst du die Kante hinter dir schon wieder nicht.', 'Trong lúc nhường chỗ, bạn lại không còn thấy mép phía sau mình.'),
      c('Du ergänzt, dass ein Blick nach hinten dir schon vor dem nächsten Schritt einen Hinweis geben kann.', 'Bạn ghi thêm: một cái liếc ra sau có thể cho gợi ý ngay trước bước kế tiếp.'),
    ],
  },
  67: {
    title: c('Die höhere Stufe', 'Bậc cao hơn'),
    beats: [
      c('Auf der Holztreppe ist eine Stufe höher als die davor. Vestibu sieht die Kante und unterbricht den Schwung für einen Moment.', 'Trên cầu thang gỗ, một bậc cao hơn bậc trước. Vestibu thấy mép và khựng nhịp một thoáng.'),
      c('Er hebt den Fuß höher und setzt ihn sicher auf; beim Aufsetzen merkt er, dass die ganze Sohle Platz hat.', 'Cậu nhấc chân cao hơn và đặt xuống thật vững; khi đặt, cậu thấy cả bàn chân có chỗ.'),
      c('Deine Augen erkennen die veränderte Stufenhöhe vor dem Schritt, das Gehirn passt die Beinbewegung an, und die Füße bestätigen den sicheren Stand.', 'Mắt bạn nhận ra bậc đổi độ cao trước khi bước, não chỉnh động tác chân, và bàn chân xác nhận thế đứng vững.'),
    ],
  },
  68: {
    title: c('Blick hin und zurück', 'Nhìn đi rồi về'),
    beats: [
      c('Du liest eine Nachricht und schaust dann zur Uhr am anderen Ende des Zimmers.', 'Bạn đọc một tin nhắn rồi nhìn đồng hồ ở cuối phòng.'),
      c('Als dein Blick zurückkehrt, findest du die Zeile wieder.', 'Khi ánh nhìn quay lại, bạn tìm thấy đúng dòng.'),
      c('Vestibu heftet deinen Blickwechsel an die allererste Notiz über die Drehung in der Küche – den vertrauten Ablauf hast du diesmal selbst erkannt.', 'Vestibu ghim cú đổi hướng nhìn vào ghi chú đầu tiên về cú xoay trong bếp – chuỗi quen thuộc lần này chính bạn nhận ra.'),
    ],
  },
  69: {
    title: c('Finger zählen', 'Đếm ngón tay'),
    beats: [
      c('Du zählst beim Einräumen an den Fingern ab, was noch fehlt.', 'Khi xếp đồ, bạn đếm trên ngón tay xem còn thiếu gì.'),
      c('Auch ohne hinzuschauen findest du den nächsten Finger.', 'Không cần nhìn, bạn vẫn tìm đúng ngón tiếp theo.'),
      c('Auf dem Schlüsselzettel ergänzt du, dass du deine Finger auch beim Abzählen gut auseinanderhalten kannst.', 'Trên mẩu "chìa khóa", bạn ghi thêm: lúc đếm bạn vẫn phân biệt rõ từng ngón.'),
    ],
  },
  70: {
    title: c('Wie Bewegung endet', 'Khi chuyển động dừng'),
    beats: [
      c('Vestibu steht an der offenen Tür, während sich draußen das Meer bewegt.', 'Vestibu đứng ở cửa mở, ngoài kia biển đang động.'),
      c('Ihm fiel der letzte Augenblick des Gehens auf, als seine Bewegung langsamer wurde und die Muskelspannung sanft heruntergesteuert wurde.', 'Cậu để ý khoảnh khắc cuối của bước đi, khi chuyển động chậm lại và lực cơ được hạ xuống thật êm.'),
      c('Jetzt hat er einen Fund darüber, wie Bewegung endet: „Auch Abbremsen hat einen Verlauf.“', 'Giờ cậu có một phát hiện về cách chuyển động kết thúc: "Phanh lại cũng có diễn tiến của nó."'),
    ],
  },
  71: {
    title: c('Kante und Halt', 'Mép bậc và chỗ vịn'),
    beats: [
      c('Du streifst mit der Fußspitze die Kante der ersten Stufe und legst eine Hand ans Geländer.', 'Bạn chạm mũi chân vào mép bậc đầu và đặt một tay lên lan can.'),
      c('Vestibu sieht, dass der Blick die Kante erfasst und deine Hand zugleich festen Kontakt hat.', 'Vestibu thấy mắt nắm được mép bậc còn tay thì có chỗ bám chắc cùng lúc.'),
      c('Diesmal sind dir zwei Dinge klar: wo die Stufe beginnt und wo du bei Bedarf Halt findest.', 'Lần này bạn rõ hai điều: bậc bắt đầu ở đâu và chỗ vịn khi cần.'),
    ],
  },
  72: {
    title: c('Vor dem Schritt', 'Trước khi bước'),
    beats: [
      c('Du schaust an der Tür nach rechts und links, bevor du auf den Gehweg trittst.', 'Ở cửa, bạn nhìn phải rồi trái trước khi bước ra vỉa hè.'),
      c('Dir fällt auf, dass du dir genau den Moment genommen hast, den du brauchtest.', 'Bạn nhận ra mình đã dành đúng khoảnh khắc mình cần.'),
      c('Inzwischen entscheidest du selbst, wann ein Blick zur Seite sinnvoll ist, und Vestibu findet die Stelle auf dem alten Zettel über Eile.', 'Giờ chính bạn quyết khi nào nên liếc sang bên, và Vestibu tìm lại chỗ ấy trên mẩu "vội" ngày xưa.'),
    ],
  },
  73: {
    title: c('Pendeln mit Arm', 'Đung đưa kèm tay'),
    beats: [
      c('Du streckst einen Arm zur Seite, um eine Tür offen zu halten, und dein Gewicht wandert ein wenig mit.', 'Bạn duỗi một tay sang bên để giữ cửa, và trọng tâm dịch theo một chút.'),
      c('Vestibu erkennt darin das vertraute Pendeln aus der Küche mit einem zusätzlichen Mitspieler.', 'Vestibu nhận ra ở đó cái "đung đưa" quen thuộc từ bếp, thêm một người chơi mới.'),
      c('Vestibu notiert am Rand, was dein ausgestreckter Arm daran verändert.', 'Vestibu ghi bên lề: cánh tay duỗi đã làm thay đổi điều gì.'),
    ],
  },
  74: {
    title: c('Eine Stufe höher', 'Lên một bậc'),
    beats: [
      c('Beim Hochgreifen zur Laterne legt Vestibu den Kopf in den Nacken und neigt sich nach hinten.', 'Khi với lên treo đèn, Vestibu ngả đầu ra sau rồi nghiêng cả người về phía sau.'),
      c('Er steigt eine Stufe höher, hebt den Arm und bleibt dabei aufrecht; die Füße liegen flach auf.', 'Cậu bước lên một bậc, nâng tay mà vẫn giữ thẳng người; hai bàn chân đặt bằng phẳng.'),
      c('Starkes Zurücklehnen verschiebt den Schwerpunkt nach hinten; auf der höheren Stufe melden Tiefensensibilität und Fußsohlen wieder einen stabilen Stand in der Körpermitte.', 'Ngả nhiều ra sau đẩy trọng tâm ra phía sau; đứng trên bậc cao hơn, cảm nhận sâu và bàn chân lại báo một thế đứng vững ở giữa người.'),
    ],
  },
  75: {
    title: c('Antwort oben', 'Trả lời khi lên tới'),
    beats: [
      c('Auf der Treppe hörst du jemanden deinen Namen sagen und wartest mit der Antwort, bis du oben bist.', 'Trên cầu thang, bạn nghe ai đó gọi tên và nán lại chưa trả lời cho tới khi lên tới nơi.'),
      c('Dort drehst du dich um und fragst, was gesagt wurde.', 'Lên tới nơi, bạn quay lại và hỏi vừa nãy nói gì.'),
      c('Dir ist aufgefallen, dass du den Moment deiner Antwort selbst wählen kannst.', 'Bạn nhận ra mình có thể tự chọn thời điểm để trả lời.'),
    ],
  },
  76: {
    title: c('Ein Bogen am Fenster', 'Vòng cung bên cửa sổ'),
    beats: [
      c('Dein Blick folgt einer Fliege in einem Bogen am Küchenfenster und kehrt zum Rahmen zurück.', 'Ánh nhìn bạn theo một con ruồi vẽ vòng cung ở cửa sổ bếp rồi về lại khung cửa.'),
      c('Vestibu erkennt die vertraute Abfolge, obwohl sich die Spur diesmal krümmt.', 'Vestibu nhận ra chuỗi quen thuộc, dù dấu vết lần này cong.'),
      c('Beim Fensterrahmen erkennst du selbst, woran dein Blick nach dem Bogen wieder anknüpft.', 'Ở khung cửa, chính bạn nhận ra ánh nhìn bám lại vào đâu sau vòng cung.'),
    ],
  },
  77: {
    title: c('Ein stimmiges Bild', 'Một bức tranh trọn vẹn'),
    beats: [
      c('Vestibu blättert im Sammelbuch und findet eine Seite mit Platz.', 'Vestibu lật cuốn sổ sưu tầm và tìm thấy một trang còn chỗ.'),
      c('Er zeichnet einen Fuß und einen angewinkelten Arm, weil er beim Sitzen beides zugleich bemerkt hat: den Boden unter den Füßen und die Hand am Blatt.', 'Cậu vẽ một bàn chân và một cánh tay gập, vì khi ngồi cậu cảm cả hai cùng lúc: sàn dưới chân và bàn tay trên trang giấy.'),
      c('Dein Gehirn bündelt Berührungs- und Druckreize von verschiedenen Körperstellen zu einem stimmigen Bild deiner Körperhaltung.', 'Não bạn gộp các tín hiệu chạm và ép từ nhiều nơi trên cơ thể thành một bức tranh thống nhất về tư thế.'),
    ],
  },
  78: {
    title: c('Die ungewohnte Hand', 'Tay không thuận'),
    beats: [
      c('Du greifst mit der ungewohnten Hand zur Tasse, weil die andere schon etwas hält.', 'Bạn với lấy cốc bằng tay không thuận vì tay kia đang cầm thứ khác.'),
      c('Der Griff dauert einen Augenblick länger, und du nimmst dir diesen Augenblick.', 'Động tác cầm lâu hơn một nhịp, và bạn cho mình đúng nhịp ấy.'),
      c('Du erkennst dieselbe kleine Verzögerung wie bei den verschränkten Händen.', 'Bạn nhận ra cùng độ trễ nhỏ như lúc đan tay.'),
    ],
  },
  79: {
    title: c('Richtung oder Ablenkung', 'Hướng hay xao nhãng'),
    beats: [
      c('Du gehst neben einer Fuge entlang und siehst, wie sie dir die Richtung zeigt.', 'Bạn đi dọc theo một đường ron và thấy nó chỉ hướng cho mình.'),
      c('Als das Telefon klingelt, lässt du es bis zur Tür klingeln.', 'Khi điện thoại reo, bạn cứ để nó reo cho tới khi ra tới cửa.'),
      c('Die Fuge liefert eine Richtung, das Klingeln eine mögliche Ablenkung – du entscheidest, was du gerade brauchst.', 'Đường ron cho một hướng, tiếng chuông cho một xao nhãng khả dĩ – bạn quyết điều nào mình đang cần.'),
    ],
  },
  80: {
    title: c('Weg vom Bildschirm', 'Rời màn hình'),
    beats: [
      c('Beim Arbeiten hebst du den Blick vom Bildschirm und bemerkst, wie nahe du davor sitzt.', 'Khi làm việc, bạn ngẩng khỏi màn hình và nhận ra mình ngồi gần đến thế nào.'),
      c('Du lehnst dich ein Stück zurück und schaust in den Raum.', 'Bạn ngả ra sau một chút và nhìn vào không gian.'),
      c('Auch ohne seinen Zettel findest du einen weiter entfernten Punkt, an dem dein Blick einen Moment bleiben kann.', 'Không cần mẩu giấy của cậu, bạn tự tìm một điểm xa hơn để ánh nhìn dừng lại một lát.'),
    ],
  },
  81: {
    title: c('Zwei Hände am Bild', 'Hai tay bên bức tranh'),
    beats: [
      c('An der Bilderwand rutscht eine Ecke des Hafenbilds nach unten.', 'Trên tường tranh, một góc bức tranh bến cảng tụt xuống.'),
      c('Vestibu hält sie mit links fest und richtet mit rechts die obere Kante aus; sobald sie sich bewegt, muss die linke Hand ein wenig nachgeben.', 'Vestibu giữ bằng tay trái và chỉnh cạnh trên bằng tay phải; hễ cạnh trên động, tay trái phải nhường một chút.'),
      c('Während die Augen die Ausrichtung prüfen, tauschen beide Hände über Druck- und Bewegungssensoren laufend Signale aus.', 'Trong khi mắt kiểm tra độ cân, hai tay liên tục trao tín hiệu qua cảm biến ép và chuyển động.'),
    ],
  },
  82: {
    title: c('Nur die Richtung', 'Chỉ cần hướng'),
    beats: [
      c('Du sitzt zu Hause und hörst ein Geräusch aus dem Treppenhaus.', 'Bạn ngồi ở nhà và nghe một tiếng động từ cầu thang.'),
      c('Diesmal reicht dir die Richtung, und du bleibst bei dem, was du gerade tust.', 'Lần này chỉ cần hướng là đủ, và bạn vẫn tiếp tục việc đang làm.'),
      c('Damals ging es nur darum, wo das Geräusch herkam – heute entscheidest du, ob es überhaupt wichtig ist.', 'Ngày xưa chỉ là tiếng động từ đâu – nay bạn quyết nó có quan trọng hay không.'),
    ],
  },
  83: {
    title: c('Reihenfolge egal', 'Thứ tự nào cũng được'),
    beats: [
      c('Du räumst nacheinander Tasse, Löffel, Glas und Teller weg.', 'Bạn dọn lần lượt cốc, thìa, ly và đĩa.'),
      c('Als die Reihenfolge durcheinandergerät, stellst du das Glas eben zuerst ab.', 'Khi thứ tự đảo lộn, bạn cứ đặt cái ly xuống trước.'),
      c('Vestibu schreibt diese beiden Beobachtungen einmal in dieselbe Zeile.', 'Vestibu viết cả hai quan sát ấy vào cùng một dòng.'),
    ],
  },
  84: {
    title: c('Das Ziel im Gehen', 'Mục tiêu khi đang đi'),
    beats: [
      c('Vestibu blättert im Sammelbuch, durchs Fenster sieht man den Leuchtturm.', 'Vestibu lật cuốn sổ, qua cửa sổ thấy ngọn hải đăng.'),
      c('Ihm fällt ein neuer Fund auf: Der Türgriff war für einen Moment auch so ein fester Punkt, den er schon sah, als seine Füße noch Schritte machten.', 'Cậu nhận ra một phát hiện mới: tay nắm cửa cũng từng là một điểm tựa, mà cậu đã thấy khi chân còn đang bước.'),
      c('„Die Augen erfassen das Ziel während der Bewegung, das Gehirn berechnet Position und Entfernung, und die Hand findet den Griff im Gehen.“', '"Mắt bắt lấy mục tiêu ngay trong khi di chuyển, não tính vị trí và khoảng cách, và tay tìm trúng nắm cửa khi đang đi."'),
    ],
  },
  85: {
    title: c('Hand hält, Fuß richtet', 'Tay giữ, chân chỉnh'),
    beats: [
      c('Du greifst nach einem Glas und drehst dich zum Spülbecken.', 'Bạn với lấy một cái ly rồi xoay về phía bồn rửa.'),
      c('Während die Hand das Glas aufrecht hält, richten sich deine Füße neu aus.', 'Trong khi tay giữ ly đứng thẳng, hai bàn chân sắp lại thế đứng.'),
      c('Du kannst beschreiben, wie Hände und Füße bei einer gewöhnlichen Drehung Verschiedenes beitragen.', 'Bạn có thể mô tả tay và chân đóng góp những phần khác nhau trong một cú xoay thường ngày.'),
    ],
  },
  86: {
    title: c('Bleiben oder rücken', 'Ở yên hay nhích'),
    beats: [
      c('Du legst auf dem Sofa eine Hand auf die gegenüberliegende Schulter und spürst die Wärme durch den Stoff.', 'Trên sofa, bạn đặt một tay lên vai bên kia và cảm hơi ấm qua lớp vải.'),
      c('Du kannst an dieser Stelle bleiben oder noch ein Stück rücken – du entscheidest.', 'Bạn có thể ở yên hoặc nhích thêm một chút – bạn quyết.'),
      c('Vestibu merkt, dass manche Zettel inzwischen schon eine Antwort von dir enthalten.', 'Vestibu nhận ra giờ đây một số mẩu giấy đã mang sẵn câu trả lời của bạn.'),
    ],
  },
  87: {
    title: c('Ein neues Detail', 'Một chi tiết mới'),
    beats: [
      c('Du stehst im Flur und streichst mit der linken Hand einen Fussel vom rechten Knie, das du dafür etwas anhebst.', 'Bạn đứng ở hành lang, tay trái phủi một sợi vải khỏi gối phải mà bạn khẽ nhấc lên.'),
      c('In einem vertrauten Raum entdeckst du plötzlich ein Detail, das du bisher kaum beachtet hast.', 'Trong một không gian quen, bạn bỗng thấy một chi tiết lâu nay hầu như chưa để ý.'),
      c('Du hältst fest, woran du beim Anheben des Knies Kontakt und Stand bemerkt hast; Vestibu legt es zu deinem ersten Fund unter den Füßen.', 'Bạn ghi lại điều mình cảm được về tiếp xúc và thế đứng khi nhấc gối; Vestibu để nó cạnh phát hiện đầu tiên dưới bàn chân.'),
    ],
  },
  88: {
    title: c('Eine Böe und ein Schritt', 'Cơn gió và một bước'),
    beats: [
      c('Auf dem Leuchtturm fängt eine Böe die Fahne und zieht Vestibus Arm zur Seite.', 'Trên hải đăng, một cơn gió giật lá cờ và kéo cánh tay Vestibu sang bên.'),
      c('Sein Gewicht wandert mit, und ein Fuß rückt nach außen, bevor er darüber nachdenkt; er zeichnet bloß eine schräge Fahne und zwei Füße.', 'Trọng tâm dịch theo, một bàn chân bước ra ngoài trước khi cậu kịp nghĩ; cậu chỉ vẽ một lá cờ nghiêng và hai bàn chân.'),
      c('Als blitzschnelle Schutzreaktion melden Innenohr sowie Muskel- und Gelenksensoren die Bewegung an Rückenmark und Gehirn, sodass ein Ausfallschritt dich abfängt, bevor du bewusst nachdenkst.', 'Như một phản xạ bảo vệ chớp nhoáng, tai trong cùng cảm biến cơ-khớp báo về tủy sống và não, một bước đỡ tự bắt lấy bạn trước khi kịp suy nghĩ.'),
    ],
  },
  89: {
    title: c('Die Frage kehrt zurück', 'Câu hỏi trở lại'),
    beats: [
      c('Du drehst dich im Sitzen zur Tür und wieder zum Tisch.', 'Bạn xoay người khi ngồi ra phía cửa rồi quay lại bàn.'),
      c('In dieser kleinen Bewegung erkennst du die Frage vom ersten Tag wieder: Woran merkst du, wie du dich gerade bewegst?', 'Trong động tác nhỏ ấy, bạn gặp lại câu hỏi ngày đầu: nhờ đâu bạn biết mình đang chuyển động thế nào?'),
      c('Weder beim Ausweichen vor dem Fahrrad noch beim Aufstehen von der Bank konnte ein einzelner Mitspieler erklären, wie du dich orientiert hast.', 'Dù là né xe đạp hay đứng dậy khỏi ghế băng, không một "người chơi" đơn lẻ nào giải thích nổi bạn đã định hướng ra sao.'),
    ],
  },
  90: {
    title: c('Gleichgewicht', 'Thăng bằng'),
    beats: [
      c('In der Küche verlagerst du dein Gewicht wie am ersten Tag, diesmal fällt es dir selbst auf.', 'Trong bếp, bạn dồn trọng tâm như ngày đầu, nhưng lần này chính bạn nhận ra.'),
      c('Vestibu liest seine erste Frage und schreibt darunter: „Gleichgewicht – so heißt das Zusammenspiel, mit dem du dich beim Stehen und Bewegen orientierst.“', 'Vestibu đọc lại câu hỏi đầu tiên và viết bên dưới: "Thăng bằng – đó là tên của sự phối hợp giúp bạn định hướng khi đứng và khi di chuyển."'),
      c('Der Blick legt einen neuen Zettel dazu: „Warum fühlt es sich am Bahnhof manchmal an, als führest du los, obwohl nur der Zug neben dir fährt?“', 'Ánh nhìn đặt thêm một mẩu mới: "Vì sao ở ga tàu đôi khi tưởng mình đang chạy, dù chỉ có đoàn tàu bên cạnh đang lăn bánh?"'),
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
