import { useMemo, useState } from 'react'
import { aud, midpoint } from '../lib/format'
import { calculateDuty } from '../lib/stampDuty'
import type { Listing } from '../types'

export function StampDutyBlock({ listing }: { listing: Listing }) {
  const [price, setPrice] = useState(midpoint(listing.priceMin, listing.priceMax))
  const [firstHome, setFirstHome] = useState(false)
  const [foreign, setForeign] = useState(false)
  const duty = useMemo(() => calculateDuty(price, { firstHome, foreignBuyer: foreign }), [price, firstHome, foreign])

  return (
    <section className="duty-block">
      <h3>NSW stamp duty · 2026–27</h3>
      <label className="field">
        Dutiable value {aud(price)}
        <input
          data-testid="duty-price"
          type="range"
          min={500000}
          max={12000000}
          step={10000}
          value={price}
          onChange={(event) => setPrice(Number(event.target.value))}
        />
      </label>
      <div className="duty-modes">
        <button type="button" className={`chip ${!firstHome && !foreign ? 'is-on' : ''}`} onClick={() => { setFirstHome(false); setForeign(false) }}>Standard</button>
        <button type="button" className={`chip ${firstHome ? 'is-on' : ''}`} data-testid="duty-first-home" onClick={() => setFirstHome((value) => !value)}>First home buyer</button>
        <button type="button" className={`chip ${foreign ? 'is-on' : ''}`} data-testid="duty-foreign" onClick={() => setForeign((value) => !value)}>Foreign buyer 9%</button>
      </div>
      <p className="font-mono" data-testid="duty-result">
        Duty {aud(duty.dutyPayable)}
        {duty.surcharge ? ` · surcharge ${aud(duty.surcharge)}` : ''}
        {` · total ${aud(duty.total)}`}
      </p>
      <p className="font-mono duty-band">{duty.band}</p>
      {duty.firstHomeNote && <p>{duty.firstHomeNote}</p>}
      <p className="fine-print">Indicative estimate only — 2026-27 NSW rates. Confirm with Revenue NSW or your conveyancer.</p>
    </section>
  )
}
