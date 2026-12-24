import type { LegalDoc } from '../types'

export const LEGAL: Record<LegalDoc, { title: string; body: string[] }> = {
  licence: {
    title: 'Licence notice · DRAFT',
    body: [
      'Licensed under the Property and Stock Agents Act 2002 (NSW) — Corporation Licence No. [PLACEHOLDER].',
      'Agent details [PLACEHOLDER]. Harbour & Point Property is a placeholder concept brand.',
    ],
  },
  price: {
    title: 'Price guide disclaimer · DRAFT',
    body: [
      'Price guides are estimates only, are subject to change and may differ from the sale price. Prospective purchasers should make their own enquiries. Prices must not mislead under the Australian Consumer Law and NSW underquoting rules.',
    ],
  },
  privacy: {
    title: 'Privacy Policy · DRAFT',
    body: [
      'Draft under the Privacy Act 1988 (Cth) and the Australian Privacy Principles.',
      'Enquiry forms on this concept site collect name, contact details and a message only in the browser UI, to demonstrate a response flow. Nothing is stored on a server.',
      'Map providers — OpenFreeMap / OpenStreetMap, AWS terrain tiles, and Google Maps Platform if enabled — may receive IP address and device data.',
      'Access, correction and complaints: [PLACEHOLDER contact], then the OAIC.',
    ],
  },
  terms: {
    title: 'Terms of Use · DRAFT',
    body: [
      'This is a concept site. Listings are fictional. Do not rely on the maps, prices, travel times or calculators.',
      'Map attribution must remain visible. NSW governing law. Liability is limited to the extent permitted by law.',
    ],
  },
  disclaimer: {
    title: 'Calculators & concept disclaimer · DRAFT',
    body: [
      'Harbour & Point Property is a placeholder concept brand. All listings are fictional and for demonstration only. Images are concept imagery.',
      'Mortgage, stamp duty and travel-time figures are indicative estimates only and not financial, legal or tax advice.',
    ],
  },
}
