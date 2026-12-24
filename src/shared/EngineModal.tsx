interface Props {
  open: boolean
  googleKeyDraft: string
  engineError: string | null
  onClose: () => void
  onGoogleKey: (value: string) => void
  onSave: () => void
  onClear: () => void
}

export function EngineModal({
  open,
  googleKeyDraft,
  engineError,
  onClose,
  onGoogleKey,
  onSave,
  onClear,
}: Props) {
  if (!open) return null
  return (
    <div className="legal-sheet" data-testid="overlay-engine" onClick={onClose}>
      <div className="legal-card" onClick={(event) => event.stopPropagation()}>
        <div className="legal-head">
          <h2>Map Engine</h2>
          <button className="ghost" type="button" onClick={onClose}>Close</button>
        </div>
        <p>Open 3D uses MapLibre, OpenFreeMap and AWS terrain with no key. Google Photorealistic 3D needs a Maps JavaScript API key with the Maps 3D library enabled.</p>
        <p>A pasted key is stored in sessionStorage only for this browser tab.</p>
        {engineError && <p className="engine-error">{engineError}</p>}
        <label className="field">
          Google Maps Platform API key
          <input
            data-testid="google-key-input"
            value={googleKeyDraft}
            onChange={(event) => onGoogleKey(event.target.value)}
            placeholder="Paste a session key"
            autoComplete="off"
          />
        </label>
        <div className="duty-modes">
          <button className="cta" type="button" data-testid="save-google-key" onClick={onSave}>Use Google Photoreal 3D</button>
          <button className="ghost" type="button" onClick={onClear}>Clear key & stay on Open 3D</button>
        </div>
      </div>
    </div>
  )
}
