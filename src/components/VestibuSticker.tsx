import type { CoachMoment } from './SessionCoach'

// Static hand-drawn "sticker" set of Vestibu, one pose per coaching moment (in /public/vestibu/sticker-*.webp).
// Used instead of the animated rig for the calm storybook screens (day sheet, intro, countdown, finish, bonus).
const POSE: Record<CoachMoment, string> = {
  ready: 'ready',
  guide: 'guide',
  practice: 'practice',
  pause: 'pause',
  done: 'done',
  bonus: 'bonus',
}

export default function VestibuSticker({ moment, className = '' }: { moment: CoachMoment; className?: string }) {
  return <img
    src={`${import.meta.env.BASE_URL}vestibu/sticker-${POSE[moment]}.webp`}
    alt="Vestibu" draggable={false} loading="lazy"
    className={`vestibu-sticker ${className}`}
  />
}
