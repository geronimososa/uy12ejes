import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import App, { precargar } from './App.jsx';
import { antesDeMedir } from './logic/medicion.js';
import '@fontsource-variable/bricolage-grotesque/standard.css';
import './estilos.css';
import './paginas.css';

function mostrar() {
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <BrowserRouter>
        <App />
      </BrowserRouter>
      <Analytics beforeSend={antesDeMedir} />
    </StrictMode>,
  );
}

precargar(window.location.pathname).then(mostrar, mostrar);
