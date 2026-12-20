import { L } from '../lib/i18n'

// What Vestibu says before each task of the self-test: one or two short sentences, the words that matter between stars.
const near = () => L('Der Stuhl steht in Reichweite.', 'Nhớ để ghế trong tầm với nhé.', 'Keep the chair within reach.')
const words: Record<string, () => string> = {
  parallel: () => `${L('Stell deine Füße *eng nebeneinander* und bleib *30 Sekunden* so stehen.', 'Đặt hai bàn chân *sát nhau* rồi đứng yên *30 giây*.', 'Put your feet *close together* and stand still for *30 seconds*.')} ${near()}`,
  'parallel-eyes': () => `${L('Wieder die Füße eng nebeneinander, jetzt mit *geschlossenen Augen*. Nach *30 Sekunden* hörst du einen Ton.', 'Vẫn đứng chụm chân, lần này *nhắm mắt*. Hết *30 giây* bạn sẽ nghe tiếng chuông.', 'Feet close together again, now with your *eyes closed*. You’ll hear a sound after *30 seconds*.')}`,
  tandem: () => `${L('Stell einen Fuß *genau vor den anderen*, die Ferse berührt die Zehen. Halte *30 Sekunden*.', 'Đặt một bàn chân *ngay trước bàn chân kia*, gót chạm mũi. Giữ *30 giây*.', 'Put one foot *right in front of the other*, heel touching toes. Hold for *30 seconds*.')}`,
  'tandem-eyes': () => L('Noch einmal Ferse an Zehen, jetzt mit *geschlossenen Augen*. Nach *30 Sekunden* hörst du einen Ton.', 'Lại đứng gót chạm mũi, lần này *nhắm mắt*. Hết *30 giây* bạn sẽ nghe tiếng chuông.', 'Heel to toe once more, now with your *eyes closed*. You’ll hear a sound after *30 seconds*.'),
  'flamingo-light-r': () => L('Leg deinen *rechten Fuß* leicht auf den linken. Bleib *30 Sekunden* so stehen.', 'Đặt nhẹ *bàn chân phải* lên bàn chân trái. Đứng như vậy *30 giây*.', 'Rest your *right foot* lightly on the left one. Stay like this for *30 seconds*.'),
  'flamingo-light-l': () => L('Jetzt andersherum: Der *linke Fuß* ruht auf dem rechten. Halte *30 Sekunden*.', 'Giờ đổi bên: *bàn chân trái* đặt lên bàn chân phải. Giữ *30 giây*.', 'Now the other way round: the *left foot* rests on the right one. Hold for *30 seconds*.'),
  'flamingo-r': () => `${L('Steh *30 Sekunden* auf dem *rechten Bein*.', 'Đứng trên *chân phải* trong *30 giây*.', 'Stand on your *right leg* for *30 seconds*.')} ${near()}`,
  'flamingo-l': () => `${L('Und jetzt *30 Sekunden* auf dem *linken Bein*.', 'Giờ đứng trên *chân trái* trong *30 giây*.', 'And now *30 seconds* on your *left leg*.')} ${near()}`,
  'steps-eyes': () => L('Geh mit *geschlossenen Augen* auf der Stelle: *50 Schritte*.', '*Nhắm mắt* và bước tại chỗ *50 bước*.', 'Walk on the spot with your *eyes closed*: *50 steps*.'),
  'mat-parallel': () => L('Roll deine Matte zusammen und stell dich darauf, die Füße *eng nebeneinander*. Halte *30 Sekunden*.', 'Cuộn thảm lại rồi đứng lên đó, hai bàn chân *sát nhau*. Giữ *30 giây*.', 'Roll up your mat and stand on it, feet *close together*. Hold for *30 seconds*.'),
  'mat-hip': () => L('Bleib auf der Matte, die Füße jetzt *hüftbreit*. Halte *30 Sekunden*.', 'Vẫn đứng trên thảm, hai bàn chân *rộng bằng hông*. Giữ *30 giây*.', 'Stay on the mat, feet now *hip-width apart*. Hold for *30 seconds*.'),
  cushion: () => L('Stell dich auf das *Luftkissen*, die Füße eng nebeneinander. Halte *30 Sekunden*.', 'Đứng lên *đệm hơi*, hai bàn chân sát nhau. Giữ *30 giây*.', 'Stand on the *air cushion*, feet close together. Hold for *30 seconds*.'),
  'tandem-fwd': () => L('Geh langsam *3 Meter* auf einer Linie, immer *Ferse an Zehen*.', 'Đi chậm *3 mét* trên một đường thẳng, *gót chạm mũi*.', 'Walk slowly for *3 metres* along a line, *heel to toe*.'),
  'tandem-back': () => L('Dasselbe *rückwärts*: langsam *3 Meter* auf der Linie.', 'Giờ đi *lùi* như vậy: thật chậm, *3 mét* trên đường thẳng.', 'The same *backwards*: slowly, *3 metres* along the line.'),
  'toes-fwd': () => L('Geh langsam *3 Meter* auf *Zehenspitzen*.', 'Kiễng chân, đi chậm *3 mét* trên *mũi chân*.', 'Walk slowly for *3 metres* on *tiptoe*.'),
  'toes-back': () => L('Auf Zehenspitzen *rückwärts*, langsam *3 Meter*.', 'Vẫn kiễng chân, đi *lùi* thật chậm *3 mét*.', 'On tiptoe *backwards*, slowly for *3 metres*.'),
  dynamic: () => L('Leg *10 Gegenstände* in einer Reihe aus und steig langsam darüber.', 'Xếp *10 đồ vật* thành hàng rồi bước chậm qua từng cái.', 'Lay out *10 objects* in a row and step slowly over them.'),
  'sit-stand': () => L('Setz dich *10-mal* langsam hin und steh wieder auf.', 'Ngồi xuống rồi đứng lên thật chậm, *10 lần*.', 'Sit down slowly and stand up again, *10 times*.'),
}
export const taskWords = (id: string) => words[id]()

/** Videos of the 18 tasks, task id → file in public/ (for example 'videos/check/parallel.mp4'). Until a video is there, its place stays empty. */
export const checkVideos: Record<string, string> = {}
