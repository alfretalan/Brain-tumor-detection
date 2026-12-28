const DEFAULT_API_URL = 'http://127.0.0.1:5000'

export const API_BASE_URL = (import.meta.env.VITE_API_URL || DEFAULT_API_URL).replace(/\/$/, '')

function isValidModelResult(entry) {
  return (
    entry &&
    typeof entry.predicted_class === 'string' &&
    typeof entry.confidence === 'number' &&
    entry.probabilities &&
    typeof entry.probabilities === 'object'
  )
}

export async function checkApiHealth({ signal } = {}) {
  try {
    const response = await fetch(`${API_BASE_URL}/`, {
      method: 'GET',
      signal,
    })

    if (!response.ok) {
      return { online: false, message: `Server returned HTTP ${response.status}` }
    }

    const data = await response.json()
    return {
      online: data?.status === 'success',
      message: data?.message || 'API is running',
    }
  } catch (err) {
    if (err?.name === 'AbortError') {
      throw err
    }
    return {
      online: false,
      message: `Cannot reach Flask backend at ${API_BASE_URL}`,
    }
  }
}

export async function predictMriImage(file, { signal } = {}) {
  const formData = new FormData()
  formData.append('image', file)

  const startedAt = performance.now()
  let response

  try {
    response = await fetch(`${API_BASE_URL}/predict`, {
      method: 'POST',
      body: formData,
      signal,
    })
  } catch (err) {
    if (err?.name === 'AbortError') {
      throw err
    }
    throw new Error(
      `Unable to connect to the Flask API at ${API_BASE_URL}. Make sure the backend server is running and CORS is enabled.`,
      { cause: err }
    )
  }

  const latencyMs = Math.round(performance.now() - startedAt)

  let payload
  try {
    payload = await response.json()
  } catch (err) {
    throw new Error(
      `The backend returned an unreadable response (HTTP ${response.status}).`,
      { cause: err }
    )
  }

  if (!response.ok) {
    throw new Error(
      payload?.error || `Prediction request failed with HTTP ${response.status}.`
    )
  }

  const results = payload?.results
  if (
    payload?.status !== 'success' ||
    !isValidModelResult(results?.inception) ||
    !isValidModelResult(results?.xception) ||
    !isValidModelResult(results?.ensemble)
  ) {
    throw new Error(
      'The backend returned an unexpected prediction payload format.'
    )
  }

  return {
    results,
    latencyMs,
    analyzedAt: new Date(),
  }
}
