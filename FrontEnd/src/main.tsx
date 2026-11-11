import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router/dom'
import { router } from './app/router'
import { SavedProvider } from './app/saved'
import { SessionProvider } from './app/session'
import { ToastProvider } from './app/toast'
import './styles/index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SessionProvider>
      <SavedProvider>
        <ToastProvider>
          <RouterProvider router={router} />
        </ToastProvider>
      </SavedProvider>
    </SessionProvider>
  </StrictMode>,
)
