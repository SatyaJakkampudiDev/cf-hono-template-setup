import type { IHttpAdapter, RequestOptions } from './IHttpAdapter'
import { FetchAdapter } from './FetchAdapter'

export class HttpClient {
  private readonly adapter: IHttpAdapter

  constructor(baseUrl?: string, adapter?: IHttpAdapter) {
    this.adapter = adapter ?? new FetchAdapter(baseUrl)
  }

  get<T>(url: string, options?: RequestOptions): Promise<T> {
    return this.adapter.get<T>(url, options)
  }

  post<T>(url: string, body: unknown, options?: RequestOptions): Promise<T> {
    return this.adapter.post<T>(url, body, options)
  }

  put<T>(url: string, body: unknown, options?: RequestOptions): Promise<T> {
    return this.adapter.put<T>(url, body, options)
  }

  patch<T>(url: string, body: unknown, options?: RequestOptions): Promise<T> {
    return this.adapter.patch<T>(url, body, options)
  }

  delete<T>(url: string, options?: RequestOptions): Promise<T> {
    return this.adapter.delete<T>(url, options)
  }
}
