// ============================================================
// main.jsx — Punto de entrada de la aplicación React
// ------------------------------------------------------------
// Aquí arranca todo. Este archivo:
//   1. Busca el <div id="root"> del index.html.
//   2. Monta dentro el componente <App /> (que contiene las rutas).
//   3. Envuelve la app con "proveedores" que dan funcionalidad global:
//      - BrowserRouter: habilita la navegación por URL (react-router).
//      - AuthProvider: comparte el usuario logueado a toda la app.
//      - StrictMode: ayuda de React en desarrollo para detectar errores.
//   4. Carga los estilos e iconos de Bootstrap una sola vez para todos.
// ============================================================
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import App from './App.jsx';

// Estilos y scripts globales de Bootstrap (se cargan una vez)
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import 'bootstrap-icons/font/bootstrap-icons.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);
