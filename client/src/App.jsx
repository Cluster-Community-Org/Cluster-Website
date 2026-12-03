import { useState, useEffect } from 'react'
import { BrowserRouter, useLocation } from 'react-router-dom'
import AppRoutes from './routes/index.jsx'
import { ToastProvider } from './context/ToastContext.jsx'
import { ClusterPreloader } from './components/ui/ClusterLoader.jsx'
import Analytics from './components/Analytics.jsx'
import { clusterDataService } from './services/clusterDataService.js'

function AppContent() {
  const location = useLocation()
  const isAdmin =
    location.pathname.startsWith('/admin') ||
    location.pathname.startsWith('/r/')

  const [homepageConfig, setHomepageConfig] = useState(() =>
    clusterDataService.getHomepageConfig()
  )

  useEffect(() => {
    const handleConfigUpdate = () => {
      setHomepageConfig(clusterDataService.getHomepageConfig())
    }
    window.addEventListener('cluster_homepage_updated', handleConfigUpdate)
    window.addEventListener('storage', handleConfigUpdate)
    return () => {
      window.removeEventListener('cluster_homepage_updated', handleConfigUpdate)
      window.removeEventListener('storage', handleConfigUpdate)
    }
  }, [])

  // Controlled by Admin Homepage CMS config (enabled for production & local; strictly bypassed on admin & redirects)
  const isLoaderActive = Boolean(homepageConfig?.loaderEnabled !== false)

  return (
    <>
      {isLoaderActive && !isAdmin && (
        <ClusterPreloader key={String(homepageConfig?.loaderEnabled)} />
      )}
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <Analytics />
      <AppRoutes />
    </>
  )
}

export default function App() {
  return (
    // useTransitions off: RR7 wraps navigations in startTransition, which breaks the /events tab crossfade.
    <BrowserRouter useTransitions={false}>
      <ToastProvider>
        <AppContent />
      </ToastProvider>
    </BrowserRouter>
  )
}
