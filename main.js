import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

const canvas = document.querySelector('canvas')
const message = document.querySelector('#message')
const play = document.querySelector('#play')
const speed = document.querySelector('#speed')
const output = document.querySelector('output')

if (canvas.getContext('webgl2', { alpha: true, antialias: true })) {
  start()
} else {
  message.textContent = 'This scene needs WebGL 2. Enable hardware acceleration or try another browser.'
}

function start() {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true })
  const scene = new THREE.Scene()
  const camera = new THREE.OrthographicCamera()
  camera.position.set(-7, 4, 14)
  const orbit = new OrbitControls(camera, canvas)
  orbit.enablePan = orbit.enableZoom = false
  orbit.minPolarAngle = 0.45
  orbit.maxPolarAngle = Math.PI - 0.45

  const room = new RoomEnvironment()
  const lighting = new THREE.PMREMGenerator(renderer)
  scene.environment = lighting.fromScene(room, 0.03).texture
  scene.environmentIntensity = 0.75
  room.dispose()
  lighting.dispose()
  const sun = new THREE.DirectionalLight(0xfffaf2, 1.35)
  sun.position.set(-5, 8, 4)
  scene.add(sun)

  const steel = new THREE.MeshStandardMaterial({ color: 0x59677b, metalness: 0.85, roughness: 0.28 })
  const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 11, 32), steel)
  rail.rotation.z = Math.PI / 2
  rail.position.y = 2.5
  scene.add(rail)

  const sphere = new THREE.SphereGeometry(0.37, 48, 32)
  const collar = new THREE.CylinderGeometry(0.09, 0.09, 0.07, 24)
  const cap = new THREE.CylinderGeometry(0.055, 0.08, 0.09, 24)
  const thread = new THREE.LineBasicMaterial({ color: 0x566278 })
  const colors = [0x0755cf, 0x008be6, 0x00b2c2, 0x09bba2, 0x76c54a, 0xf2ca25,
    0xff991a, 0xff5e31, 0xef325d, 0xd33097, 0x9437dc, 0x5944e4, 0x323bd5]

  // Small-angle pendulums, with lengths in metres. Each successive bob
  // completes one extra swing during the common repeat period.
  const longest = 5
  const cycles = 24
  const repeat = cycles * 2 * Math.PI * Math.sqrt(longest / 9.81)
  const pendulums = colors.map((color, i) => {
    const length = longest * (cycles / (cycles + i)) ** 2
    const pivot = new THREE.Group()
    pivot.position.set((i - (colors.length - 1) / 2) * 0.83, rail.position.y, 0)
    for (const x of [-0.27, 0.27]) {
      const ring = new THREE.Mesh(collar, steel)
      ring.rotation.z = Math.PI / 2
      ring.position.x = x
      pivot.add(ring)
    }
    const wire = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-0.27, 0, 0), new THREE.Vector3(0, -length, 0), new THREE.Vector3(0.27, 0, 0)
    ])
    const bob = new THREE.Mesh(sphere, new THREE.MeshStandardMaterial({ color, metalness: 0.45, roughness: 0.25 }))
    bob.position.y = -length
    const mount = new THREE.Mesh(cap, steel)
    mount.position.y = 0.38
    bob.add(mount)
    pivot.add(new THREE.Line(wire, thread), bob)
    scene.add(pivot)
    return pivot
  })

  let time = 0
  let lastFrame
  function draw() {
    // Open partway into the cycle so the wave is visible even when paused.
    const phase = time / repeat + 0.09
    pendulums.forEach((pivot, i) => {
      pivot.rotation.x = 0.48 * Math.cos(2 * Math.PI * (cycles + i) * phase)
    })
    renderer.render(scene, camera)
  }

  // Fit the whole sweep, so a moving bob never changes the camera zoom.
  const sweep = new THREE.Box3(new THREE.Vector3(-5.6, -2.9, -2.7), new THREE.Vector3(5.6, 2.9, 2.7))
  const view = new THREE.Box3()
  function fit() {
    camera.updateMatrixWorld()
    view.copy(sweep).applyMatrix4(camera.matrixWorldInverse)
    const aspect = canvas.clientWidth / canvas.clientHeight
    const halfHeight = 1.05 * Math.max(view.max.y, view.max.x / aspect)
    camera.top = halfHeight
    camera.bottom = -halfHeight
    camera.right = halfHeight * aspect
    camera.left = -camera.right
    camera.updateProjectionMatrix()
    draw()
  }
  let portrait
  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas
    if (!width || !height) return
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(width, height, false)
    if (portrait !== (height > width)) {
      portrait = height > width
      if (portrait) camera.position.set(-14, 10, 9)
      else camera.position.set(-7, 4, 14)
      orbit.update()
      orbit.saveState()
    }
    fit()
  }
  new ResizeObserver(resize).observe(canvas)
  window.addEventListener('resize', resize)
  orbit.addEventListener('change', fit)
  canvas.addEventListener('keydown', event => {
    const turn = Math.PI / 24
    if (event.key === 'ArrowLeft') orbit.rotateLeft(turn)
    else if (event.key === 'ArrowRight') orbit.rotateLeft(-turn)
    else if (event.key === 'ArrowUp') orbit.rotateUp(turn)
    else if (event.key === 'ArrowDown') orbit.rotateUp(-turn)
    else return
    event.preventDefault()
  })

  function frame(now) {
    const seconds = Math.min((now - (lastFrame ?? now)) / 1000, 0.1)
    time = (time + seconds * speed.valueAsNumber) % repeat
    lastFrame = now
    draw()
  }
  let playing
  function setPlaying(enabled) {
    playing = enabled
    lastFrame = undefined
    play.title = playing ? 'Pause' : 'Play'
    play.setAttribute('aria-label', play.title)
    renderer.setAnimationLoop(playing ? frame : null)
  }
  play.addEventListener('click', () => setPlaying(!playing))
  document.addEventListener('visibilitychange', () => { lastFrame = undefined })
  function showSpeed() {
    output.value = speed.value + '×'
    speed.setAttribute('aria-valuetext', output.value)
  }
  speed.addEventListener('input', showSpeed)
  document.querySelector('#reset').addEventListener('click', () => {
    time = 0
    lastFrame = undefined
    speed.value = speed.defaultValue
    showSpeed()
    orbit.reset()
  })
  resize()
  showSpeed()
  message.hidden = true
  document.querySelector('fieldset').disabled = false
  setPlaying(!matchMedia('(prefers-reduced-motion: reduce)').matches)
}
