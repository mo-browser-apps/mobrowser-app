import * as React from "react"
import { CheckIcon, CircleAlertIcon } from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Empty, EmptyContent, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { ipc } from "@/gen/ipc"

// The values Drover accepts as `category`.
const CATEGORIES = [
  { label: "None", value: null },
  { label: "Bug", value: "bug" },
  { label: "Feature request", value: "feature" },
  { label: "Question", value: "question" },
  { label: "Other", value: "other" },
]

// Drover's limits on the message and the email, and the email addresses it accepts.
const MAX_LENGTH = 5000
const MAX_EMAIL = 254
const EMAIL = /^(?:[A-Za-z0-9_'+\-]+\.)*[A-Za-z0-9_'+\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\-]*\.)+[A-Za-z]{2,}$/
const count = new Intl.NumberFormat()

/**
 * The Send Feedback window (opened by src/main/feedback.ts at `#/feedback`): an optional category,
 * the message, an optional email for a reply, and Send. The main process sends it.
 */
export function FeedbackApp() {
  const [category, setCategory] = React.useState<string | null>(null)
  const [text, setText] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [emailInvalid, setEmailInvalid] = React.useState(false)
  const [status, setStatus] = React.useState<"editing" | "sending" | "sent" | "refused" | "offline">(
    "editing",
  )
  const emailRef = React.useRef<HTMLInputElement>(null)
  // The browser's own limit may count some characters differently, so check again here.
  const tooLong = text.length > MAX_LENGTH

  React.useEffect(() => {
    document.title = "Send Feedback"
  }, [])

  function send(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (status === "sending" || !text.trim() || tooLong) return
    if (email.trim() && !EMAIL.test(email.trim())) {
      setEmailInvalid(true)
      emailRef.current?.focus()
      return
    }
    setStatus("sending")
    ipc.app
      .SendFeedback({ text, category: category ?? "", email: email.trim() })
      .then(({ result }) => setStatus(result === "sent" || result === "refused" ? result : "offline"))
      .catch((error: unknown) => {
        console.warn("Couldn't send feedback:", error)
        setStatus("offline")
      })
  }

  if (status === "sent") {
    return (
      <main className="flex h-svh flex-col bg-background">
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <CheckIcon />
            </EmptyMedia>
            <EmptyTitle>Thanks for your feedback</EmptyTitle>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="secondary" onClick={() => window.close()}>
              Close
            </Button>
          </EmptyContent>
        </Empty>
      </main>
    )
  }

  const sending = status === "sending"
  const failed = status === "refused" || status === "offline"

  return (
    <main className="h-svh overflow-y-auto bg-background">
      <form noValidate onSubmit={send} className="flex flex-col gap-5 p-5">
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="feedback-category">Category</FieldLabel>
            <Select items={CATEGORIES} value={category} onValueChange={setCategory}>
              <SelectTrigger id="feedback-category" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {CATEGORIES.map((item) => (
                    <SelectItem key={item.label} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>
          <Field data-invalid={tooLong || undefined}>
            <FieldLabel htmlFor="feedback-message">Message</FieldLabel>
            <Textarea
              id="feedback-message"
              value={text}
              onChange={(event) => setText(event.target.value)}
              maxLength={MAX_LENGTH}
              autoFocus
              className="max-h-64 min-h-32"
              aria-describedby="feedback-message-count"
              aria-invalid={tooLong || undefined}
            />
            <FieldDescription id="feedback-message-count" className="text-right tabular-nums">
              {count.format(text.length)} / {count.format(MAX_LENGTH)}
            </FieldDescription>
          </Field>
          <Field data-invalid={emailInvalid || undefined}>
            <FieldLabel htmlFor="feedback-email">Email (optional)</FieldLabel>
            <Input
              ref={emailRef}
              id="feedback-email"
              type="email"
              maxLength={MAX_EMAIL}
              value={email}
              onChange={(event) => {
                setEmail(event.target.value)
                setEmailInvalid(false)
              }}
              aria-invalid={emailInvalid || undefined}
            />
            {emailInvalid ? (
              <FieldError>Enter a valid email address, or leave it empty.</FieldError>
            ) : (
              <FieldDescription>Used only to reply to you.</FieldDescription>
            )}
          </Field>
        </FieldGroup>
        {failed && (
          <Alert variant="destructive">
            <CircleAlertIcon />
            <AlertTitle>Couldn't send your feedback</AlertTitle>
            <AlertDescription>
              {status === "offline"
                ? "Check your internet connection and try again."
                : "Feedback can't be sent right now. Try again later."}
            </AlertDescription>
          </Alert>
        )}
        <div className="flex justify-end">
          <Button type="submit" disabled={sending || !text.trim() || tooLong}>
            {sending && <Spinner data-icon="inline-start" />}
            {failed ? "Try Again" : "Send"}
          </Button>
        </div>
      </form>
    </main>
  )
}
