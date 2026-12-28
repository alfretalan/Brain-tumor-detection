import AlertBanner from '../components/AlertBanner'
import ModelPredictionCard from '../components/ModelPredictionCard'
import ProbabilityBreakdown from '../components/ProbabilityBreakdown'
import { MODEL_SPECS } from '../constants/modelInfo'
import {
  formatFileSize,
  formatPercent,
  formatTimestamp,
  getClassMeta,
  getConsensusInfo,
} from '../utils/validation'

export default function AnalysisResultsPage({
  selectedFile,
  previewUrl,
  imageMeta,
  results,
  latencyMs,
  analyzedAt,
  onNavigate,
}) {
  if (!results) {
    return (
      <section className="page-section">
        <div className="container-narrow">
          <article className="card card-xl state-panel">
            <div className="dropzone-icon-wrap" aria-hidden="true">
              <span className="material-symbols-outlined">analytics</span>
            </div>
            <div>
              <h1 className="text-headline-md card-heading">
                No Analysis Results Yet
              </h1>
              <p
                className="text-body-md card-muted"
                style={{ marginTop: 8, maxWidth: '50ch' }}
              >
                Upload a JPG, JPEG, or PNG brain MRI image on the Home page and
                run the ensemble classifier to view the detailed class
                confidence breakdown here.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onNavigate('home')}
            >
              <span className="material-symbols-outlined" aria-hidden="true">
                arrow_back
              </span>
              <span>Go to MRI Upload</span>
            </button>
          </article>
        </div>
      </section>
    )
  }

  const ensembleMeta = getClassMeta(results.ensemble.predicted_class)
  const consensus = getConsensusInfo(results)
  const headingText =
    results.ensemble.predicted_class === 'notumor'
      ? 'Analysis Results: No Tumor Detected'
      : `Analysis Results: ${ensembleMeta.label} Detected`

  return (
    <>
      {/* Results Summary Hero Banner */}
      <section className="hero-banner">
        <div className="container">
          <div className="results-hero-top">
            <a
              href="#/"
              className="hero-back-link text-label-lg"
              onClick={(e) => {
                e.preventDefault()
                onNavigate('home')
              }}
            >
              <span className="material-symbols-outlined" aria-hidden="true">
                arrow_back
              </span>
              <span>Back to MRI Upload</span>
            </a>

            <div className="badge-group">
              {typeof latencyMs === 'number' && (
                <span className="hero-eyebrow text-mono-sm">
                  Inference: {latencyMs} ms
                </span>
              )}
              {analyzedAt && (
                <span className="hero-chip">{formatTimestamp(analyzedAt)}</span>
              )}
            </div>
          </div>

          <div className="results-hero-main">
            <div style={{ maxWidth: 680 }}>
              <h1 className="text-display-lg hero-title">{headingText}</h1>
              <p className="text-body-lg hero-copy" style={{ marginTop: 8 }}>
                Weighted ensemble prediction and four-class probability
                breakdown for{' '}
                <span className="text-mono-sm" style={{ color: 'var(--on-primary)' }}>
                  {selectedFile?.name || 'uploaded MRI scan'}
                </span>
                .
              </p>
            </div>

            <div className="hero-metric-box">
              <span className="text-label-sm hero-metric-label">
                Weighted Ensemble Confidence
              </span>
              <span className="text-mono-metric hero-metric-value">
                {formatPercent(results.ensemble.confidence)}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Results Grid: Uploaded Scan & Metadata + Confidence Scores */}
      <section
        aria-label="Uploaded Scan and Confidence Breakdown"
        className="page-section"
      >
        <div className="container section-stack">
          <div className="grid-12">
            {/* Left: Uploaded MRI Scan & Inspection Summary */}
            <article className="card card-xl col-span-5">
              <header className="card-header-between">
                <div>
                  <h2 className="text-headline-md card-heading">
                    Uploaded MRI Scan
                  </h2>
                  <p className="text-body-md card-muted" style={{ marginTop: 4 }}>
                    Original image submitted to the Flask /predict endpoint
                  </p>
                </div>
                <span
                  className={`badge ${
                    consensus.unanimous ? 'badge-success' : 'badge-warning'
                  }`}
                  role="status"
                >
                  {consensus.label}
                </span>
              </header>

              <div>
                <div className="scan-frame">
                  {previewUrl ? (
                    <img
                      src={previewUrl}
                      alt={`Uploaded brain MRI scan: ${selectedFile?.name || 'MRI image'}`}
                    />
                  ) : (
                    <span className="text-body-md card-muted">
                      Preview unavailable
                    </span>
                  )}
                </div>
                <div className="scan-caption text-label-sm">
                  <span>{selectedFile?.name || 'MRI Scan'}</span>
                  <span className="text-mono-sm">Preprocessed: 299 × 299</span>
                </div>
              </div>

              <div className="grid-2-compact card-divider-top">
                <div className="info-tile">
                  <span className="text-label-sm info-tile-label">
                    Original Size
                  </span>
                  <span className="text-mono-sm info-tile-value">
                    {imageMeta?.width && imageMeta?.height
                      ? `${imageMeta.width} × ${imageMeta.height} px`
                      : 'N/A'}
                  </span>
                </div>
                <div className="info-tile">
                  <span className="text-label-sm info-tile-label">
                    File Size
                  </span>
                  <span className="text-mono-sm info-tile-value">
                    {selectedFile ? formatFileSize(selectedFile.size) : 'N/A'}
                  </span>
                </div>
                <div className="info-tile">
                  <span className="text-label-sm info-tile-label">
                    Format
                  </span>
                  <span className="text-mono-sm info-tile-value">
                    {imageMeta?.format || 'Image'}
                  </span>
                </div>
                <div className="info-tile info-tile-accent">
                  <span className="text-label-sm info-tile-label">
                    Ensemble Weights
                  </span>
                  <span className="text-mono-sm info-tile-value">
                    0.60 / 0.40
                  </span>
                </div>
              </div>

              <div className="info-tile">
                <span className="text-label-sm info-tile-label">
                  Model Consensus Note
                </span>
                <span className="text-body-md card-heading">
                  {consensus.detail}
                </span>
              </div>
            </article>

            {/* Right: Confidence Cards & Detailed Breakdown Matrix */}
            <div className="col-span-7 section-stack-lg">
              <div className="grid-3">
                <ModelPredictionCard
                  title={MODEL_SPECS.inception.name}
                  badgeText={MODEL_SPECS.inception.weightLabel}
                  result={results.inception}
                  compact
                />
                <ModelPredictionCard
                  title={MODEL_SPECS.xception.name}
                  badgeText={MODEL_SPECS.xception.weightLabel}
                  result={results.xception}
                  compact
                />
                <ModelPredictionCard
                  title="Ensemble"
                  subtitle="Final Output"
                  result={results.ensemble}
                  featured
                  compact
                  showBreakdown={false}
                />
              </div>

              <ProbabilityBreakdown
                results={results}
                title="Class Confidence Breakdown"
                subtitle="Weighted ensemble probabilities and per-model softmax comparison across all four classes"
                showConsensusStrip={false}
                showMatrixTable
              />
            </div>
          </div>

          <AlertBanner variant="warning" title="Experimental Medical Disclaimer">
            Results generated by this system are experimental and intended
            solely for academic demonstration. They are not a substitute for
            professional medical diagnosis or clinical radiological review.
          </AlertBanner>
        </div>
      </section>
    </>
  )
}
