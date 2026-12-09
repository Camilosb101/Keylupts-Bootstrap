// ============================================================================
// AuthContext — Contexto global de autenticación de KeyluPets
// ----------------------------------------------------------------------------
// Guarda en un solo lugar quién es el usuario que inició sesión para que
// cualquier componente de la app pueda saberlo sin pasar props manualmente.
//
// Claves de localStorage que usa:
//   - 'token'   : token simulado de la sesión activa.
//   - 'usuario' : objeto { nombre, correo, rol } del usuario logueado.
//
// La app es 100% frontend (sin backend): el login real se resuelve en
// Login.jsx validando contra localStorage, y aquí solo se guarda/limpia
// la sesión. Por eso este contexto NO llama a ninguna API.
// ============================================================================

import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // usuario: datos de la sesión activa (null si nadie ha entrado)
  const [usuario, setUsuario] = useState(null);
  // cargando: evita parpadeos mientras se revisa si ya había una sesión guardada
  const [cargando, setCargando] = useState(true);

  // Al arrancar la app, rehidrata la sesión desde localStorage (si existe)
  useEffect(() => {
    const tokenGuardado = localStorage.getItem('token');
    const usuarioGuardado = localStorage.getItem('usuario');

    if (tokenGuardado && usuarioGuardado) {
      try {
        setUsuario(JSON.parse(usuarioGuardado));
      } catch {
        // Si el dato está corrupto, limpia la sesión
        localStorage.removeItem('token');
        localStorage.removeItem('usuario');
      }
    }
    setCargando(false);
  }, []);

  // Cierra la sesión: borra el token y el usuario de localStorage
  function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    setUsuario(null);
  }

  // Se expone setUsuario para que Login/Registro guarden la sesión al validar
  return (
    <AuthContext.Provider value={{ usuario, setUsuario, cargando, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// Hook corto para consumir el contexto: const { usuario, logout } = useAuth()
export function useAuth() {
  const contexto = useContext(AuthContext);
  if (!contexto) {
    throw new Error('useAuth debe usarse dentro de un AuthProvider');
  }
  return contexto;
}
