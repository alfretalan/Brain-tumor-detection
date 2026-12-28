import { CLASS_ORDER } from '../constants/modelInfo'
import {
  clampProbability,
  formatPercent,
  getClassMeta,
  getConsensusInfo,
} from '../utils/validation'

export default function ProbabilityBreakdown({
  results,
  title = 'Class Probability Breakdown',
  subtitle = 'Weighted ensemble softmax confidence across all four MRI classes',
  showConsensusStrip = true,
  showMatrixTable = false,
}) {
  const ensemble = results?.ensemble
  const inception = results?.inception
  const xception = results?.xception

  const predictedMeta = getClassMeta(ensemble?.predicted_class)
  const consensus = getConsensusInfo(results)

  const badgeClass =
    predictedMeta.badgeVariant === 'success'
      ? 'badge-success'
      : predictedMeta.badgeVariant === 'warning'
        ? 'badge-warning'
        : predictedMeta.badgeVariant === 'error'
          ? 'badge-error'
          : 'badge-tertiary'

  return (
    <article className="card card-xl">
      <header className="card-header-between">
        <div>
          <h3 className="text-headline-md card-heading">{title}</h3>
          <p className="text-body-md card-muted" style={{ marginTop: 4 }}>
            {subtitle}
          </p>
        </div>
        <span className={`badge ${badgeClass}`} role="status">
          Primary: {predictedMeta.label}
        </span>
      </header>

      <div className="section-stack-lg" style={{ gap: 'var(--gutter-md)' }}>
        {CLASS_ORDER.map((classKey) => {
          const meta = getClassMeta(classKey)
          const rawValue = ensemble?.probabilities?.[classKey]
          const width = clampProbability(rawValue)
          const isTop = classKey === ensemble?.predicted_class

          return (
            <div className="prob-row" key={classKey}>
              <div className="prob-row-meta">
                <span className="prob-class-label text-label-lg card-heading">
                  <span
                    className="prob-dot"
                    style={{ backgroundColor: meta.color }}
                    aria-hidden="true"
                  />
                  {meta.label}
                </span>
                <span
                  className={`text-mono-sm${
                    isTop ? ' card-heading' : ' card-muted'
                  }`}
                >
                  {formatPercent(rawValue)}
                </span>
              </div>
              <div className="prob-track">
                <div
                  className="prob-fill"
                  style={{ width: `${width}%`, backgroundColor: meta.color }}
                />
              </div>
            </div>
          )
        })}
      </div>

      {showConsensusStrip && (
        <div className="grid-3 card-divider-top">
          <div className="info-tile">
            <span className="text-label-sm info-tile-label">
              InceptionV3 Top Score
            </span>
            <span className="text-mono-sm info-tile-value">
              {getClassMeta(inception?.predicted_class).label} ·{' '}
              {formatPercent(inception?.confidence)}
            </span>
          </div>
          <div className="info-tile">
            <span className="text-label-sm info-tile-label">
              Xception Top Score
            </span>
            <span className="text-mono-sm info-tile-value">
              {getClassMeta(xception?.predicted_class).label} ·{' '}
              {formatPercent(xception?.confidence)}
            </span>
          </div>
          <div className="info-tile info-tile-accent">
            <span className="text-label-sm info-tile-label">
              Model Consensus
            </span>
            <span className="text-mono-sm info-tile-value">
              {consensus.label}
            </span>
          </div>
        </div>
      )}

      {showMatrixTable && (
        <div className="table-scroll card-divider-top">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Class</th>
                <th scope="col" className="text-right">
                  InceptionV3 (0.60)
                </th>
                <th scope="col" className="text-right">
                  Xception (0.40)
                </th>
                <th scope="col" className="text-right is-highlight">
                  Weighted Ensemble
                </th>
              </tr>
            </thead>
            <tbody>
              {CLASS_ORDER.map((classKey) => {
                const meta = getClassMeta(classKey)
                const isTop = classKey === ensemble?.predicted_class
                return (
                  <tr key={classKey}>
                    <td className={isTop ? 'text-label-lg cell-primary' : 'text-body-md'}>
                      {meta.label}
                    </td>
                    <td className="text-mono-sm text-right card-muted">
                      {formatPercent(inception?.probabilities?.[classKey])}
                    </td>
                    <td className="text-mono-sm text-right card-muted">
                      {formatPercent(xception?.probabilities?.[classKey])}
                    </td>
                    <td
                      className={`text-mono-sm text-right${
                        isTop ? ' cell-accent' : ''
                      }`}
                    >
                      {formatPercent(ensemble?.probabilities?.[classKey])}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </article>
  )
}
