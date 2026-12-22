import type { Object3D } from 'three'

/** Work in small pieces: every `yield` is a place to pause, and `yield loadModel(…)` waits for a file and gives it back. */
export type Steps<Result = void> = Generator<Promise<unknown> | void, Result, Object3D | null>

const now = () => performance.now()
/** The next picture on the screen; a hidden page draws none, so there a short wait does. */
const nextFrame = () => new Promise<void>(go => { const late = setTimeout(go, 100); requestAnimationFrame(() => { clearTimeout(late); setTimeout(go) }) })

/** Does the work between the pictures of the screen, at most `budget()` milliseconds at a time. Gives undefined when `stopped()`. */
export async function inSteps<Result>(steps: Steps<Result>, budget: () => number, stopped: () => boolean): Promise<Result | undefined> {
  let since = now(), given: Object3D | null = null
  for (;;) {
    if (stopped()) { steps.return(undefined as Result); return }
    const step = steps.next(given)
    given = null
    if (step.done) return step.value
    if (step.value) given = await step.value as Object3D | null
    else if (now() - since > budget()) { await nextFrame(); since = now() }
  }
}
