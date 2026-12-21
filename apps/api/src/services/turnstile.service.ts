export interface TurnstileVerificationResult {
  success: boolean
  skipped?: boolean
  errorCodes?: string[]
}

const TURNSTILE_VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify'

export async function verifyTurnstileToken(params: {
  token?: string
  secretKey?: string
  remoteIp?: string
  fetchFn?: typeof fetch
}): Promise<TurnstileVerificationResult> {
  const { token, secretKey, remoteIp, fetchFn = fetch } = params

  if (!secretKey) {
    return { success: true, skipped: true }
  }

  if (!token) {
    return { success: false, errorCodes: ['missing-input-response'] }
  }

  const formData = new URLSearchParams()
  formData.set('secret', secretKey)
  formData.set('response', token)
  if (remoteIp && remoteIp !== 'unknown') {
    formData.set('remoteip', remoteIp)
  }

  try {
    const response = await fetchFn(TURNSTILE_VERIFY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: formData.toString(),
    })

    if (!response.ok) {
      return { success: false, errorCodes: [`http-${response.status}`] }
    }

    const data = (await response.json()) as {
      success: boolean
      'error-codes'?: string[]
    }

    return {
      success: Boolean(data.success),
      errorCodes: data['error-codes'],
    }
  } catch {
    return { success: false, errorCodes: ['network-error'] }
  }
}
