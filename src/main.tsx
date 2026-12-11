import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { Toaster } from 'sonner'
import App from './App.tsx'
import { DemoProvider } from './DemoProvider.tsx'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <DemoProvider>
        <App />
        <Toaster position="bottom-right" richColors closeButton toastOptions={{ style: { borderRadius: '1rem', fontFamily: 'inherit' } }} />
      </DemoProvider>
    </BrowserRouter>
  </StrictMode>,
)
