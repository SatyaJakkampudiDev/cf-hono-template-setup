import type { IHttpAdapter, RequestOptions } from './IHttpAdapter'

export class FetchAdapter implements IHttpAdapter {
  constructor(private readonly baseUrl: string = '') {}

  private buildUrl(path: string, params?: Record<string, string | number | boolean>): string {
    const url = new URL(`${this.baseUrl}${path}`)
    if (params) {
      for (const [k, v] of Object.entries(params)) {
        url.searchParams.set(k, String(v))
      }
    }
    return url.toString()
  }

  private async request<T>(url: string, init: RequestInit): Promise<T> {
    const res = await fetch(url, { ...init, headers: { 'Content-Type': 'application/json', ...init.headers } })
    if (!res.ok) {
      const text = await res.text().catch(() => res.statusText)
      throw new Error(`HTTP ${res.status}: ${text}`)
    }
    return res.json() as Promise<T>
  }

  get<T>(path: string, options?: RequestOptions): Promise<T> {
    const { params, ...init } = options ?? {}
    return this.request<T>(this.buildUrl(path, params), { ...init, method: 'GET' })
  }

  post<T>(path: string, body: unknown, options?: RequestOptions): Promise<T> {
    const { params, ...init } = options ?? {}
    return this.request<T>(this.buildUrl(path, params), { ...init, method: 'POST', body: JSON.stringify(body) })
  }

  put<T>(path: string, body: unknown, options?: RequestOptions): Promise<T> {
    const { params, ...init } = options ?? {}
    return this.request<T>(this.buildUrl(path, params), { ...init, method: 'PUT', body: JSON.stringify(body) })
  }

  patch<T>(path: string, body: unknown, options?: RequestOptions): Promise<T> {
    const { params, ...init } = options ?? {}
    return this.request<T>(this.buildUrl(path, params), { ...init, method: 'PATCH', body: JSON.stringify(body) })
  }

  delete<T>(path: string, options?: RequestOptions): Promise<T> {
    const { params, ...init } = options ?? {}
    return this.request<T>(this.buildUrl(path, params), { ...init, method: 'DELETE' })
  }
}
