import ky from 'ky'
import { createParser } from 'eventsource-parser'

export interface SSEOptions {
  onData: (data: string) => void
  onEvent?: (event: unknown) => void
  onCompleted?: (error?: Error) => void
  onAborted?: () => void
}

export interface StreamRequestOptions {
  functionUrl: string
  requestBody: unknown
  supabaseAnonKey: string
  onData: (data: string) => void
  onComplete: () => void
  onError: (error: Error) => void
  signal?: AbortSignal
}

export async function sendStreamRequest(options: StreamRequestOptions): Promise<void> {
  const { functionUrl, requestBody, supabaseAnonKey, onData, onComplete, onError, signal } = options

  try {
    const response = await ky.post(functionUrl, {
      json: requestBody,
      headers: {
        Authorization: `Bearer ${supabaseAnonKey}`,
        apikey: supabaseAnonKey,
        'Content-Type': 'application/json',
      },
      signal,
      timeout: 90000,
    })

    if (!response.body) {
      onError(new Error('No response body'))
      return
    }

    const reader = response.body.getReader()
    const decoder = new TextDecoder('utf8')
    const parser = createParser({
      onEvent: (event) => {
        if (!event.data) return
        for (const chunk of event.data.split('\n')) onData(chunk)
      },
    })

    const read = (): void => {
      reader
        .read()
        .then(({ done, value }: { done: boolean; value?: Uint8Array }) => {
          if (done) {
            onComplete()
            return
          }
          if (value) parser.feed(decoder.decode(value, { stream: true }))
          read()
        })
        .catch((err: Error) => {
          if (signal?.aborted) return
          onError(err)
        })
    }
    read()
  } catch (err) {
    if (!signal?.aborted) onError(err as Error)
  }
}
