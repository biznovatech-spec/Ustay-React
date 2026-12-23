import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import './index.css';
import './i18n';
import App from './App.jsx';
import RecuperacionAplicacion from './RecuperacionAplicacion.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <RecuperacionAplicacion>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </RecuperacionAplicacion>
  </StrictMode>
);
