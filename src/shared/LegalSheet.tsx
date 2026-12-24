import { useState } from 'react'
import type { LegalDoc } from '../types'
import { LEGAL } from './legal'

interface Props {
  open: boolean
  onClose: () => void
}

export function LegalSheet({ open, onClose }: Props) {
  const [doc, setDoc] = useState<LegalDoc>('disclaimer')
  if (!open) return null
  return (
    <div className="legal-sheet" data-testid="legal-sheet" onClick={onClose}>
      <div className="legal-card" onClick={(event) => event.stopPropagation()}>
        <div className="legal-head">
          <h2>Legal / Compliance Drafts</h2>
          <button className="ghost" type="button" onClick={onClose}>Close</button>
        </div>
        <div className="legal-tabs">
          {(Object.keys(LEGAL) as LegalDoc[]).map((id) => (
            <button key={id} type="button" className={`chip ${doc === id ? 'is-on' : ''}`} onClick={() => setDoc(id)}>
              {LEGAL[id].title.replace(' · DRAFT', '')}
            </button>
          ))}
        </div>
        <h3>{LEGAL[doc].title}</h3>
        {LEGAL[doc].body.map((para) => (
          <p key={para}>{para}</p>
        ))}
      </div>
    </div>
  )
}

export function LegalFooter({ onOpen }: { onOpen: () => void }) {
  return (
    <footer className="legal-footer" data-testid="legal-footer">
      <span>Placeholder brand · concept listings only · NSW draft notices</span>
      <button type="button" className="ghost" onClick={onOpen}>Legal / Compliance</button>
    </footer>
  )
}
