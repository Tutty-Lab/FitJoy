// Bonus exercises that have their own demo clip in public/videos/bonus/<id>.mp4 (+ .webp poster).
// The others fall back to the base exercise video.
const withVideo = new Set(["mitte","gesicht-und-haende","haende-auflegen","ohren","gegenstaende-bewusst-fuehlen","rechts-und-links","mini-massage-der-haende","weitblick","pendeln","entspannte-schultern","kaffeepause","seitenschritt","ellenbogen-nach-hinten","fussspitze-nach-innen","knie-nach-innen-und-aussen","aufstehen-aus-dem-sitzen","grosse-sanfte-kurve"])
const base = import.meta.env.BASE_URL
export const bonusVideo = (id?: string) => id && withVideo.has(id) ? { src: `${base}videos/bonus/${id}.mp4`, poster: `${base}videos/bonus/${id}.webp` } : null
