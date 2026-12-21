import { describe, it, expect, vi, beforeEach } from 'vitest'
import {
  mapLeadToCrmPayload,
  parseCrmFieldMap,
  RestCrmAdapter,
} from '../../apps/api/src/adapters/crm/crm.adapter'
import * as crmWorker from '../../apps/api/src/workers/crm.worker'
import * as outboxService from '../../apps/api/src/services/outbox.service'
import { OUTBOX_EVENT_TYPES, OUTBOX_STATUSES } from '@gulf-minerals/shared'
import type { Database, OutboxRow } from '@gulf-minerals/database'
import type { CrmAdapter, LeadInput } from '../../apps/api/src/adapters/crm/crm.interface'

const sampleLeadInput: LeadInput = {
  leadId: '44444444-4444-4444-8444-444444444444',
  correlationId: '55555555-5555-4555-8555-555555555555',
  fullName: 'Nadia Al-Saud',
  businessEmail: 'nadia@example.com',
  phone: '+966501112222',
  company: 'Saudi Minerals',
  country: 'Saudi Arabia',
  message: 'Looking for long-term silica supply.',
  consentVersion: '2026-01-v1',
  consentGivenAt: '2026-12-18T12:00:00.000Z',
  submittedAt: '2026-12-18T12:00:00.000Z',
  idempotencyKey: 'crm.upsert_lead:44444444-4444-4444-8444-444444444444',
}

function makeCrmJob(): OutboxRow {
  return {
    id: 'outbox-crm-1',
    correlationId: sampleLeadInput.correlationId,
    leadId: sampleLeadInput.leadId,
    eventType: OUTBOX_EVENT_TYPES.CRM_UPSERT_LEAD,
    idempotencyKey: sampleLeadInput.idempotencyKey,
    payload: { ...sampleLeadInput },
    status: OUTBOX_STATUSES.PROCESSING,
    attempts: 1,
    maxAttempts: 5,
    nextRunAt: new Date(),
    leaseOwner: 'crm-worker-1',
    leaseExpiresAt: new Date(Date.now() + 60_000),
    lockedAt: new Date(),
    completedAt: null,
    lastError: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  }
}

describe('Phase 7: CRM adapter, configurable mapping, and worker', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('maps canonical lead fields using configurable CRM_FIELD_MAP_JSON', () => {
    const fieldMap = parseCrmFieldMap(
      JSON.stringify({
        businessEmail: 'email',
        fullName: 'contact_name',
        userAgent: null,
        consentGivenAt: null,
      })
    )

    const mapped = mapLeadToCrmPayload(sampleLeadInput, fieldMap)
    expect(mapped.email).toBe('nadia@example.com')
    expect(mapped.contact_name).toBe('Nadia Al-Saud')
    expect(mapped.country).toBe('Saudi Arabia')
    expect(mapped.consentGivenAt).toBeUndefined()
  })

  it('RestCrmAdapter sends Bearer auth, Idempotency-Key, and classifies 200 vs 503 vs 400', async () => {
    const fetchOk = vi.fn(async () =>
      new Response(JSON.stringify({ id: 'crm_lead_99' }), { status: 200 })
    ) as unknown as typeof fetch

    const adapterOk = new RestCrmAdapter({
      apiUrl: 'https://crm.example.com/leads',
      apiKey: 'crm_secret',
      fetchFn: fetchOk,
    })

    const resOk = await adapterOk.upsertLead(sampleLeadInput)
    expect(resOk.outcome).toBe('synced')
    expect(resOk.externalId).toBe('crm_lead_99')
    expect(fetchOk).toHaveBeenCalledWith(
      'https://crm.example.com/leads',
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: 'Bearer crm_secret',
          'Idempotency-Key': sampleLeadInput.idempotencyKey,
        }),
      })
    )

    const adapter503 = new RestCrmAdapter({
      apiUrl: 'https://crm.example.com/leads',
      fetchFn: vi.fn(async () =>
        new Response(JSON.stringify({ message: 'Unavailable' }), { status: 503 })
      ) as unknown as typeof fetch,
    })
    expect((await adapter503.upsertLead(sampleLeadInput)).outcome).toBe('retryable_error')

    const adapter400 = new RestCrmAdapter({
      apiUrl: 'https://crm.example.com/leads',
      fetchFn: vi.fn(async () =>
        new Response(JSON.stringify({ message: 'Bad field' }), { status: 400 })
      ) as unknown as typeof fetch,
    })
    expect((await adapter400.upsertLead(sampleLeadInput)).outcome).toBe('permanent_error')
  })

  it('processes CRM job, records externalId, calls addActivity, and completes outbox job', async () => {
    const updateSetMock = vi.fn(() => ({ where: vi.fn(async () => {}) }))
    const insertValuesMock = vi.fn(() => ({ onConflictDoUpdate: vi.fn(async () => {}) }))
    const selectLimitMock = vi.fn(async () => [])
    const fakeDb = {
      select: vi.fn(() => ({ from: vi.fn(() => ({ where: vi.fn(() => ({ limit: selectLimitMock })) })) })),
      insert: vi.fn(() => ({ values: insertValuesMock })),
      update: vi.fn(() => ({ set: updateSetMock })),
    } as unknown as Database

    vi.spyOn(outboxService, 'markOutboxCompleted').mockResolvedValue(undefined)
    const addActivityMock = vi.fn(async () => {})
    const adapter: CrmAdapter = {
      providerName: 'custom-rest',
      upsertLead: vi.fn(async () => ({
        outcome: 'synced',
        externalId: 'ext_123',
        httpStatus: 201,
      })),
      addActivity: addActivityMock,
    }

    const result = await crmWorker.processCrmJob(fakeDb, makeCrmJob(), 'crm-worker-1', adapter)
    expect(result).toBe('synced')
    expect(addActivityMock).toHaveBeenCalledTimes(1)
    expect(outboxService.markOutboxCompleted).toHaveBeenCalledTimes(1)
  })
})
