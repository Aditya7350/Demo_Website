import { useEffect } from 'react'
import { brand, products } from './content.js'
import Pack from './Pack.jsx'
import Stage from './Stage.jsx'
import EnquiryForm from './EnquiryForm.jsx'

export default function App() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => entries.forEach(e => e.target.classList.toggle('in', e.isIntersecting)),
      { threshold: 0.3 }
    )
    document.querySelectorAll('section').forEach(s => observer.observe(s))
    return () => observer.disconnect()
  }, [])

  return (
    <>
      <Stage />

      <div className="band" aria-hidden="true">
        {[0, 1].map(n => <div key={n}>{[0, 1, 2].flatMap(r => products.map(p => <span key={r + p.id}>{p.name}</span>))}</div>)}
      </div>

      {products.map((p, i) => {
        const art = <Pack id={p.id} />
        const copy = <div><h2>{p.name}</h2><p>{p.text}</p><ul>{p.points.map(x => <li key={x}>{x}</li>)}</ul></div>
        return <section key={p.id} id={p.id}><div className="w">{i % 2 ? <>{copy}{art}</> : <>{art}{copy}</>}</div></section>
      })}

      <footer id="contact">
        <div className="w" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: 36 }}>
          <div><h2>Stock our range</h2><p>For distributor, retail and product enquiries, send us a message.</p><p>© 2026 {brand}</p></div>
          <EnquiryForm />
        </div>
      </footer>
    </>
  )
}
