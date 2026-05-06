function resolveApiBaseUrl(): string {
  const configuredApiBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim()

  if (configuredApiBaseUrl) {
    return configuredApiBaseUrl
  }

  if (typeof window === 'undefined') {
    return 'http://127.0.0.1:3000'
  }

  return `${window.location.protocol}//${window.location.hostname}:3000`
}

const API_BASE_URL = resolveApiBaseUrl()

interface RequestOptions extends RequestInit {
  query?: Record<string, string | number | undefined>
}

export class ApiError extends Error {
  code: string
  fieldErrors?: Array<{ field: string; message: string }>
  details?: Record<string, unknown>
  status: number

  constructor(status: number, payload: { code?: string; message?: string; fieldErrors?: Array<{ field: string; message: string }>; details?: Record<string, unknown> }) {
    super(payload.message ?? '请求失败')
    this.name = 'ApiError'
    this.status = status
    this.code = payload.code ?? 'HTTP_ERROR'
    this.fieldErrors = payload.fieldErrors
    this.details = payload.details
  }
}

function toUrl(path: string, query?: Record<string, string | number | undefined>): string {
  const url = new URL(path, API_BASE_URL)

  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== '') {
        url.searchParams.set(key, String(value))
      }
    }
  }

  return url.toString()
}

export async function request<TResponse>(path: string, options: RequestOptions = {}): Promise<TResponse> {
  const response = await fetch(toUrl(path, options.query), {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers ?? {}),
    },
  })

  if (response.status === 204) {
    return undefined as TResponse
  }

  const payload = (await response.json()) as TResponse & {
    code?: string
    message?: string
    fieldErrors?: Array<{ field: string; message: string }>
    details?: Record<string, unknown>
  }

  if (!response.ok) {
    throw new ApiError(response.status, payload)
  }

  return payload
}
