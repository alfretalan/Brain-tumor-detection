const ICON_MAP = {
  warning: 'medical_information',
  error: 'error',
  info: 'info',
}

export default function AlertBanner({
  variant = 'warning',
  title,
  children,
  action,
  role = 'alert',
}) {
  const icon = ICON_MAP[variant] || 'info'

  return (
    <div className={`alert alert-${variant}`} role={role}>
      <span className="material-symbols-outlined" aria-hidden="true">
        {icon}
      </span>
      <div className="alert-body">
        {title && <span className="text-label-lg">{title}</span>}
        <div className="text-body-md">{children}</div>
      </div>
      {action && <div>{action}</div>}
    </div>
  )
}
