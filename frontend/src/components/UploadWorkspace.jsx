import { useRef, useState } from 'react'
import AlertBanner from './AlertBanner'
import { formatFileSize } from '../utils/validation'

export default function UploadWorkspace({
  selectedFile,
  previewUrl,
  imageMeta,
  validationError,
  isLoading,
  onFileSelect,
  onClear,
  onAnalyze,
}) {
  const inputRef = useRef(null)
  const [isDragging, setIsDragging] = useState(false)

  const openFilePicker = () => {
    if (isLoading) return
    inputRef.current?.click()
  }

  const handleInputChange = (event) => {
    const file = event.target.files?.[0]
    if (file) {
      onFileSelect(file)
    }
    event.target.value = ''
  }

  const handleDrop = (event) => {
    event.preventDefault()
    event.stopPropagation()
    setIsDragging(false)
    if (isLoading) return
    const file = event.dataTransfer?.files?.[0]
    if (file) {
      onFileSelect(file)
    }
  }

  const handleDragOver = (event) => {
    event.preventDefault()
    if (!isLoading) {
      setIsDragging(true)
    }
  }

  const handleDragLeave = (event) => {
    event.preventDefault()
    setIsDragging(false)
  }

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      openFilePicker()
    }
  }

  const hasPreview = Boolean(selectedFile && previewUrl)

  return (
    <article className="card card-xl">
      <header className="card-header-between">
        <div>
          <h2 className="text-headline-md card-heading">MRI Scan Input</h2>
          <p className="text-body-md card-muted" style={{ marginTop: 4 }}>
            Upload or drag and drop a JPG, JPEG, or PNG brain MRI image to run
            real-time classification via the Flask API.
          </p>
        </div>
      </header>

      <div
        role="button"
        tabIndex={isLoading ? -1 : 0}
        aria-label="Upload brain MRI JPG, JPEG, or PNG image by clicking or dragging and dropping"
        aria-disabled={isLoading}
        className={`dropzone${hasPreview ? ' has-preview' : ''}${
          isDragging ? ' is-dragging' : ''
        }${isLoading ? ' is-disabled' : ''}`}
        onClick={openFilePicker}
        onKeyDown={handleKeyDown}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,.jpg,.jpeg,.png"
          className="sr-only"
          disabled={isLoading}
          onChange={handleInputChange}
        />

        {hasPreview ? (
          <>
            <div className="preview-thumb">
              <img src={previewUrl} alt={`Preview of ${selectedFile.name}`} />
            </div>
            <div className="dropzone-copy">
              <div className="dropzone-filename-row">
                <span className="material-symbols-outlined" aria-hidden="true">
                  image
                </span>
                <span className="text-label-lg dropzone-filename">
                  {selectedFile.name}
                </span>
              </div>
              <p className="text-body-md card-muted">
                Ready for ensemble inference. Click here or drop another file to
                replace this scan.
              </p>
              <div className="file-meta-chips">
                <span className="badge badge-navy-soft badge-mono">
                  {formatFileSize(selectedFile.size)}
                </span>
                {imageMeta?.width && imageMeta?.height && (
                  <span className="badge badge-navy-soft badge-mono">
                    {imageMeta.width} × {imageMeta.height} px
                  </span>
                )}
                {imageMeta?.format && (
                  <span className="badge badge-navy-soft badge-mono">
                    {imageMeta.format}
                  </span>
                )}
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="dropzone-icon-wrap" aria-hidden="true">
              <span className="material-symbols-outlined">cloud_upload</span>
            </div>
            <div className="dropzone-copy">
              <p className="text-label-lg card-heading">
                Drop a brain MRI scan here, or{' '}
                <span className="dropzone-browse">browse files</span>
              </p>
              <p className="text-body-md card-muted">
                Supports <span className="text-mono-sm">.jpg</span>,{' '}
                <span className="text-mono-sm">.jpeg</span>, and{' '}
                <span className="text-mono-sm">.png</span> up to 10 MB.
              </p>
              <p className="text-label-sm card-muted">
                Images are preprocessed to 299 × 299 RGB by the Flask backend
                before inference.
              </p>
            </div>
          </>
        )}
      </div>

      {validationError && (
        <AlertBanner variant="error" title="Invalid MRI Image">
          {validationError}
        </AlertBanner>
      )}

      <footer className="upload-footer">
        <span className="text-mono-sm card-muted">
          Accepted: JPG, JPEG, PNG · Max 10 MB · Input: 299 × 299 RGB
        </span>

        <div className="upload-footer-actions">
          {selectedFile && (
            <button
              type="button"
              className="btn btn-secondary"
              disabled={isLoading}
              onClick={onClear}
            >
              <span className="material-symbols-outlined" aria-hidden="true">
                close
              </span>
              <span>Clear</span>
            </button>
          )}

          <button
            type="button"
            className="btn btn-primary"
            disabled={!selectedFile || isLoading}
            onClick={onAnalyze}
          >
            {isLoading ? (
              <>
                <span className="spinner" aria-hidden="true" />
                <span>Analyzing MRI…</span>
              </>
            ) : (
              <>
                <span className="material-symbols-outlined" aria-hidden="true">
                  biotech
                </span>
                <span>Analyze MRI</span>
              </>
            )}
          </button>
        </div>
      </footer>
    </article>
  )
}
