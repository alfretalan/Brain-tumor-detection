import { CLASS_ORDER } from '../constants/modelInfo'
import {
  clampProbability,
  formatPercent,
  getClassMeta,
} from '../utils/validation'

export default function ModelPredictionCard({
  title,
  badgeText,
  subtitle,
  result,
  featured = false,
  compact = false,
  showBreakdown = true,
}) {
  const predictedMeta = getClassMeta(result?.predicted_class)
  const probabilities = result?.probabilities || {}

  return (
    <article
      className={`card card-full-height${compact ? ' card-compact' : ''}${featured ? ' card-featured' : ''
        }`}
    >
      <header className="model-card-header">
        <div className="model-card-top">
          <h3 className="text-title-lg card-heading">{title}</h3>
          {featured ? (
            <span className="material-symbols-outlined card-muted" aria-hidden="true">
              verified
            </span>
          ) : (
            badgeText && (
              <span className="text-mono-sm card-muted">{badgeText}</span>
            )
          )}
        </div>

        {subtitle && <p className="text-body-md card-muted">{subtitle}</p>}

        <div
          className={`model-card-result${featured && !showBreakdown ? ' card-divider-top' : ''
            }`}
        >
          <span className="text-label-lg card-heading">{predictedMeta.label}</span>
          <span className="text-mono-metric model-card-score">
            {formatPercent(result?.confidence)}
          </span>
        </div>
      </header>

      {showBreakdown && (
        <div className="model-prob-list">
          {CLASS_ORDER.map((classKey) => {
            const meta = getClassMeta(classKey)
            const rawValue = probabilities[classKey]
            const value = clampProbability(rawValue)
            const isPredicted = classKey === result?.predicted_class

            return (
              <div className="prob-row" key={classKey}>
                <div className="prob-row-meta">
                  <span
                    className={`prob-class-label text-label-sm${isPredicted ? ' card-heading' : ' card-muted'
                      }`}
                  >
                    <span
                      className="prob-dot prob-dot-sm"
                      style={{
                        backgroundColor: featured && isPredicted
                          ? 'var(--on-primary)'
                          : meta.color,
                      }}
                      aria-hidden="true"
                    />
                    {meta.label}
                  </span>
                  <span
                    className={`text-mono-sm${isPredicted ? ' card-heading' : ' card-muted'
                      }`}
                  >
                    {formatPercent(rawValue)}
                  </span>
                </div>
                {!compact && (
                  <div className="prob-track prob-track-sm">
                    <div
                      className="prob-fill"
                      style={{
                        width: `${value}%`,
                        backgroundColor: featured
                          ? 'var(--on-primary)'
                          : meta.color,
                      }}
                    />
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </article>
  )
}
