import { app, BrowserWindow, session, systemSettings } from '@mobrowser/api'
import type { Feedback } from './gen/app'
import { guardNavigation } from './navigation'

/**
 * Send Feedback, when the build environment sets `DROVER_FEEDBACK_URL` and `DROVER_FEEDBACK_KEY`
 * (Drover's release workflow does when the app takes feedback). Without both, everything here is
 * off and the menu and Settings → About hide Send Feedback.
 *
 * The window (`#/feedback`, src/renderer/components/feedback) collects the message; this module
 * sends it with the app version, system and runtime, and nothing else.
 */
const FEEDBACK_URL = __FEEDBACK_URL__
// Identifies the app to Drover; not a secret.
const FEEDBACK_KEY = __FEEDBACK_KEY__
export const FEEDBACK_ENABLED = FEEDBACK_URL !== '' && FEEDBACK_KEY !== ''

const CATEGORIES = ['bug', 'feature', 'question', 'other']
const EMAIL = /^(?:[A-Za-z0-9_'+\-]+\.)*[A-Za-z0-9_'+\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\-]*\.)+[A-Za-z]{2,}$/
const OS = { darwin: 'macos', win32: 'windows', linux: 'linux' } as const
const ARCH = { x64: 'x64', arm64: 'arm64' } as const

let feedbackWindow: BrowserWindow | null = null

/** Opens the Send Feedback window, or brings the open one forward with its draft. */
export function openFeedback(): void {
  if (!FEEDBACK_ENABLED) return
  if (feedbackWindow && !feedbackWindow.isClosed) {
    if (feedbackWindow.isMinimized) feedbackWindow.restore()
    feedbackWindow.show()
    feedbackWindow.focus()
    return
  }

  const win = new BrowserWindow()
  feedbackWindow = win
  guardNavigation(win)
  // A small form with the native titlebar on every platform.
  win.setTitle('Send Feedback')
  win.setSize({ width: 440, height: 560 })
  win.setResizable(false)
  win.browser.loadUrl(`${app.url}#/feedback`)
  win.on('closed', () => {
    if (feedbackWindow === win) feedbackWindow = null
  })
  win.centerWindow()
  win.show()
}

/** Sends one message to Drover, which takes it with a 202. */
export async function sendFeedback({
  text,
  category,
  email,
}: Feedback): Promise<'sent' | 'refused' | 'offline'> {
  if (!FEEDBACK_ENABLED) throw new Error('Feedback is not configured for this build')
  const address = email.trim()
  // What Drover accepts; the form checks the same.
  if (
    !text.trim() ||
    text.length > 5000 ||
    (category !== '' && !CATEGORIES.includes(category)) ||
    address.length > 254 ||
    (address !== '' && !EMAIL.test(address))
  )
    throw new Error('Invalid feedback')
  const response = await fetch(FEEDBACK_URL, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    // Undefined fields drop out of the JSON.
    body: JSON.stringify({
      type: 'feedback',
      key: FEEDBACK_KEY,
      version: app.version,
      system: {
        os: OS[process.platform as keyof typeof OS],
        arch: ARCH[process.arch as keyof typeof ARCH],
        locale: systemSettings.languageCode || undefined,
      },
      runtime: { chromium: /Chrome\/([\d.]+)/.exec(session.userAgent)?.[1] },
      text,
      category: category || undefined,
      email: address || undefined,
    }),
    signal: AbortSignal.timeout(30_000),
  }).catch((error: unknown) => {
    console.warn("Couldn't send feedback:", error)
    return null
  })
  if (!response) return 'offline'
  return response.status === 202 ? 'sent' : 'refused'
}
