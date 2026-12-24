export function Wordmark() {
  return (
    <div className="wordmark">
      <svg width="36" height="36" viewBox="0 0 64 64" aria-hidden="true">
        <rect width="64" height="64" rx="14" fill="#0C1B24" />
        <path d="M10 40c8-10 16-10 22 0s14 10 22 0" stroke="#B8935A" strokeWidth="2.4" fill="none" />
        <path d="M18 28h8v16h-8zM38 22h8v22h-8z" fill="#E6DBC9" />
        <path d="M22 24l8-8 8 8" stroke="#A44A36" strokeWidth="2.2" fill="none" />
      </svg>
      <div>
        <strong>Harbour & Point</strong>
        <span>Lower North Shore</span>
      </div>
    </div>
  )
}
