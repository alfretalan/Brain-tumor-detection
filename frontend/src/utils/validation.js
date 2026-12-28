import {
  ALLOWED_EXTENSIONS,
  ALLOWED_MIME_TYPES,
  CLASS_META,
  MAX_FILE_SIZE_BYTES,
} from '../constants/modelInfo'

export function validateImageFile(file) {
  if (!file) {
    return { valid: false, error: 'Please select an MRI image file to analyze.' }
  }

  const nameParts = file.name.split('.')
  const extension = nameParts.length > 1 ? nameParts.pop().toLowerCase() : ''

  if (!ALLOWED_EXTENSIONS.includes(extension)) {
    return {
      valid: false,
      error: 'Only JPG, JPEG, and PNG MRI image files are supported.',
    }
  }

  if (file.type && !ALLOWED_MIME_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: 'Selected file does not have a valid JPEG or PNG image MIME type.',
    }
  }

  if (file.size === 0) {
    return {
      valid: false,
      error: 'The selected file is empty. Please choose a valid MRI image.',
    }
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: `Image size (${formatFileSize(file.size)}) exceeds the 10 MB upload limit.`,
    }
  }

  return { valid: true, error: null }
}

export function formatPercent(value) {
  const num = Number(value)
  if (!Number.isFinite(num)) return '0.00%'
  return `${num.toFixed(2)}%`
}

export function formatFileSize(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export function getClassMeta(classKey) {
  return (
    CLASS_META[classKey] ?? {
      key: classKey,
      label: classKey || 'Unknown',
      color: 'var(--secondary)',
      badgeVariant: 'neutral',
      description: '',
    }
  )
}

export function getConsensusInfo(results) {
  if (!results?.inception || !results?.xception || !results?.ensemble) {
    return { unanimous: false, label: 'Unavailable', detail: '' }
  }

  const incClass = results.inception.predicted_class
  const xceClass = results.xception.predicted_class

  if (incClass === xceClass) {
    return {
      unanimous: true,
      label: 'Unanimous (2/2)',
      detail: `Both InceptionV3 and Xception predict ${getClassMeta(incClass).label}.`,
    }
  }

  return {
    unanimous: false,
    label: 'Models Differ',
    detail: `InceptionV3 predicts ${getClassMeta(incClass).label}, while Xception predicts ${getClassMeta(xceClass).label}. The weighted ensemble selects ${getClassMeta(results.ensemble.predicted_class).label}.`,
  }
}

export function clampProbability(value) {
  const num = Number(value)
  if (!Number.isFinite(num)) return 0
  return Math.max(0, Math.min(100, num))
}

export function formatTimestamp(date) {
  if (!(date instanceof Date)) return ''
  return date.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}
