import type {
  EmailAdapter,
  EmailSendInput,
  EmailSendResult,
} from './email.interface'
import { classifyHttpEmailError } from '../../services/email.service'

const RESEND_API_URL = 'https://api.resend.com/emails'

export interface ResendAdapterOptions {
  apiKey: string
  timeoutMs?: number
  fetchFn?: typeof fetch
}

export class ResendAdapter implements EmailAdapter {
  readonly providerName = 'resend'
  private readonly apiKey: string
  private readonly timeoutMs: number
  private readonly fetchFn: typeof fetch

  constructor(options: ResendAdapterOptions) {
    this.apiKey = options.apiKey
    this.timeoutMs = options.timeoutMs ?? 10_000
    this.fetchFn = options.fetchFn ?? fetch
  }

  async send(input: EmailSendInput): Promise<EmailSendResult> {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), this.timeoutMs)

    try {
      const response = await this.fetchFn(RESEND_API_URL, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
          'Idempotency-Key': input.idempotencyKey,
        },
        body: JSON.stringify({
          from: input.from,
          to: [input.to],
          subject: input.subject,
          html: input.html,
          text: input.text,
          reply_to: input.replyTo,
          headers: input.headers,
        }),
        signal: controller.signal,
      })

      let rawBody: Record<string, unknown> = {}
      try {
        rawBody = (await response.json()) as Record<string, unknown>
      } catch {
        rawBody = {}
      }

      if (response.ok) {
        return {
          outcome: 'accepted',
          providerMessageId: typeof rawBody.id === 'string' ? rawBody.id : undefined,
          httpStatus: response.status,
          rawResponse: rawBody,
        }
      }

      return {
        outcome: classifyHttpEmailError(response.status),
        httpStatus: response.status,
        errorCode: typeof rawBody.name === 'string' ? rawBody.name : `http_${response.status}`,
        errorMessage:
          typeof rawBody.message === 'string'
            ? rawBody.message
            : `Resend HTTP ${response.status}`,
        rawResponse: rawBody,
      }
    } catch (err) {
      const isAbort = err instanceof Error && err.name === 'AbortError'
      return {
        outcome: 'ambiguous_timeout',
        errorCode: isAbort ? 'timeout' : 'network_error',
        errorMessage: err instanceof Error ? err.message : 'Unknown network error',
      }
    } finally {
      clearTimeout(timer)
    }
  }
}
