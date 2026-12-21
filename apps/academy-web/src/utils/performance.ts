export function measureINP(callback: () => void): number {
  const start = performance.now()
  callback()
  return performance.now() - start
}

export function reportWebVitals() {
  // Web vitals reporting - install web-vitals package to enable
  // import('web-vitals').then(({ onINP, onLCP, onFCP, onCLS }) => { ... })
}

export function preloadRoute(importFn: () => Promise<unknown>) {
  let promise: Promise<unknown> | null = null
  return () => {
    if (!promise) promise = importFn()
    return promise
  }
}
