// Helpers around fetch for posting FormData.

async function readError(res) {
  let message = `Terjadi kesalahan (${res.status})`
  try {
    const data = await res.json()
    if (data.detail) message = data.detail
  } catch (_) {
    /* ignore non-json error bodies */
  }
  return message
}

// Posts FormData and returns a downloadable Blob + filename.
export async function postForm(endpoint, formData) {
  const res = await fetch(endpoint, { method: 'POST', body: formData })
  if (!res.ok) throw new Error(await readError(res))
  const blob = await res.blob()
  const disposition = res.headers.get('Content-Disposition') || ''
  const match = disposition.match(/filename="?([^"]+)"?/)
  const filename = match ? match[1] : 'download'
  return { blob, filename }
}

// Posts FormData and returns parsed JSON.
export async function postJson(endpoint, formData) {
  const res = await fetch(endpoint, { method: 'POST', body: formData })
  if (!res.ok) throw new Error(await readError(res))
  return res.json()
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}
