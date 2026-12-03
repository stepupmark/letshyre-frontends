import {
  HttpError,
  NetworkError,
  ResponseShapeError,
  TimeoutError,
} from "./errors.ts"
import type { HttpClient, RequestOptions } from "./http.ts"

export interface UploadOptions extends RequestOptions {
  method?: "POST" | "PUT" | "PATCH"
  onProgress?: (fraction: number) => void
  /** Gives up when the file stops moving for this long. */
  stallMs?: number
  /** Gives up when the server hasn't answered this long after the whole file is sent. */
  responseTimeoutMs?: number
  /** for tests */
  createXhr?: () => XMLHttpRequest
}

/** Multipart upload with progress; fetch can't report upload progress. */
export function xhrUpload(
  client: HttpClient,
  path: string,
  form: FormData,
  {
    method = "POST",
    onProgress,
    stallMs = 30_000,
    // AI parsing answers only after it has read the file
    responseTimeoutMs = 120_000,
    createXhr,
    ...options
  }: UploadOptions = {}
): Promise<unknown> {
  const send = () =>
    new Promise<unknown>((resolve, reject) => {
      const { url, headers, credentials } = client.prepare(
        path,
        options,
        method
      )
      const xhr = createXhr?.() ?? new XMLHttpRequest()
      xhr.open(method, url)
      xhr.withCredentials = credentials === "include"
      for (const [name, value] of Object.entries(headers))
        xhr.setRequestHeader(name, value)

      const abort = () => {
        xhr.abort()
      }
      options.signal?.addEventListener("abort", abort, { once: true })

      let timer: ReturnType<typeof setTimeout> | undefined
      let timedOut = false
      const giveUpAfter = (ms: number) => {
        clearTimeout(timer)
        timer = setTimeout(() => {
          timedOut = true
          xhr.abort()
        }, ms)
      }
      const done = () => {
        clearTimeout(timer)
        options.signal?.removeEventListener("abort", abort)
      }

      xhr.upload.onprogress = (event) => {
        giveUpAfter(stallMs)
        if (event.lengthComputable) onProgress?.(event.loaded / event.total)
      }
      xhr.upload.onload = () => {
        giveUpAfter(responseTimeoutMs)
      }
      xhr.onabort = () => {
        done()
        reject(
          timedOut
            ? new TimeoutError(`${method} ${path} stopped responding`)
            : ((options.signal?.reason as Error | undefined) ??
                new DOMException("Upload aborted", "AbortError"))
        )
      }
      xhr.onerror = () => {
        done()
        reject(new NetworkError(`${method} ${path} failed`))
      }
      xhr.onload = () => {
        done()
        let body: unknown = null
        if (xhr.responseText) {
          try {
            body = JSON.parse(xhr.responseText)
          } catch (error) {
            if (xhr.status < 400) {
              reject(
                new ResponseShapeError(
                  `${method} ${path} returned invalid JSON`,
                  {
                    cause: error,
                  }
                )
              )
              return
            }
          }
        }
        if (xhr.status >= 400) reject(new HttpError(xhr.status, body))
        else {
          onProgress?.(1)
          resolve(body)
        }
      }
      giveUpAfter(stallMs)
      xhr.send(form)
    })

  return client.withAuthRetry(send, options)
}
