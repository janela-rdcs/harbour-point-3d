export {}

declare global {
  interface Window {
    google?: {
      maps?: {
        importLibrary: (name: string) => Promise<Record<string, unknown>>
      }
    }
    __HP_MAP_READY?: boolean
    __HP_ENGINE?: string
    __HP_FOOTPRINT?: boolean
  }
}
