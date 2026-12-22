import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { brand, products } from './content.js'
import Pack from './Pack.jsx'

const looks = {
  milk: { bg: '#1747a6', liquid: '#f4f8ff', accent: '#8fb4f5', line: 'Ready to pour into your day' },
  powder: { bg: '#1f6b52', liquid: '#fdf3dc', accent: '#3c9b79', line: 'Just add water and stir' },
  shake: { bg: '#e8730c', liquid: '#ffc22e', accent: '#f28a0c', line: 'Mango and milk, shaken together' }
}

function label(name, accent) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 768
  const g = c.getContext('2d')
  g.fillStyle = '#fff'; g.fillRect(0, 0, 512, 768)
  g.fillStyle = accent; g.beginPath(); g.moveTo(0, 500)
  g.bezierCurveTo(150, 390, 330, 610, 512, 480); g.lineTo(512, 768); g.lineTo(0, 768); g.fill()
  g.fillStyle = '#10254a'; g.textAlign = 'center'
  g.font = 'bold 34px sans-serif'; g.fillText(brand, 256, 90)
  g.font = 'bold 100px Georgia, serif'
  name.split(' ').forEach((w, i) => g.fillText(w[0].toUpperCase() + w.slice(1), 256, 230 + i * 110))
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace
  return t
}

function makePack(id, name) {
  const group = new THREE.Group()
  const mat = o => new THREE.MeshStandardMaterial({ roughness: 0.35, ...o })
  const face = mat({ map: label(name, looks[id].accent) })
  const plain = mat({ color: looks[id].accent })
  const add = (geo, m, y = 0) => { const x = new THREE.Mesh(geo, m); x.position.y = y; group.add(x); return x }
  if (id === 'milk') {
    add(new THREE.BoxGeometry(1.5, 2.4, 1.1), [face, face, plain, plain, face, face])
    const roof = add(new THREE.CylinderGeometry(0.12, 1, 0.6, 4, 1), mat({ color: '#dbe6fb' }), 1.5)
    roof.geometry.rotateY(Math.PI / 4); roof.scale.set(1.06, 1, 0.78)
  } else if (id === 'powder') {
    const geo = new THREE.BoxGeometry(1.9, 2.6, 0.9, 1, 12, 1), p = geo.attributes.position
    for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) * (1 - Math.max(0, p.getY(i)) / 1.4))
    geo.computeVertexNormals()
    add(geo, [plain, plain, plain, plain, face, face])
  } else {
    face.map.wrapS = THREE.RepeatWrapping; face.map.repeat.x = 2; face.map.offset.x = 0.5
    add(new THREE.CylinderGeometry(0.85, 0.72, 2.3, 48), [face, plain, plain])
    add(new THREE.CylinderGeometry(0.9, 0.9, 0.16, 48), mat({ color: '#ffffff' }), 1.22)
    const straw = add(new THREE.CylinderGeometry(0.08, 0.08, 1.3, 16), mat({ color: '#10254a' }), 1.75)
    straw.rotation.z = -0.25; straw.position.x = 0.2
  }
  return group
}

export default function Stage() {
  const wrap = useRef(null), canvas = useRef(null), api = useRef({ index: 0 })
  const [index, setIndex] = useState(0)
  const [noGl, setNoGl] = useState(false)

  useEffect(() => {
    let renderer
    try { renderer = new THREE.WebGLRenderer({ canvas: canvas.current, antialias: true, alpha: true }) }
    catch { setNoGl(true); return }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100); camera.position.set(0, 0.6, 9)
    scene.add(new THREE.HemisphereLight('#ffffff', '#8899bb', 2.2))
    const sun = new THREE.DirectionalLight('#ffffff', 1.6); sun.position.set(3, 4, 5); scene.add(sun)

    const packs = products.map(p => makePack(p.id, p.name))
    packs.forEach(p => { p.scale.setScalar(0); scene.add(p) })

    const seaGeo = new THREE.PlaneGeometry(40, 14, 90, 36); seaGeo.rotateX(-Math.PI / 2)
    const sea = new THREE.Mesh(seaGeo, new THREE.MeshStandardMaterial({ color: looks.milk.liquid, roughness: 0.25 }))
    sea.position.y = -1.7; scene.add(sea)

    const dropMat = new THREE.MeshStandardMaterial({ color: looks.milk.liquid, roughness: 0.15 })
    const ball = new THREE.SphereGeometry(1, 20, 16)
    const floaters = Array.from({ length: 26 }, () => {
      const m = new THREE.Mesh(ball, dropMat)
      m.scale.setScalar(0.04 + Math.random() * 0.14)
      m.userData = { x: (Math.random() - 0.5) * 12, y: (Math.random() - 0.3) * 6, z: -3 + Math.random() * 3, s: 0.4 + Math.random() }
      scene.add(m); return m
    })
    let splash = []
    const burst = () => {
      for (let i = 0; i < 40; i++) {
        const m = new THREE.Mesh(ball, dropMat); m.scale.setScalar(0.04 + Math.random() * 0.09)
        m.position.set(packs[api.current.index].position.x, 0, 0.8)
        m.userData = { v: new THREE.Vector3((Math.random() - 0.5) * 7, 2 + Math.random() * 5, Math.random() * 2) }
        scene.add(m); splash.push(m)
      }
    }

    let drag = null, spin = 0, speed = 0, shift = 0
    const el = canvas.current
    const down = e => { drag = { x: e.clientX, moved: 0 }; el.setPointerCapture(e.pointerId) }
    const move = e => { if (!drag) return; const dx = e.clientX - drag.x; drag.x = e.clientX; drag.moved += Math.abs(dx); speed = dx * 0.012; spin += speed }
    const up = () => { if (drag && drag.moved < 6 && !calm) burst(); drag = null }
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', () => { drag = null })

    const resize = () => {
      const w = el.clientWidth, h = el.clientHeight
      renderer.setSize(w, h, false); camera.aspect = w / h
      const wide = w > 760
      shift = wide ? 2 : 0
      camera.position.z = wide ? 9 : 11
      camera.setViewOffset(w, h, 0, wide ? 0 : -h * 0.16, w, h)
    }
    const ro = new ResizeObserver(resize); ro.observe(el)

    // Scrolling through the tall wrapper moves from one product to the next.
    const scroll = () => {
      const r = wrap.current.getBoundingClientRect()
      const t = Math.min(0.999, Math.max(0, -r.top / (r.height - innerHeight)))
      const i = Math.floor(t * products.length)
      if (i !== api.current.index) { api.current.index = i; setIndex(i); if (!calm) burst() }
    }
    addEventListener('scroll', scroll, { passive: true })

    const liquid = new THREE.Color(looks.milk.liquid)
    let last = performance.now()
    renderer.setAnimationLoop(now => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now
      const t = calm ? 0 : now / 1000, active = api.current.index
      liquid.set(looks[products[active].id].liquid)
      sea.material.color.lerp(liquid, 0.08); dropMat.color.lerp(liquid, 0.08)
      if (!drag) { spin += speed; speed *= 0.93; spin += (Math.round(spin / (Math.PI * 2)) * Math.PI * 2 - spin) * 0.03 }
      packs.forEach((p, i) => {
        const on = i === active
        p.scale.setScalar(THREE.MathUtils.lerp(p.scale.x, on ? 1 : 0, calm ? 1 : 0.1))
        p.visible = p.scale.x > 0.01
        p.position.set(shift, Math.sin(t * 1.6) * 0.15, 0)
        p.rotation.set(Math.sin(t) * 0.05, spin + Math.sin(t * 0.7) * 0.35 + (on ? 0 : 3), Math.sin(t * 1.3) * 0.08)
      })
      const pos = seaGeo.attributes.position
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i), z = pos.getZ(i)
        pos.setY(i, Math.sin(x * 0.9 + t * 1.8) * 0.18 + Math.cos(z * 1.3 + t * 1.3) * 0.15)
      }
      pos.needsUpdate = true; seaGeo.computeVertexNormals()
      floaters.forEach(f => {
        const u = f.userData
        f.position.set(u.x + Math.sin(t * u.s) * 0.3, u.y + Math.sin(t * u.s * 1.4) * 0.4, u.z)
      })
      splash = splash.filter(m => {
        m.userData.v.y -= 11 * dt; m.position.addScaledVector(m.userData.v, dt)
        if (m.position.y > -2) return true
        scene.remove(m); return false
      })
      renderer.render(scene, camera)
    })

    return () => {
      renderer.setAnimationLoop(null); ro.disconnect(); removeEventListener('scroll', scroll)
      el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up)
      scene.traverse(o => { o.geometry?.dispose(); [o.material].flat().forEach(m => { m?.map?.dispose(); m?.dispose() }) })
      renderer.dispose()
    }
  }, [])

  const go = i => {
    const el = wrap.current
    const top = el.getBoundingClientRect().top + scrollY
    scrollTo({ top: top + ((i + 0.5) / products.length) * (el.offsetHeight - innerHeight), behavior: 'smooth' })
  }
  const p = products[index], look = looks[p.id]

  return (
    <div className="stage" ref={wrap}>
      <div className="pin">
        {products.map((x, i) => <div key={x.id} className={'flood' + (i === index ? ' on' : '')} style={{ background: looks[x.id].bg }} />)}
        <div className="giant" key={p.id} aria-hidden="true">{p.name}</div>
        <canvas ref={canvas} aria-label={`3D ${p.name} pack. Drag to spin, tap to splash.`} />
        {noGl && <div className="fallback"><Pack id={p.id} /></div>}
        <nav className="w top">
          <b>{brand}</b><a href="#contact">Contact</a>
        </nav>
        <div className="story" key={'s' + p.id}>
          <h1>{p.name}</h1>
          <p>{look.line}</p>
          <a className="btn" href={`#${p.id}`}>Explore</a>
        </div>
        <div className="picker">
          {products.map((x, i) => <button key={x.id} aria-pressed={i === index} onClick={() => go(i)}>{x.name}</button>)}
          <small>Scroll to change. Drag to spin, tap to splash.</small>
        </div>
      </div>
    </div>
  )
}
