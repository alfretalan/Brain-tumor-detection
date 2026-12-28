import { useState } from 'react'

export default function Navbar({
  activeRoute,
  onNavigate,
  hasResults,
  apiStatus,
}) {
  const [menuOpen, setMenuOpen] = useState(false)

  const handleLinkClick = (event, target) => {
    event.preventDefault()
    setMenuOpen(false)
    onNavigate(target)
  }

  const statusDotClass =
    apiStatus.state === 'online'
      ? 'badge-dot-success'
      : apiStatus.state === 'offline'
        ? 'badge-dot-error'
        : 'badge-dot-warning'

  const statusLabel =
    apiStatus.state === 'online'
      ? 'Ensemble Ready'
      : apiStatus.state === 'offline'
        ? 'API Offline'
        : 'Checking API…'

  const navItems = [
    { key: 'home', label: 'Home', href: '#/' },
    { key: 'about', label: 'About', href: '#/about' },
    { key: 'how-it-works', label: 'How It Works', href: '#how-it-works' },
  ]

  if (hasResults) {
    navItems.splice(1, 0, {
      key: 'results',
      label: 'Results',
      href: '#/results',
    })
  }

  return (
    <header className="site-header">
      <div className="container site-header-inner">
        <a
          href="#/"
          className="brand-link"
          onClick={(e) => handleLinkClick(e, 'home')}
        >
          <div className="brand-mark" aria-hidden="true">
            <span className="material-symbols-outlined">neurology</span>
          </div>
          <div className="brand-text">
            <span className="brand-title">Brain Tumor Detection</span>
            <span className="brand-subtitle">B.Tech CSE Deep Learning</span>
          </div>
        </a>

        <nav aria-label="Primary Navigation" className="desktop-nav">
          {navItems.map((item) => {
            const isActive = activeRoute === item.key
            return (
              <a
                key={item.key}
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                className={`nav-link${isActive ? ' is-active' : ''}`}
                onClick={(e) => handleLinkClick(e, item.key)}
              >
                {item.label}
              </a>
            )
          })}
        </nav>

        <div className="header-actions">
          <span
            className="badge badge-tertiary status-badge-desktop"
            role="status"
            title={apiStatus.message}
          >
            <span
              className={`badge-dot ${statusDotClass}`}
              aria-hidden="true"
            />
            <span>{statusLabel}</span>
          </span>

          <button
            type="button"
            className="mobile-menu-btn"
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <span className="material-symbols-outlined" aria-hidden="true">
              {menuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="mobile-menu-drawer">
          <nav aria-label="Mobile Navigation" className="mobile-nav-list">
            {navItems.map((item) => {
              const isActive = activeRoute === item.key
              return (
                <a
                  key={item.key}
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={`mobile-nav-link${isActive ? ' is-active' : ''}`}
                  onClick={(e) => handleLinkClick(e, item.key)}
                >
                  {item.label}
                </a>
              )
            })}
          </nav>
          <div className="mobile-status-wrap">
            <span className="badge badge-tertiary" role="status">
              <span
                className={`badge-dot ${statusDotClass}`}
                aria-hidden="true"
              />
              <span>{statusLabel}</span>
            </span>
          </div>
        </div>
      )}
    </header>
  )
}
