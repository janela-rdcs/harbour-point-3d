export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function flyDuration(durationMs: number): number {
  return prefersReducedMotion() ? 0 : durationMs
}

export function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - ((-2 * t + 2) ** 3) / 2
}

/** If a compositor never starts a pending CSS animation, finish it so panels never stay invisible. */
export function settlePendingMotion(node: HTMLElement | null): void {
  if (!node || prefersReducedMotion()) return
  const finishIfStuck = () => {
    for (const animation of node.getAnimations({ subtree: true })) {
      if (animation.pending || animation.currentTime === 0 || animation.currentTime === null) animation.finish()
    }
  }
  window.requestAnimationFrame(() => {
    window.requestAnimationFrame(() => {
      const animations = node.getAnimations({ subtree: true })
      if (animations.some((animation) => animation.pending)) finishIfStuck()
    })
  })
  window.setTimeout(finishIfStuck, 180)
}
