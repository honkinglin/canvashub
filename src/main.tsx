import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.tsx'
import { loadDetailPage } from './pages/loadDetailPage.ts'
import { redirectHome } from './lib/locale.ts'
import { UIProvider } from './ui/UIContext.tsx'

redirectHome(import.meta.env.BASE_URL)

const start = () =>
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <UIProvider>
          <App />
        </UIProvider>
      </BrowserRouter>
    </StrictMode>,
  )

// Opened on an effect: its page's code is already on the way (plugins/route-pages.ts), so wait for it
// rather than showing an empty page first. If it fails, the app starts anyway and says so.
if (/\/bg\/[^/]+$/.test(window.location.pathname)) loadDetailPage().then(start, start)
else start()
