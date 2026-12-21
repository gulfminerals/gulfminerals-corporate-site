import { v4FallbackUuid } from '../utils/format';

export interface ApiSuccessResponse {
  ok: true;
  reference: string;
  ackSent?: boolean;
}

export interface ApiErrorResponse {
  ok: false;
  code: string;
  message: string;
  fieldErrors?: Record<string, string>;
}

export type ApiResponse = ApiSuccessResponse | ApiErrorResponse;

export function createIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return v4FallbackUuid();
}

async function postMultipart(
  endpoint: '/api/quotation' | '/api/contact',
  payload: unknown,
  files: File[],
  idempotencyKey: string,
  timeoutMs = 30000,
): Promise<ApiResponse> {
  const formData = new FormData();
  formData.append('payload', JSON.stringify(payload));
  for (const file of files) {
    formData.append('files', file, file.name);
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Idempotency-Key': idempotencyKey,
      },
      body: formData,
      signal: controller.signal,
    });

    const contentType = response.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      if (response.status === 413) {
        return {
          ok: false,
          code: 'PAYLOAD_TOO_LARGE',
          message:
            'The attached files are too large for this server. Please keep total attachments under 4 MB or email them directly to info@gulfminerals.net.',
        };
      }
      return {
        ok: false,
        code: 'INVALID_RESPONSE',
        message: 'Unexpected response from the server. Please try again.',
      };
    }

    const data = (await response.json()) as Partial<ApiResponse>;

    if (response.ok && data.ok === true && typeof data.reference === 'string' && data.reference.trim()) {
      return {
        ok: true,
        reference: data.reference,
        ackSent: data.ackSent,
      };
    }

    return {
      ok: false,
      code: (data as ApiErrorResponse).code || `HTTP_${response.status}`,
      message:
        (data as ApiErrorResponse).message ||
        'We could not submit your request right now. Please try again.',
      fieldErrors: (data as ApiErrorResponse).fieldErrors,
    };
  } catch (err) {
    const isAbort = err instanceof Error && err.name === 'AbortError';
    return {
      ok: false,
      code: isAbort ? 'TIMEOUT' : 'NETWORK_ERROR',
      message: isAbort
        ? 'The request timed out before confirmation was received. Please retry — your details have been kept.'
        : 'A network error occurred while submitting your request. Please check your connection and retry.',
    };
  } finally {
    window.clearTimeout(timer);
  }
}

export function submitQuotation(payload: unknown, files: File[], idempotencyKey: string): Promise<ApiResponse> {
  return postMultipart('/api/quotation', payload, files, idempotencyKey);
}

export function submitContact(payload: unknown, files: File[], idempotencyKey: string): Promise<ApiResponse> {
  return postMultipart('/api/contact', payload, files, idempotencyKey);
}
