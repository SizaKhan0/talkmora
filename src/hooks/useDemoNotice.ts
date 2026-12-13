import { useCallback, useState } from 'react'

export interface DemoNotice {
  title: string
  body: string
}

/**
 * Small helper for actions that belong to future batches (calls, auth, real
 * translation…). Clicking such a control shows an honest notice instead of
 * pretending the feature works.
 */
export function useDemoNotice(): {
  notice: DemoNotice | null
  show: (title: string, body: string) => void
  dismiss: () => void
} {
  const [notice, setNotice] = useState<DemoNotice | null>(null)

  const show = useCallback((title: string, body: string) => {
    setNotice({ title, body })
  }, [])

  const dismiss = useCallback(() => setNotice(null), [])

  return { notice, show, dismiss }
}

/** Copy text to the clipboard with graceful fallback. */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}
