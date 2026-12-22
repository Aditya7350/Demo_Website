import { useState } from 'react'

export default function EnquiryForm() {
  const [status, setStatus] = useState({ sending: false, message: '' })

  async function submit(e) {
    e.preventDefault()
    const form = e.currentTarget
    setStatus({ sending: true, message: '' })
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form)))
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      form.reset()
      setStatus({ sending: false, message: 'Thank you. Your enquiry has been received.' })
    } catch (err) {
      setStatus({ sending: false, message: err.message || 'Could not send. Please try again.' })
    }
  }

  return (
    <form onSubmit={submit}>
      <input name="name" placeholder="Your name" aria-label="Your name" required maxLength={100} />
      <input name="contact" placeholder="Email or phone" aria-label="Email or phone" required maxLength={150} />
      <textarea name="message" placeholder="Your enquiry" aria-label="Your enquiry" rows={4} required maxLength={2000} />
      <input name="website" className="trap" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <button className="btn" disabled={status.sending}>{status.sending ? 'Sending…' : 'Send enquiry'}</button>
      <p role="status">{status.message}</p>
    </form>
  )
}
