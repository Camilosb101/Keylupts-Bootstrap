<<<<<<< HEAD
// Catálogo centralizado de 24 productos (6 por categoría) para KeyluPets.
// Conserva PROD-01 a PROD-06 con los mismos datos base de CatalogoEmpleadoPage.

export const CATEGORIAS_PRODUCTOS = ['Todo', 'Comida', 'Accesorios', 'Juguetes', 'Salud'];

export const PRODUCTOS_KEYLUPETS = [
  // ==================== PRODUCTOS BASE DEL EQUIPO (PROD-01 a PROD-06) ====================
=======
export const CATEGORIAS = ['Todo', 'Comida', 'Accesorios', 'Juguetes', 'Salud'];

export const PRODUCTOS_BASE = [
>>>>>>> 9e900e1632b91446e2242a0f7d0a3b91eaae9865
  {
    id: 'PROD-01',
    nombre: 'Alimento para gato',
    categoria: 'Comida',
    descripcion: 'Nutrición completa para mantenerlo activo.',
    precio: 18500,
    stock: 24,
<<<<<<< HEAD
    imagen: '/img/productos/alimento-gato.jpg',
=======
    estado: 'aprobado',
>>>>>>> 9e900e1632b91446e2242a0f7d0a3b91eaae9865
  },
  {
    id: 'PROD-02',
    nombre: 'Alimento para perro',
    categoria: 'Comida',
    descripcion: 'Comida balanceada para perros adultos.',
    precio: 24900,
    stock: 15,
<<<<<<< HEAD
    imagen: '/img/productos/alimento-perro.jpg',
=======
    estado: 'aprobado',
>>>>>>> 9e900e1632b91446e2242a0f7d0a3b91eaae9865
  },
  {
    id: 'PROD-03',
    nombre: 'Collar para gato',
    categoria: 'Accesorios',
    descripcion: 'Diseño cómodo y resistente para diario.',
    precio: 12300,
    stock: 8,
<<<<<<< HEAD
    imagen: '/img/productos/Collar para gato.jpg',
=======
    estado: 'aprobado',
>>>>>>> 9e900e1632b91446e2242a0f7d0a3b91eaae9865
  },
  {
    id: 'PROD-04',
    nombre: 'Pelota interactiva',
    categoria: 'Juguetes',
    descripcion: 'Ideal para actividad y entretenimiento.',
    precio: 9800,
    stock: 30,
<<<<<<< HEAD
    imagen: '/img/productos/Pelota interactiva.jpg',
=======
    estado: 'aprobado',
>>>>>>> 9e900e1632b91446e2242a0f7d0a3b91eaae9865
  },
  {
    id: 'PROD-05',
    nombre: 'Vitamina para mascota',
    categoria: 'Salud',
    descripcion: 'Complemento para bienestar y energía.',
    precio: 15700,
    stock: 5,
<<<<<<< HEAD
    imagen: '/img/productos/Vitamina para mascota.jpg',
=======
    estado: 'aprobado',
>>>>>>> 9e900e1632b91446e2242a0f7d0a3b91eaae9865
  },
  {
    id: 'PROD-06',
    nombre: 'Cama para perro',
    categoria: 'Accesorios',
    descripcion: 'Confort para descanso y relajación.',
    precio: 32400,
    stock: 11,
<<<<<<< HEAD
    imagen: '/img/productos/Cama para perro.jpg',
  },

  // ==================== COMIDA (4 nuevos -> 6 en total) ====================
  {
    id: 'PROD-07',
    nombre: 'Comida húmeda para gato',
    categoria: 'Comida',
    descripcion: 'Sobres en salsa que apoyan la hidratación diaria.',
    precio: 14200,
    stock: 20,
    imagen: '/img/productos/comida-gato.jpg',
  },
  {
    id: 'PROD-08',
    nombre: 'Snacks naturales para perro',
    categoria: 'Comida',
    descripcion: 'Premios horneados ideales para entrenamiento.',
    precio: 11500,
    stock: 18,
    imagen: '/img/productos/snacks-perro.jpeg',
  },
  {
    id: 'PROD-09',
    nombre: 'Alimento para cachorro',
    categoria: 'Comida',
    descripcion: 'Fórmula rica en proteínas y calcio para crecimiento sano.',
    precio: 26800,
    stock: 12,
    imagen: '/img/productos/Alimento para cachorro.jpg',
  },
  {
    id: 'PROD-10',
    nombre: 'Galletas dentales para perro',
    categoria: 'Comida',
    descripcion: 'Bocaditos crujientes que ayudan a reducir el sarro.',
    precio: 13900,
    stock: 21,
    imagen: '/img/productos/Galletas dentales para perro.jpg',
  },

  // ==================== ACCESORIOS (4 nuevos -> 6 en total) ====================
  {
    id: 'PROD-11',
    nombre: 'Correa retráctil 5m',
    categoria: 'Accesorios',
    descripcion: 'Agarre ergonómico con freno de seguridad para paseos.',
    precio: 21000,
    stock: 14,
    imagen: '/img/productos/Correa retráctil 5m.jpg',
  },
  {
    id: 'PROD-12',
    nombre: 'Comedero doble antideslizante',
    categoria: 'Accesorios',
    descripcion: 'Acero inoxidable removible para agua y alimento.',
    precio: 16800,
    stock: 19,
    imagen: '/img/productos/Comedero doble antideslizante.jpg',
  },
  {
    id: 'PROD-13',
    nombre: 'Arnés acolchado reflectivo',
    categoria: 'Accesorios',
    descripcion: 'Ajustable y transpirable para paseos seguros de noche.',
    precio: 24500,
    stock: 10,
    imagen: '/img/productos/Arnés acolchado reflectivo.jpg',
  },
  {
    id: 'PROD-14',
    nombre: 'Guacal transportador mediano',
    categoria: 'Accesorios',
    descripcion: 'Estructura ventilada con puerta metálica para viajes.',
    precio: 45900,
    stock: 6,
    imagen: '/img/productos/Guacal transportador mediano.jpg',
  },

  // ==================== JUGUETES (5 nuevos -> 6 en total) ====================
  {
    id: 'PROD-15',
    nombre: 'Ratón con catnip para gato',
    categoria: 'Juguetes',
    descripcion: 'Estimula el instinto de caza y reduce el estrés.',
    precio: 8500,
    stock: 22,
    imagen: '/img/productos/Ratón con catnip para gato.jpg',
  },
  {
    id: 'PROD-16',
    nombre: 'Cuerda mordedora resistente',
    categoria: 'Juguetes',
    descripcion: 'Algodón trenzado que ayuda a limpiar los dientes.',
    precio: 13400,
    stock: 16,
    imagen: '/img/productos/Cuerda mordedora resistente.jpg',
  },
  {
    id: 'PROD-17',
    nombre: 'Rascador compacto para gato',
    categoria: 'Juguetes',
    descripcion: 'Base firme de sisal para proteger tus muebles.',
    precio: 29500,
    stock: 9,
    imagen: '/img/productos/Rascador compacto para gato.jpg',
  },
  {
    id: 'PROD-18',
    nombre: 'Hueso de caucho dispensador',
    categoria: 'Juguetes',
    descripcion: 'Permite esconder premios para mantener a tu perro entretenido.',
    precio: 17200,
    stock: 15,
    imagen: '/img/productos/Hueso de caucho dispensador.jpg',
  },
  {
    id: 'PROD-19',
    nombre: 'Varita con plumas para gato',
    categoria: 'Juguetes',
    descripcion: 'Juego interactivo con cascabel para ejercicio diario.',
    precio: 10400,
    stock: 25,
    imagen: '/img/productos/Varita con plumas para gato.jpg',
  },

  // ==================== SALUD (5 nuevos -> 6 en total) ====================
  {
    id: 'PROD-20',
    nombre: 'Shampoo hipoalergénico',
    categoria: 'Salud',
    descripcion: 'Limpieza suave con avena para pieles sensibles.',
    precio: 19900,
    stock: 13,
    imagen: '/img/productos/Shampoo hipoalergénico.jpg',
  },
  {
    id: 'PROD-21',
    nombre: 'Antipulgas en pipeta',
    categoria: 'Salud',
    descripcion: 'Protección mensual contra pulgas y garrapatas.',
    precio: 26500,
    stock: 10,
    imagen: '/img/productos/Antipulgas en pipeta.jpg',
  },
  {
    id: 'PROD-22',
    nombre: 'Kit dental enzimático',
    categoria: 'Salud',
    descripcion: 'Cepillo suave y crema para prevenir sarro y mal aliento.',
    precio: 14600,
    stock: 17,
    imagen: '/img/productos/Kit dental enzimático.jpg',
  },
  {
    id: 'PROD-23',
    nombre: 'Aceite de salmón Omega 3',
    categoria: 'Salud',
    descripcion: 'Suplemento líquido que fortalece el pelaje y las articulaciones.',
    precio: 28900,
    stock: 8,
    imagen: '/img/productos/Aceite de salmón Omega 3.jpg',
  },
  {
    id: 'PROD-24',
    nombre: 'Limpiador ótico suave',
    categoria: 'Salud',
    descripcion: 'Solución limpiadora para mantener las orejas sanas y sin olor.',
    precio: 16400,
    stock: 14,
    imagen: '/img/productos/Limpiador ótico suave.jpg',
  },
];

// Formatea un número como "$18.500" para mostrar en las tarjetas, carrito y pago
export function formatearPrecio(valor) {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(valor);
=======
    estado: 'aprobado',
  },
  {
    id: 'PROD-07',
    nombre: 'Arena sanitaria para gato',
    categoria: 'Accesorios',
    descripcion: 'Control de olores y rápida aglomeración.',
    precio: 21000,
    stock: 3,
    estado: 'aprobado',
  },
  {
    id: 'PROD-08',
    nombre: 'Shampoo antipulgas',
    categoria: 'Salud',
    descripcion: 'Limpieza suave y protección para el pelaje.',
    precio: 19500,
    stock: 2,
    estado: 'aprobado',
  },
  {
    id: 'PROD-09',
    nombre: 'Snacks dentales para perro',
    categoria: 'Comida',
    descripcion: 'Ayuda a reducir el sarro y refrescar el aliento.',
    precio: 14200,
    stock: 0,
    estado: 'aprobado',
  },
];

const STORAGE_KEY = 'keylupets_productos_v1';

export function formatearPrecio(precio) {
  if (typeof precio === 'string') return precio;
  return `$${Number(precio || 0).toLocaleString('es-CO')}`;
}

export function obtenerProductos() {
  try {
    const guardados = localStorage.getItem(STORAGE_KEY);
    if (guardados) {
      return JSON.parse(guardados);
    }
  } catch (error) {
    console.error('Error leyendo productos:', error);
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(PRODUCTOS_BASE));
  return PRODUCTOS_BASE;
}

export function guardarProductos(lista) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(lista));
>>>>>>> 9e900e1632b91446e2242a0f7d0a3b91eaae9865
}