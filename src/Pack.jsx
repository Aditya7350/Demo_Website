// Placeholder drawings. Replace with <img src="/your-photo.png" /> when photos arrive.
const label = { textAnchor: 'middle', fontFamily: 'Georgia,serif', fontWeight: 'bold', fill: '#10254a' }
const packs = {
  milk: <><path d="M14 50 34 16h62l12 34z" fill="#dbe6fb"/><path fill="#b9cbee" d="M34 6h62v12H34z"/><rect x="14" y="50" width="94" height="166" rx="3" fill="#fff"/><path d="M14 140q25-22 47 0t47 0v76H14z" fill="#8fb4f5"/><text x="61" y="92" fontSize="30" {...label}>Milk</text></>,
  powder: <><path d="M14 46h92l8 170H6z" fill="#fff"/><path d="M14 30h92v18H14z" fill="#c4e0d3"/><path d="M10 150q50-26 100 0l3 66H7z" fill="#3c9b79"/><text x="60" y="96" fontSize="24" {...label}>Milk</text><text x="60" y="122" fontSize="24" {...label}>Powder</text></>,
  shake: <><rect x="68" y="2" width="9" height="56" rx="4" fill="#10254a" transform="rotate(12 72 30)"/><rect x="20" y="46" width="80" height="170" rx="12" fill="#ffd45c"/><path d="M20 150q20-20 40 0t40 0v54q0 12-12 12H32q-12 0-12-12z" fill="#f28a0c"/><text x="60" y="92" fontSize="21" {...label}>Mango</text><text x="60" y="118" fontSize="21" {...label}>Shake</text></>
}
export default function Pack({ id }) {
  return <svg viewBox="0 0 120 220" aria-hidden="true">{packs[id]}</svg>
}
