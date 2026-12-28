import ResultsDashboard from '../components/ResultsDashboard'
import UploadWorkspace from '../components/UploadWorkspace'

export default function HomePage({
  selectedFile,
  previewUrl,
  imageMeta,
  validationError,
  results,
  latencyMs,
  isLoading,
  error,
  onFileSelect,
  onClear,
  onAnalyze,
  onOpenDetailed,
  onNavigate,
}) {
  return (
    <>
      {/* Hero Section */}
      <section id="home" className="hero-banner hero-banner-lg">
        <div className="container">
          <div className="hero-content">
            <div className="hero-eyebrow">
              <span className="material-symbols-outlined" aria-hidden="true">
                school
              </span>
              <span className="text-label-sm">
                Final-Year B.Tech Computer Science Project
              </span>
            </div>

            <h1 className="text-display-lg hero-title">
              Brain Tumor Detection System
            </h1>

            <p className="text-body-lg hero-copy">
              Automated multi-class brain MRI classification powered by a
              PyTorch weighted ensemble of InceptionV3 and Xception
              convolutional neural networks, classifying scans across Glioma,
              Meningioma, No Tumor, and Pituitary categories.
            </p>

            <div className="hero-chip-row">
              <span className="hero-chip">React + Vite</span>
              <span className="hero-chip">Flask API</span>
              <span className="hero-chip">PyTorch</span>
              <span className="hero-chip">InceptionV3 + Xception</span>
            </div>
          </div>
        </div>
      </section>

      {/* Diagnostic Workspace: Upload on Top -> Results Downward */}
      <section aria-label="MRI Analysis Workspace" className="page-section">
        <div className="container-narrow section-stack">
          <UploadWorkspace
            selectedFile={selectedFile}
            previewUrl={previewUrl}
            imageMeta={imageMeta}
            validationError={validationError}
            isLoading={isLoading}
            onFileSelect={onFileSelect}
            onClear={onClear}
            onAnalyze={onAnalyze}
          />

          <ResultsDashboard
            results={results}
            latencyMs={latencyMs}
            isLoading={isLoading}
            error={error}
            onRetry={onAnalyze}
            onOpenDetailed={onOpenDetailed}
            selectedFile={selectedFile}
          />
        </div>
      </section>

      {/* How It Works Section */}
      <section
        id="how-it-works"
        className="page-section section-surface-bright"
      >
        <div className="container section-stack">
          <div className="section-heading-group">
            <h2 className="text-headline-lg section-title">How It Works</h2>
            <p className="text-body-lg section-subtitle">
              An end-to-end deep learning pipeline connecting the React
              interface to a Flask inference server running PyTorch models.
            </p>
          </div>

          <div className="grid-3-lg">
            <article className="card-soft">
              <div className="icon-box" aria-hidden="true">
                <span className="material-symbols-outlined">tune</span>
              </div>
              <h3 className="text-title-lg card-heading">
                1. MRI Preprocessing
              </h3>
              <p className="text-body-md card-muted">
                Uploaded MRI images are converted to RGB, resized to 299 × 299
                pixels, normalized with ImageNet channel statistics, and
                converted into PyTorch tensors by the Flask backend.
              </p>
            </article>

            <article className="card-soft">
              <div className="icon-box" aria-hidden="true">
                <span className="material-symbols-outlined">hub</span>
              </div>
              <h3 className="text-title-lg card-heading">
                2. Dual CNN Inference
              </h3>
              <p className="text-body-md card-muted">
                InceptionV3 captures multi-scale spatial features while Xception
                extracts fine-grained depthwise separable features in PyTorch
                inference mode on the loaded checkpoints.
              </p>
            </article>

            <article className="card-soft">
              <div className="icon-box" aria-hidden="true">
                <span className="material-symbols-outlined">analytics</span>
              </div>
              <h3 className="text-title-lg card-heading">
                3. Weighted Ensemble
              </h3>
              <p className="text-body-md card-muted">
                Softmax probabilities from both architectures are combined using
                fixed weights (0.60 InceptionV3 and 0.40 Xception) to produce
                the four-class prediction.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* About Summary Section */}
      <section id="about" className="page-section section-border-top">
        <div className="container">
          <div className="card card-xl grid-12 grid-12-center">
            <div className="col-span-7 section-stack-lg">
              <div>
                <h2 className="text-headline-lg section-title">
                  About the Project
                </h2>
                <p className="text-body-lg card-muted" style={{ marginTop: 10 }}>
                  Developed as a final-year B.Tech Computer Science capstone
                  project, the Brain Tumor Detection System demonstrates how
                  complementary convolutional neural networks can be combined in
                  a weighted ensemble for automated brain MRI classification.
                </p>
                <p className="text-body-md card-muted" style={{ marginTop: 12 }}>
                  By pairing a responsive React + Vite frontend with a separate
                  Flask API and PyTorch inference engine, the application
                  reports real per-model confidence alongside the weighted
                  ensemble output across Glioma, Meningioma, No Tumor, and
                  Pituitary classes.
                </p>
              </div>
              <div>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => onNavigate('about')}
                >
                  <span>Explore Architecture &amp; Dataset</span>
                  <span
                    className="material-symbols-outlined"
                    aria-hidden="true"
                  >
                    arrow_forward
                  </span>
                </button>
              </div>
            </div>

            <div className="col-span-5 grid-2-compact">
              <div className="info-tile">
                <span className="text-label-sm info-tile-label">Frontend</span>
                <span className="text-title-lg info-tile-value">
                  React + Vite
                </span>
              </div>
              <div className="info-tile">
                <span className="text-label-sm info-tile-label">
                  Backend API
                </span>
                <span className="text-title-lg info-tile-value">
                  Python Flask
                </span>
              </div>
              <div className="info-tile">
                <span className="text-label-sm info-tile-label">
                  Deep Learning
                </span>
                <span className="text-title-lg info-tile-value">
                  PyTorch Models
                </span>
              </div>
              <div className="info-tile">
                <span className="text-label-sm info-tile-label">
                  Target Classes
                </span>
                <span className="text-title-lg info-tile-value">
                  4 MRI Categories
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
