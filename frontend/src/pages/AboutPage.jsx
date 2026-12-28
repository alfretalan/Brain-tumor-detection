import { useState } from 'react'
import AlertBanner from '../components/AlertBanner'
import {
  CLASS_META,
  CLASS_ORDER,
  EVALUATION_RESULTS,
  MODEL_SPECS,
  PREPROCESSING_DETAILS,
  TOTAL_TEST_IMAGES,
} from '../constants/modelInfo'
import { formatPercent } from '../utils/validation'

const EVAL_KEYS = ['ensemble', 'inception', 'xception']

function getCellBackground(value, isDiagonal, rowSum) {
  const ratio = rowSum > 0 ? Math.min(1, value / rowSum) : 0
  if (isDiagonal) {
    const alpha = (0.28 + ratio * 0.62).toFixed(2)
    return {
      backgroundColor: `rgba(11, 37, 89, ${alpha})`,
      color: ratio > 0.45 ? 'var(--on-primary)' : 'var(--primary-container)',
    }
  }
  if (value === 0) {
    return {
      backgroundColor: 'var(--surface-low)',
      color: 'var(--on-surface-variant)',
    }
  }
  const alpha = (0.08 + ratio * 0.34).toFixed(2)
  return {
    backgroundColor: `rgba(0, 92, 143, ${alpha})`,
    color: 'var(--primary-container)',
  }
}

export default function AboutPage({ onNavigate }) {
  const [selectedEval, setSelectedEval] = useState('ensemble')
  const activeEval = EVALUATION_RESULTS[selectedEval]

  return (
    <>
      {/* Page Hero Banner */}
      <section className="hero-banner hero-banner-lg">
        <div className="container">
          <div className="hero-content">
            <div className="hero-eyebrow">
              <span className="material-symbols-outlined" aria-hidden="true">
                menu_book
              </span>
              <span className="text-label-sm">Technical Documentation</span>
            </div>
            <h1 className="text-display-lg hero-title">
              Deep Learning Architecture &amp; Dataset
            </h1>
            <p className="text-body-lg hero-copy">
              An overview of the PyTorch inference pipeline, weighted ensemble
              fusion between InceptionV3 and Xception, and the recorded test-set
              evaluation metrics across all four brain MRI classes.
            </p>
          </div>
        </div>
      </section>

      {/* Deep Learning Architecture Section */}
      <section id="architecture" className="page-section">
        <div className="container section-stack">
          <div className="section-heading-group">
            <h2 className="text-headline-lg section-title">
              Weighted Ensemble Architecture
            </h2>
            <p className="text-body-lg section-subtitle">
              Two complementary convolutional backbones are evaluated in
              PyTorch inference mode and combined via weighted softmax
              averaging.
            </p>
          </div>

          {/* Ensemble Formula & Summary Card */}
          <article className="card card-xl grid-12 grid-12-center">
            <div className="col-span-7 section-stack-lg" style={{ gap: 'var(--gutter-sm)' }}>
              <h3 className="text-headline-md card-heading">
                Late-Fusion Softmax Averaging
              </h3>
              <p className="text-body-md card-muted">
                Each uploaded MRI image is converted to RGB, resized to 299 ×
                299 × 3, and normalized with ImageNet mean and standard
                deviation before passing through both cached PyTorch models in{' '}
                <span className="text-mono-sm">torch.inference_mode()</span>.
              </p>
            </div>
            <div className="col-span-5 formula-box">
              <span className="text-label-sm card-muted">
                Ensemble Decision Rule (from model_loader.py)
              </span>
              <span className="formula-expr">
                P_ens = 0.60 · P(InceptionV3) + 0.40 · P(Xception)
              </span>
              <span className="text-body-md card-muted">
                Argmax over the 4-class probability vector selects the final
                predicted class.
              </span>
            </div>
          </article>

          {/* Model Comparison Cards */}
          <div className="grid-2">
            {['inception', 'xception'].map((key) => {
              const spec = MODEL_SPECS[key]
              const icon = key === 'inception' ? 'layers' : 'grid_view'
              return (
                <article key={key} className="card card-full-height">
                  <div className="section-stack-lg" style={{ gap: 'var(--gutter-md)' }}>
                    <header className="card-header-between">
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div className="icon-box" aria-hidden="true">
                          <span className="material-symbols-outlined">
                            {icon}
                          </span>
                        </div>
                        <div>
                          <h3 className="text-title-lg card-heading">
                            {spec.name}
                          </h3>
                          <p className="text-body-md card-muted">
                            {spec.subtitle}
                          </p>
                        </div>
                      </div>
                      <span className="badge badge-tertiary badge-mono">
                        Weight: {spec.weight.toFixed(2)}
                      </span>
                    </header>

                    <p className="text-body-md card-muted">
                      {spec.description}
                    </p>
                  </div>

                  <div className="grid-2-compact card-divider-top">
                    <div className="info-tile">
                      <span className="text-label-sm info-tile-label">
                        Input Resolution
                      </span>
                      <span className="text-mono-sm info-tile-value">
                        {spec.inputSpec}
                      </span>
                    </div>
                    <div className="info-tile">
                      <span className="text-label-sm info-tile-label">
                        Test Accuracy
                      </span>
                      <span className="text-mono-sm info-tile-value">
                        {formatPercent(spec.testAccuracy)}
                      </span>
                    </div>
                    <div className="info-tile">
                      <span className="text-label-sm info-tile-label">
                        Implementation
                      </span>
                      <span className="text-mono-sm info-tile-value">
                        {spec.implementation}
                      </span>
                    </div>
                    <div className="info-tile">
                      <span className="text-label-sm info-tile-label">
                        Output Head
                      </span>
                      <span className="text-mono-sm info-tile-value">
                        {spec.classifierHead}
                      </span>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      {/* Recorded Evaluation Metrics Section */}
      <section className="page-section section-surface-bright">
        <div className="container section-stack">
          <div className="section-header-row">
            <div className="section-heading-group">
              <h2 className="text-headline-lg section-title">
                Recorded Evaluation Metrics
              </h2>
              <p className="text-body-lg section-subtitle">
                Metrics loaded directly from the project&apos;s saved evaluation
                reports ({TOTAL_TEST_IMAGES.toLocaleString()} test images).
              </p>
            </div>

            <div
              className="tab-group"
              role="tablist"
              aria-label="Select model evaluation report"
            >
              {EVAL_KEYS.map((key) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={selectedEval === key}
                  className={`tab-btn${selectedEval === key ? ' is-active' : ''}`}
                  onClick={() => setSelectedEval(key)}
                >
                  {EVALUATION_RESULTS[key].label}
                </button>
              ))}
            </div>
          </div>

          {/* Model Accuracy Comparison Bars */}
          <article className="card">
            <h3 className="text-title-lg card-heading">
              Test Accuracy Comparison
            </h3>
            <div className="section-stack-lg" style={{ gap: 'var(--gutter-md)' }}>
              {EVAL_KEYS.map((key) => {
                const entry = EVALUATION_RESULTS[key]
                const isSelected = key === selectedEval
                return (
                  <div className="accuracy-bar-row" key={key}>
                    <div className="prob-row-meta">
                      <span
                        className={`text-label-lg${
                          isSelected ? ' card-heading' : ' card-muted'
                        }`}
                      >
                        {entry.label}
                      </span>
                      <span
                        className={`text-mono-sm${
                          isSelected ? ' card-heading' : ' card-muted'
                        }`}
                      >
                        {formatPercent(entry.testAccuracy)}
                      </span>
                    </div>
                    <div className="prob-track">
                      <div
                        className="prob-fill"
                        style={{
                          width: `${entry.testAccuracy}%`,
                          backgroundColor:
                            key === 'ensemble'
                              ? 'var(--primary)'
                              : key === 'xception'
                                ? 'var(--secondary)'
                                : 'var(--accent-cerulean)',
                        }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </article>

          {/* Selected Model Summary KPIs */}
          <div className="eval-summary-row">
            <div className="info-tile">
              <span className="text-label-sm info-tile-label">
                Test Accuracy
              </span>
              <span className="text-mono-metric info-tile-value">
                {formatPercent(activeEval.testAccuracy)}
              </span>
            </div>
            <div className="info-tile">
              <span className="text-label-sm info-tile-label">
                Macro Avg F1
              </span>
              <span className="text-mono-metric info-tile-value">
                {formatPercent(activeEval.macroAvg.f1)}
              </span>
            </div>
            <div className="info-tile">
              <span className="text-label-sm info-tile-label">
                Macro Avg Precision
              </span>
              <span className="text-mono-metric info-tile-value">
                {formatPercent(activeEval.macroAvg.precision)}
              </span>
            </div>
            <div className="info-tile info-tile-accent">
              <span className="text-label-sm info-tile-label">
                {activeEval.validationAccuracy != null
                  ? 'Validation Accuracy'
                  : 'Test Support'}
              </span>
              <span className="text-mono-metric info-tile-value">
                {activeEval.validationAccuracy != null
                  ? formatPercent(activeEval.validationAccuracy)
                  : TOTAL_TEST_IMAGES.toLocaleString()}
              </span>
            </div>
          </div>

          <div className="grid-12">
            {/* Classification Report Table */}
            <article className="card col-span-6">
              <header>
                <h3 className="text-headline-md card-heading">
                  {activeEval.label} — Classification Report
                </h3>
                <p className="text-body-md card-muted" style={{ marginTop: 4 }}>
                  Per-class precision, recall, F1-score, and test-set support.
                </p>
              </header>

              <div className="table-scroll">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th scope="col">Class</th>
                      <th scope="col" className="text-right">
                        Precision
                      </th>
                      <th scope="col" className="text-right">
                        Recall
                      </th>
                      <th scope="col" className="text-right">
                        F1-Score
                      </th>
                      <th scope="col" className="text-right">
                        Support
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {activeEval.perClass.map((row) => (
                      <tr key={row.key}>
                        <td className="text-label-lg cell-primary">
                          {CLASS_META[row.key].label}
                        </td>
                        <td className="text-mono-sm text-right">
                          {formatPercent(row.precision)}
                        </td>
                        <td className="text-mono-sm text-right">
                          {formatPercent(row.recall)}
                        </td>
                        <td className="text-mono-sm text-right cell-accent">
                          {formatPercent(row.f1)}
                        </td>
                        <td className="text-mono-sm text-right card-muted">
                          {row.support}
                        </td>
                      </tr>
                    ))}
                    <tr>
                      <td className="text-label-sm card-muted">Macro Avg</td>
                      <td className="text-mono-sm text-right card-muted">
                        {formatPercent(activeEval.macroAvg.precision)}
                      </td>
                      <td className="text-mono-sm text-right card-muted">
                        {formatPercent(activeEval.macroAvg.recall)}
                      </td>
                      <td className="text-mono-sm text-right card-muted">
                        {formatPercent(activeEval.macroAvg.f1)}
                      </td>
                      <td className="text-mono-sm text-right card-muted">
                        {activeEval.macroAvg.support}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </article>

            {/* Confusion Matrix */}
            <article className="card col-span-6">
              <header>
                <h3 className="text-headline-md card-heading">
                  {activeEval.label} — Confusion Matrix
                </h3>
                <p className="text-body-md card-muted" style={{ marginTop: 4 }}>
                  Rows show true labels; columns show predicted labels.
                </p>
              </header>

              <div className="table-scroll">
                <table className="cm-table">
                  <thead>
                    <tr>
                      <th scope="col" className="cm-row-header">
                        True \ Pred
                      </th>
                      {CLASS_ORDER.map((classKey) => (
                        <th scope="col" key={classKey}>
                          {CLASS_META[classKey].label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {activeEval.confusionMatrix.map((row, rowIdx) => {
                      const rowSum = row.reduce((acc, n) => acc + n, 0)
                      const rowClassKey = CLASS_ORDER[rowIdx]
                      return (
                        <tr key={rowClassKey}>
                          <th scope="row" className="cm-row-header">
                            {CLASS_META[rowClassKey].label}
                          </th>
                          {row.map((value, colIdx) => {
                            const isDiagonal = rowIdx === colIdx
                            return (
                              <td
                                key={`${rowIdx}-${colIdx}`}
                                className="cm-cell"
                                style={getCellBackground(
                                  value,
                                  isDiagonal,
                                  rowSum
                                )}
                                title={`True: ${CLASS_META[rowClassKey].label}, Predicted: ${CLASS_META[CLASS_ORDER[colIdx]].label} (${value})`}
                              >
                                {value}
                              </td>
                            )
                          })}
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* Dataset & Preprocessing Section */}
      <section id="dataset" className="page-section section-border-top">
        <div className="container section-stack">
          <div className="section-header-row">
            <div className="section-heading-group">
              <h2 className="text-headline-lg section-title">
                Evaluation Dataset &amp; Class Distribution
              </h2>
              <p className="text-body-lg section-subtitle">
                Distribution of the four balanced MRI categories in the recorded
                test evaluation set.
              </p>
            </div>
            <div className="badge-group">
              <span className="badge badge-navy-soft badge-mono">
                Test Set: {TOTAL_TEST_IMAGES.toLocaleString()} Scans
              </span>
              <span className="badge badge-neutral badge-mono">4 Classes</span>
            </div>
          </div>

          <div className="grid-4">
            {CLASS_ORDER.map((classKey) => {
              const meta = CLASS_META[classKey]
              const pct = ((meta.testSupport / TOTAL_TEST_IMAGES) * 100).toFixed(1)
              return (
                <article key={classKey} className="card card-full-height">
                  <div className="section-stack-lg" style={{ gap: 'var(--gutter-xs)' }}>
                    <div className="model-card-top">
                      <h3 className="text-title-lg card-heading">
                        {meta.label}
                      </h3>
                      <span className="text-mono-sm" style={{ color: 'var(--secondary)' }}>
                        {meta.testSupport}
                      </span>
                    </div>
                    <p className="text-body-md card-muted">
                      {meta.description}
                    </p>
                  </div>

                  <div>
                    <div className="prob-row-meta" style={{ marginBottom: 6 }}>
                      <span className="text-label-sm card-muted">
                        Share of test set
                      </span>
                      <span className="text-mono-sm card-heading">{pct}%</span>
                    </div>
                    <div className="prob-track prob-track-dataset">
                      <div
                        className="prob-fill"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: meta.color,
                        }}
                      />
                    </div>
                  </div>
                </article>
              )
            })}
          </div>

          {/* Preprocessing & Serving Strip */}
          <div className="grid-3">
            <div className="card card-compact">
              <span className="text-label-sm card-muted">
                Input Preprocessing
              </span>
              <span className="text-body-md card-heading">
                {PREPROCESSING_DETAILS.colorSpace}; {PREPROCESSING_DETAILS.resize}
              </span>
            </div>
            <div className="card card-compact">
              <span className="text-label-sm card-muted">Normalization</span>
              <span className="text-mono-sm card-heading">
                mean {PREPROCESSING_DETAILS.normalizationMean} · std{' '}
                {PREPROCESSING_DETAILS.normalizationStd}
              </span>
            </div>
            <div className="card card-compact">
              <span className="text-label-sm card-muted">API &amp; Serving</span>
              <span className="text-body-md card-heading">
                {PREPROCESSING_DETAILS.apiEndpoint}
              </span>
            </div>
          </div>

          <AlertBanner variant="warning" title="Experimental Medical Disclaimer">
            This system and its evaluation metrics are intended strictly for
            academic research and final-year B.Tech demonstration. Predictions
            are experimental and must not be used for clinical diagnosis.
          </AlertBanner>

          <div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onNavigate('home')}
            >
              <span className="material-symbols-outlined" aria-hidden="true">
                biotech
              </span>
              <span>Try MRI Classifier</span>
            </button>
          </div>
        </div>
      </section>
    </>
  )
}
