import type {
  ActivityInput,
  CrmAdapter,
  CrmResult,
  LeadInput,
} from './crm.interface'

export type CrmFieldMap = Partial<Record<keyof LeadInput, string | null>>

export function parseCrmFieldMap(json?: string): CrmFieldMap {
  if (!json || json.trim() === '') return {}
  try {
    const parsed = JSON.parse(json) as unknown
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      return {}
    }
    return parsed as CrmFieldMap
  } catch {
    return {}
  }
}

export function mapLeadToCrmPayload(
  input: LeadInput,
  fieldMap: CrmFieldMap
): Record<string, unknown> {
  const canonicalEntries: Array<[keyof LeadInput, unknown]> = [
    ['leadId', input.leadId],
    ['correlationId', input.correlationId],
    ['fullName', input.fullName],
    ['businessEmail', input.businessEmail],
    ['phone', input.phone],
    ['company', input.company],
    ['country', input.country],
    ['message', input.message],
    ['consentVersion', input.consentVersion],
    ['consentGivenAt', input.consentGivenAt],
    ['submittedAt', input.submittedAt],
  ]

  const payload: Record<string, unknown> = {}
  for (const [key, value] of canonicalEntries) {
    const mappedKey = fieldMap[key]
    if (mappedKey === null || mappedKey === '') continue
    payload[mappedKey ?? key] = value
  }
  return payload
}

export interface RestCrmAdapterOptions {
  providerName?: string
  apiUrl: string
  apiKey?: string
  activityUrl?: string
  fieldMap?: CrmFieldMap
  timeoutMs?: number
  fetchFn?: typeof fetch
}

export class RestCrmAdapter implements CrmAdapter {
  readonly providerName: string
  private readonly apiUrl: string
  private readonly apiKey?: string
  private readonly activityUrl?: string
  private readonly fieldMap: CrmFieldMap
  private readonly timeoutMs: number
  private readonly fetchFn: typeof fetch

  constructor(options: RestCrmAdapterOptions) {
    this.providerName = options.providerName ?? 'rest'
    this.apiUrl = options.apiUrl
    this.apiKey = options.apiKey
    this.activityUrl = options.activityUrl
    this.fieldMap = options.fieldMap ?? {}
    this.timeoutMs = options.timeoutMs ?? 10_000
    this.fetchFn = options.fetchFn ?? fetch
  }

  async upsertLead(input: LeadInput): Promise<CrmResult> {
    const requestPayload = mapLeadToCrmPayload(input, this.fieldMap)
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), this.timeoutMs)

    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'Idempotency-Key': input.idempotencyKey,
        'X-Correlation-Id': input.correlationId,
      }
      if (this.apiKey) {
        headers.Authorization = `Bearer ${this.apiKey}`
      }

      const response = await this.fetchFn(this.apiUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify(requestPayload),
        signal: controller.signal,
      })

      let responsePayload: Record<string, unknown> = {}
      try {
        responsePayload = (await response.json()) as Record<string, unknown>
      } catch {
        responsePayload = {}
      }

      if (response.ok) {
        const externalId =
          typeof responsePayload.id === 'string'
            ? responsePayload.id
            : typeof responsePayload.externalId === 'string'
              ? responsePayload.externalId
              : undefined

        return {
          outcome: 'synced',
          externalId,
          httpStatus: response.status,
          requestPayload,
          responsePayload,
        }
      }

      const isRetryable = response.status === 429 || response.status >= 500
      return {
        outcome: isRetryable ? 'retryable_error' : 'permanent_error',
        httpStatus: response.status,
        errorCode: `http_${response.status}`,
        errorMessage:
          typeof responsePayload.message === 'string'
            ? responsePayload.message
            : `CRM HTTP ${response.status}`,
        requestPayload,
        responsePayload,
      }
    } catch (err) {
      return {
        outcome: 'retryable_error',
        errorCode: err instanceof Error && err.name === 'AbortError' ? 'timeout' : 'network_error',
        errorMessage: err instanceof Error ? err.message : 'CRM network error',
        requestPayload,
      }
    } finally {
      clearTimeout(timer)
    }
  }

  async addActivity(input: ActivityInput): Promise<void> {
    if (!this.activityUrl) return
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'X-Correlation-Id': input.correlationId,
    }
    if (this.apiKey) {
      headers.Authorization = `Bearer ${this.apiKey}`
    }

    await this.fetchFn(this.activityUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify(input),
    })
  }
}

export class NoopCrmAdapter implements CrmAdapter {
  readonly providerName = 'none'

  async upsertLead(input: LeadInput): Promise<CrmResult> {
    return {
      outcome: 'synced',
      externalId: undefined,
      httpStatus: 200,
      requestPayload: { leadId: input.leadId, mode: 'noop' },
      responsePayload: { skipped: true, reason: 'CRM_PROVIDER not configured' },
    }
  }
}
