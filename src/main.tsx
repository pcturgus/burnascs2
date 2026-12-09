import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter'
import '@fontsource/chakra-petch/500.css'
import '@fontsource/chakra-petch/700.css'
import 'lenis/dist/lenis.css'
import './index.css'
import App from './App'
import { I18nProvider } from '@/lib/i18n'
import { TooltipProvider } from '@/components/ui/tooltip'
import { ToastProvider } from '@/components/ui/toast'
import { SmoothScroll } from '@/components/fx/SmoothScroll'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <I18nProvider>
      <TooltipProvider>
        <ToastProvider>
          <SmoothScroll>
            <App />
          </SmoothScroll>
        </ToastProvider>
      </TooltipProvider>
    </I18nProvider>
  </StrictMode>,
)
