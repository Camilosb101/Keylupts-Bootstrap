// Utilidades de seguridad del Panel Administrativo.
// Maneja el PIN de administrador (mismo que el del inventario del empleado),
// la validación por PIN o contraseña, y el desbloqueo de sesión con caducidad.

const STORAGE_PIN = 'keylupets_pin_admin';
const PIN_POR_DEFECTO = '1234';
// Contraseña de la cuenta de administrador (admin@admin.com) usada como alternativa
const PASSWORD_ADMIN = '123';
// Clave de la marca de tiempo del último desbloqueo (en sessionStorage)
const SESSION_KEY = 'keylupets_admin_desbloqueo';
// La verificación caduca a los 10 minutos
const VENCIMIENTO_MS = 10 * 60 * 1000;

// Lee el PIN actual del administrador (si no hay, usa 1234)
// Uso interno del módulo (lo consume validarClaveAdmin); no se exporta.
function leerPinAdmin() {
  return localStorage.getItem(STORAGE_PIN) || PIN_POR_DEFECTO;
}

// Valida una clave: acepta el PIN de 4 dígitos o la contraseña de la cuenta admin
export function validarClaveAdmin(clave) {
  const limpia = (clave || '').trim();
  return limpia === leerPinAdmin() || limpia === PASSWORD_ADMIN;
}

// Marca la sesión como verificada guardando el momento actual
export function marcarDesbloqueo() {
  sessionStorage.setItem(SESSION_KEY, String(Date.now()));
}

// Indica si la sesión admin sigue desbloqueada (verificada hace menos de 10 min)
export function sesionDesbloqueada() {
  const marca = Number(sessionStorage.getItem(SESSION_KEY) || 0);
  if (!marca) return false;
  return Date.now() - marca < VENCIMIENTO_MS;
}

// Bloquea la sesión admin (borra la verificación)
export function bloquearSesion() {
  sessionStorage.removeItem(SESSION_KEY);
}
