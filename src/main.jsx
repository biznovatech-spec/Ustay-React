import { lazy, StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import './index.css';
import { idiomaListo } from './i18n';
import RecuperacionAplicacion from './RecuperacionAplicacion.jsx';

// la aplicacion y su idioma bajan a la vez
const App = lazy(() => Promise.all([import('./App.jsx'), idiomaListo]).then(([modulo]) => modulo));

// el mismo logo que pinto el index, hasta que la aplicacion llega
const raiz = document.getElementById('root');
const logo = raiz.querySelector('.arranque')?.src;

createRoot(raiz).render(
  <StrictMode>
    <RecuperacionAplicacion>
      <BrowserRouter>
        <Suspense fallback={<img className="arranque" src={logo} alt="" />}><App /></Suspense>
      </BrowserRouter>
    </RecuperacionAplicacion>
  </StrictMode>
);
