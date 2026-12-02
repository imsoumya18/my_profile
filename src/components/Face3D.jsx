import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import faceData from '../assets/images/face3d.png'

// Holographic point-cloud of the face, built from a packed data image:
//   R = depth (Depth Anything V2), G = person mask, B = luminance.
// Fixed behind the page in a static pose with a gentle float.

const VERT = /* glsl */ `
  attribute vec3 aStart;
  attribute float aLum;
  attribute float aRand;
  uniform float uProgress;
  uniform float uTime;
  uniform float uSize;
  uniform float uPixelRatio;
  varying float vLum;
  varying float vScan;
  varying float vDepth;
  varying float vY;
  void main() {
    float t = smoothstep(0.0, 1.0, clamp(uProgress * 1.4 - aRand * 0.4, 0.0, 1.0));
    vec3 p = mix(aStart, position, t);
    p.z += sin(uTime * 1.3 + p.y * 9.0 + aRand * 6.28) * 0.004;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * uPixelRatio * (0.55 + aLum * 0.9) / -mv.z;
    vLum = aLum;
    vDepth = position.z;
    vY = position.y;
    float scanY = mod(uTime * 0.35, 2.6) - 1.3;
    vScan = smoothstep(0.06, 0.0, abs(position.y - scanY));
  }
`

const FRAG = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uColor2;
  uniform float uOpacity;
  varying float vLum;
  varying float vScan;
  varying float vDepth;
  varying float vY;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    if (d > 0.5) discard;
    float soft = smoothstep(0.5, 0.0, d);
    vec3 col = mix(uColor2, uColor, clamp(vLum * 1.25 + vDepth * 0.8, 0.0, 1.0));
    col += vScan * 0.25;
    float fade = smoothstep(-0.95, -0.25, vY);
    float a = soft * (0.38 + vLum * 0.75 + vScan * 0.3) * uOpacity * fade;
    gl_FragColor = vec4(col, a);
  }
`

function buildGeometry(img) {
  const W = img.width, H = img.height
  const cv = document.createElement('canvas')
  cv.width = W; cv.height = H
  const ctx = cv.getContext('2d', { willReadFrequently: true })
  ctx.drawImage(img, 0, 0)
  const px = ctx.getImageData(0, 0, W, H).data
  const pos = [], start = [], lum = [], rnd = []
  const scale = 2.2, aspect = W / H, depthScale = 0.6
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4
      if (px[i + 1] < 140 || y > H * 0.8) continue
      const d = px[i] / 255
      // Mirrored so the side profile looks to the right.
      const px3 = -(x / W - 0.5) * scale * aspect
      const py3 = -(y / H - 0.5) * scale
      pos.push(px3, py3, d * depthScale - depthScale * 0.5)
      const r = 2.5 + Math.random() * 2.5, th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1)
      start.push(r * Math.sin(ph) * Math.cos(th), r * Math.sin(ph) * Math.sin(th), r * Math.cos(ph))
      lum.push(px[i + 2] / 255)
      rnd.push(Math.random())
    }
  }
  // Centre on the head (upper part of the silhouette) so it sits mid-screen.
  let cx = 0, cy = 0, n = 0
  const maxY = Math.max(...pos.filter((_, i) => i % 3 === 1))
  for (let i = 0; i < pos.length; i += 3) if (pos[i + 1] > maxY - scale * 0.5) { cx += pos[i]; cy += pos[i + 1]; n++ }
  cx /= n || 1; cy /= n || 1
  for (let i = 0; i < pos.length; i += 3) { pos[i] -= cx; pos[i + 1] -= cy - 0.15 }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('aStart', new THREE.Float32BufferAttribute(start, 3))
  g.setAttribute('aLum', new THREE.Float32BufferAttribute(lum, 1))
  g.setAttribute('aRand', new THREE.Float32BufferAttribute(rnd, 1))
  return g
}

export default function Face3D({ color = '#3fb950', color2 = '#1f6feb', opacity = 1, light = false, className }) {
  const mount = useRef(null)
  const uniformsRef = useRef(null)
  const matRef = useRef(null)

  useEffect(() => {
    const el = mount.current
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: 'high-performance' })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    el.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50)
    camera.position.set(0, 0, 4.4)

    const uniforms = {
      uProgress: { value: reduce ? 1 : 0 },
      uTime: { value: 0 },
      uSize: { value: 11 },
      uPixelRatio: { value: renderer.getPixelRatio() },
      uColor: { value: new THREE.Color(color) },
      uColor2: { value: new THREE.Color(color2) },
      uOpacity: { value: opacity },
    }
    uniformsRef.current = uniforms
    const material = new THREE.ShaderMaterial({
      vertexShader: VERT, fragmentShader: FRAG, uniforms,
      transparent: true, depthWrite: false, blending: light ? THREE.NormalBlending : THREE.AdditiveBlending,
    })
    matRef.current = material
    const group = new THREE.Group()
    scene.add(group)
    let points

    const img = new Image()
    img.onload = () => {
      points = new THREE.Points(buildGeometry(img), material)
      group.add(points)
    }
    img.src = faceData

    const resize = () => {
      const w = el.clientWidth, h = el.clientHeight
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(el)


    let raf, visible = true
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting })
    io.observe(el)
    const clock = new THREE.Clock()
    const loop = () => {
      raf = requestAnimationFrame(loop)
      if (!visible) return
      const dt = Math.min(clock.getDelta(), 0.05)
      uniforms.uTime.value += dt
      if (points && uniforms.uProgress.value < 1) uniforms.uProgress.value = Math.min(1, uniforms.uProgress.value + dt * 0.55)
      // Static pose with a gentle float — no scroll-driven rotation.
      const t = uniforms.uTime.value
      group.rotation.set(Math.sin(t * 0.35) * 0.015, 0.08 + Math.sin(t * 0.25) * 0.02, 0)
      group.position.y = Math.sin(t * 0.6) * 0.035
      renderer.render(scene, camera)
    }
    loop()

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect(); io.disconnect()
      points?.geometry.dispose(); material.dispose(); renderer.dispose()
      renderer.domElement.remove()
    }
  }, [])

  useEffect(() => {
    const u = uniformsRef.current
    if (!u) return
    u.uColor.value.set(color); u.uColor2.value.set(color2); u.uOpacity.value = opacity
    if (matRef.current) { matRef.current.blending = light ? THREE.NormalBlending : THREE.AdditiveBlending; matRef.current.needsUpdate = true }
  }, [color, color2, opacity, light])

  return <div ref={mount} className={className} aria-hidden />
}
