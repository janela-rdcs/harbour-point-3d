import { useState } from 'react'

export function EnquiryForm({ listingId }: { listingId: string }) {
  const [sent, setSent] = useState(false)
  if (sent) {
    return <p data-testid="enquiry-confirm">Thank you. This concept form stores nothing and does not contact an agent.</p>
  }
  return (
    <form
      data-testid="enquiry-form"
      onSubmit={(event) => {
        event.preventDefault()
        setSent(true)
      }}
    >
      <label className="field">Name<input required name="name" /></label>
      <label className="field">Email<input required type="email" name="email" /></label>
      <label className="field">Phone<input name="phone" /></label>
      <label className="field">Preferred time<input name="time" placeholder="Saturday morning" /></label>
      <label className="field">Message<textarea name="message" rows={3} defaultValue={`Private viewing request for ${listingId}`} /></label>
      <p className="fine-print">Concept only — nothing is saved or sent.</p>
      <button className="cta" type="submit">Request a private viewing</button>
    </form>
  )
}
