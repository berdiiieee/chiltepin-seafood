// Tipografías servidas desde el propio sitio (Fontsource), no desde Google Fonts: el visitante no se conecta a
// Google solo por abrir la página. Mismos pesos que antes; cada archivo trae solo los caracteres de su idioma
// (unicode-range), así que el navegador baja únicamente los que la página usa.
import '@fontsource/anton/400.css'
import '@fontsource/oswald/400.css'
import '@fontsource/oswald/600.css'
import '@fontsource/lora/400.css'
import '@fontsource/lora/600.css'
import '@fontsource/lora/400-italic.css'
import './css/styles.css'
import './css/components.css'
import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { PreferenciasProvider } from './context/Preferencias'
import { CarritoProvider } from './context/Carrito'
import ErrorBoundary from './components/ErrorBoundary'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <PreferenciasProvider>
      <CarritoProvider>
        <BrowserRouter>
          <ErrorBoundary>
            <App />
          </ErrorBoundary>
        </BrowserRouter>
      </CarritoProvider>
    </PreferenciasProvider>
  </React.StrictMode>,
)
