import { useCallback, useEffect, useRef, useState } from 'react'

export function useServiceWorkerUpdate(isDirty: boolean) {
  const [online, setOnline] = useState(navigator.onLine)
  const [ready, setReady] = useState(location.protocol === 'file:')
  const [waitingSw, setWaitingSw] = useState<ServiceWorker | null>(null)
  const [pendingSwReload, setPendingSwReload] = useState(false)
  const isDirtyRef = useRef(isDirty)

  useEffect(() => {
    isDirtyRef.current = isDirty
  }, [isDirty])

  useEffect(() => {
    function updateOnline() {
      setOnline(navigator.onLine)
    }
    window.addEventListener('online', updateOnline)
    window.addEventListener('offline', updateOnline)

    let reloading = false
    const hadController = 'serviceWorker' in navigator && !!navigator.serviceWorker.controller
    function onControllerChange() {
      if (!hadController || reloading) return
      if (isDirtyRef.current) {
        setPendingSwReload(true)
        return
      }
      reloading = true
      location.reload()
    }

    if (import.meta.env.PROD && location.protocol !== 'file:' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('controllerchange', onControllerChange)
      navigator.serviceWorker
        .register('./sw.js')
        .then((reg) => {
          if (reg.waiting) setWaitingSw(reg.waiting)
          reg.addEventListener('updatefound', () => {
            const nextSw = reg.installing
            if (!nextSw) return
            nextSw.addEventListener('statechange', () => {
              if (nextSw.state === 'installed' && navigator.serviceWorker.controller) {
                setWaitingSw(nextSw)
              }
            })
          })
          return navigator.serviceWorker.ready
        })
        .then(() => setReady(true))
        .catch(() => setReady(false))
    }

    return () => {
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange)
      }
      window.removeEventListener('online', updateOnline)
      window.removeEventListener('offline', updateOnline)
    }
  }, [])

  const applyUpdate = useCallback(() => {
    if (isDirtyRef.current) return
    if (pendingSwReload) {
      location.reload()
    } else {
      waitingSw?.postMessage('SKIP_WAITING')
    }
  }, [pendingSwReload, waitingSw])

  return { online, ready, waitingSw, pendingSwReload, applyUpdate }
}
