import { StrictMode, Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter'
import '@fontsource/barlow-condensed/500.css'
import '@fontsource/barlow-condensed/600.css'
import '@fontsource/barlow-condensed/700.css'
import '@fontsource/barlow-condensed/800.css'
import 'lenis/dist/lenis.css'
import './index.css'
import App from './App'

const Players = lazy(() => import('./pages/Players').then((m) => ({ default: m.Players })))
const Player = lazy(() => import('./pages/Player').then((m) => ({ default: m.Player })))
const EditProfile = lazy(() => import('./pages/EditProfile').then((m) => ({ default: m.EditProfile })))
const Privacy = lazy(() => import('./pages/Privacy').then((m) => ({ default: m.Privacy })))

function Route() {
  const path = location.pathname.replace(/\/+$/, '') || '/'
  const m = path.match(/^\/p\/([a-z0-9_-]{1,24})$/i)
  const page = m ? <Player slug={m[1].toLowerCase()} />
    : path === '/zaidejai' ? <Players />
    : path === '/profilis' ? <EditProfile />
    : path === '/privatumas' ? <Privacy />
    : null
  if (!page) return <App />
  return <Suspense fallback={<div className="h-[100svh] bg-[#0b0f15]" />}>{page}</Suspense>
}
import { I18nProvider } from '@/lib/i18n'
import { TooltipProvider } from '@/components/ui/tooltip'
import { ToastProvider } from '@/components/ui/toast'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <I18nProvider>
      <TooltipProvider>
        <ToastProvider>
          <Route />
        </ToastProvider>
      </TooltipProvider>
    </I18nProvider>
  </StrictMode>,
)
