export const workerUrl = 'http://127.0.0.1:8796'
export type Lang = 'zh' | 'en'
export type Mode = 'image' | 'video'
export type Aspect = 'square' | 'landscape' | 'portrait'
export type Artifact = {
  id: string
  kind: Mode
  prompt: string
  aspect: Aspect
  model: string
  node: string
  createdAt: string
  completedAt: string
}

export async function studioFetch(path: string, code: string, options: RequestInit = {}) {
  const headers = new Headers(options.headers)
  headers.set('Authorization', 'Bearer ' + code)
  const response = await fetch(workerUrl + path, { ...options, headers, credentials: 'omit', cache: 'no-store' })
  if (!response.ok) {
    const data = await response.json().catch(() => ({}))
    throw new Error(data.error || 'HTTP ' + response.status)
  }
  return response
}

export async function studioJson<T>(path: string, code: string, options?: RequestInit) {
  return (await studioFetch(path, code, options)).json() as Promise<T>
}

export function studioPost(body: unknown, signal?: AbortSignal): RequestInit {
  return { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal }
}

export function imageBase64(file: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result).split(',')[1])
    reader.onerror = () => reject(new Error('Could not read the image.'))
    reader.readAsDataURL(file)
  })
}
