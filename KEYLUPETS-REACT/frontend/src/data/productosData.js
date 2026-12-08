export const CATEGORIAS = ['Todo', 'Comida', 'Accesorios', 'Juguetes', 'Salud'];

export const PRODUCTOS_BASE = [
  {
    id: 'PROD-01',
    nombre: 'Alimento para gato',
    categoria: 'Comida',
    descripcion: 'Nutrición completa para mantenerlo activo.',
    precio: 18500,
    stock: 24,
    estado: 'aprobado',
  },
  {
    id: 'PROD-02',
    nombre: 'Alimento para perro',
    categoria: 'Comida',
    descripcion: 'Comida balanceada para perros adultos.',
    precio: 24900,
    stock: 15,
    estado: 'aprobado',
  },
  {
    id: 'PROD-03',
    nombre: 'Collar para gato',
    categoria: 'Accesorios',
    descripcion: 'Diseño cómodo y resistente para diario.',
    precio: 12300,
    stock: 8,
    estado: 'aprobado',
  },
  {
    id: 'PROD-04',
    nombre: 'Pelota interactiva',
    categoria: 'Juguetes',
    descripcion: 'Ideal para actividad y entretenimiento.',
    precio: 9800,
    stock: 30,
    estado: 'aprobado',
  },
  {
    id: 'PROD-05',
    nombre: 'Vitamina para mascota',
    categoria: 'Salud',
    descripcion: 'Complemento para bienestar y energía.',
    precio: 15700,
    stock: 5,
    estado: 'aprobado',
  },
  {
    id: 'PROD-06',
    nombre: 'Cama para perro',
    categoria: 'Accesorios',
    descripcion: 'Confort para descanso y relajación.',
    precio: 32400,
    stock: 11,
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
}