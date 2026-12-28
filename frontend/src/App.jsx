import { useCallback, useEffect, useRef, useState } from 'react'
import Footer from './components/Footer'
import Navbar from './components/Navbar'
import AboutPage from './pages/AboutPage'
import AnalysisResultsPage from './pages/AnalysisResultsPage'
import HomePage from './pages/HomePage'
import { checkApiHealth, predictMriImage } from './services/api'
import { validateImageFile } from './utils/validation'

function parseHashRoute() {
  const hash = window.location.hash
  if (hash === '#/about') return 'about'
  if (hash === '#/results') return 'results'
  return 'home'
}

export default function App() {
  const [route, setRoute] = useState(parseHashRoute)
  const [apiStatus, setApiStatus] = useState({
    state: 'checking',
    message: 'Checking Flask backend status…',
  })

  const [selectedFile, setSelectedFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState(null)
  const [imageMeta, setImageMeta] = useState(null)
  const [validationError, setValidationError] = useState(null)

  const [results, setResults] = useState(null)
  const [latencyMs, setLatencyMs] = useState(null)
  const [analyzedAt, setAnalyzedAt] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)

  const previewUrlRef = useRef(null)
  const activeRequestRef = useRef(null)

  // Keep hash routing synced with browser Back/Forward
  useEffect(() => {
    const handleHashChange = () => {
      setRoute(parseHashRoute())
    }
    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  // Check real Flask API health on mount
  useEffect(() => {
    const controller = new AbortController()
    checkApiHealth({ signal: controller.signal })
      .then((res) => {
        setApiStatus({
          state: res.online ? 'online' : 'offline',
          message: res.message,
        })
      })
      .catch(() => {
        // Ignore aborted check on unmount
      })

    return () => controller.abort()
  }, [])

  // Revoke object URL on unmount
  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current)
      }
      if (activeRequestRef.current) {
        activeRequestRef.current.abort()
      }
    }
  }, [])

  const navigateTo = useCallback((target) => {
    if (target === 'how-it-works') {
      const scrollToHowItWorks = () => {
        const el = document.getElementById('how-it-works')
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
      }

      if (window.location.hash !== '#/' && window.location.hash !== '') {
        window.location.hash = '#/'
        setRoute('home')
        requestAnimationFrame(() => {
          setTimeout(scrollToHowItWorks, 60)
        })
      } else {
        scrollToHowItWorks()
      }
      return
    }

    const nextHash =
      target === 'about'
        ? '#/about'
        : target === 'results'
          ? '#/results'
          : '#/'

    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash
    }
    setRoute(target)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const handleFileSelect = useCallback((file) => {
    const check = validateImageFile(file)
    if (!check.valid) {
      setValidationError(check.error)
      return
    }

    if (activeRequestRef.current) {
      activeRequestRef.current.abort()
      activeRequestRef.current = null
    }

    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current)
    }

    const nextUrl = URL.createObjectURL(file)
    previewUrlRef.current = nextUrl

    const ext = file.name.split('.').pop()?.toUpperCase() || 'IMAGE'
    setSelectedFile(file)
    setPreviewUrl(nextUrl)
    setImageMeta({ format: ext === 'JPG' ? 'JPEG' : ext, width: null, height: null })
    setValidationError(null)
    setError(null)
    setResults(null)
    setLatencyMs(null)
    setAnalyzedAt(null)
    setIsLoading(false)

    // Read real image natural dimensions client-side
    const img = new Image()
    img.onload = () => {
      if (previewUrlRef.current === nextUrl) {
        setImageMeta({
          format: ext === 'JPG' ? 'JPEG' : ext,
          width: img.naturalWidth,
          height: img.naturalHeight,
        })
      }
    }
    img.src = nextUrl
  }, [])

  const handleClear = useCallback(() => {
    if (activeRequestRef.current) {
      activeRequestRef.current.abort()
      activeRequestRef.current = null
    }
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current)
      previewUrlRef.current = null
    }
    setSelectedFile(null)
    setPreviewUrl(null)
    setImageMeta(null)
    setValidationError(null)
    setResults(null)
    setLatencyMs(null)
    setAnalyzedAt(null)
    setError(null)
    setIsLoading(false)
  }, [])

  const handleAnalyze = useCallback(async () => {
    if (!selectedFile) {
      setValidationError('Please upload a JPG, JPEG, or PNG MRI image first.')
      return
    }

    const check = validateImageFile(selectedFile)
    if (!check.valid) {
      setValidationError(check.error)
      return
    }

    if (activeRequestRef.current) {
      activeRequestRef.current.abort()
    }

    const controller = new AbortController()
    activeRequestRef.current = controller

    setValidationError(null)
    setError(null)
    setIsLoading(true)

    try {
      const response = await predictMriImage(selectedFile, {
        signal: controller.signal,
      })

      setResults(response.results)
      setLatencyMs(response.latencyMs)
      setAnalyzedAt(response.analyzedAt)
      setApiStatus({ state: 'online', message: 'Flask API connected' })

      requestAnimationFrame(() => {
        const el = document.getElementById('results-section')
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
      })
    } catch (err) {
      if (err?.name === 'AbortError') {
        return
      }
      setResults(null)
      setLatencyMs(null)
      setAnalyzedAt(null)
      setError(err?.message || 'An unexpected error occurred during prediction.')
    } finally {
      if (activeRequestRef.current === controller) {
        activeRequestRef.current = null
        setIsLoading(false)
      }
    }
  }, [selectedFile])

  return (
    <div className="app-shell">
      <Navbar
        activeRoute={route}
        onNavigate={navigateTo}
        hasResults={Boolean(results)}
        apiStatus={apiStatus}
      />

      <main className="app-main">
        {route === 'about' ? (
          <AboutPage onNavigate={navigateTo} />
        ) : route === 'results' ? (
          <AnalysisResultsPage
            selectedFile={selectedFile}
            previewUrl={previewUrl}
            imageMeta={imageMeta}
            results={results}
            latencyMs={latencyMs}
            analyzedAt={analyzedAt}
            onNavigate={navigateTo}
          />
        ) : (
          <HomePage
            selectedFile={selectedFile}
            previewUrl={previewUrl}
            imageMeta={imageMeta}
            validationError={validationError}
            results={results}
            latencyMs={latencyMs}
            isLoading={isLoading}
            error={error}
            onFileSelect={handleFileSelect}
            onClear={handleClear}
            onAnalyze={handleAnalyze}
            onOpenDetailed={() => navigateTo('results')}
            onNavigate={navigateTo}
          />
        )}
      </main>

      <Footer />
    </div>
  )
}
