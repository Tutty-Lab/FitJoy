import * as THREE from 'three'

// Mobile-friendly WebGL renderer: capped pixel ratio, clear colours without film tones, and shadow maps.
// The picture is smoothed in core/InkPass.ts, so the canvas itself needs no smoothing.
export function createRenderer(host: HTMLElement) {
  const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'low-power' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.NoToneMapping
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  host.appendChild(renderer.domElement)
  return renderer
}
