// Catálogo centralizado de 24 productos (6 por categoría) para KeyluPets.
// ============================================================================
// productosData.js — FUENTE ÚNICA DE PRODUCTOS de KeyluPets
// ----------------------------------------------------------------------------
// Este archivo es el "corazón" de los datos. Define el catálogo base de 24
// productos (PROD-01 a PROD-24) y las funciones para leer/guardar en
// localStorage bajo la clave 'keylupets_productos_v1'.
//
// La MISMA clave la usan los 3 roles, por eso todo queda sincronizado:
//   - Tienda del usuario   (UsuarioCatalogoPage)
//   - Catálogo e inventario del empleado
//   - Catálogo e inventario del administrador
//
// Funciones exportadas principales:
//   obtenerProductos()        -> lee el catálogo (y lo siembra la 1ª vez)
//   guardarProductos(lista)   -> guarda la lista completa
//   siguienteCodigoProducto() -> calcula el próximo código PROD-XX
//   ajustarStockPorId/Nombre  -> suma o resta unidades de stock
//   formatearPrecio(n)        -> formatea a pesos colombianos ($18.500)
//   CATEGORIAS / MASCOTAS_DISPONIBLES -> listas para los filtros
// ============================================================================

// Categorías de producto usadas en los filtros de toda la app
export const CATEGORIAS_PRODUCTOS = ['Todo', 'Comida', 'Accesorios', 'Juguetes', 'Salud'];

// Iconos propios de cada mascota (importados para que Vite los procese)
import iconoPerro from '../assets/Iconos_Usuario/perro.png';
import iconoGato from '../assets/Iconos_Usuario/gato.png';
import iconoPez from '../assets/Iconos_Usuario/pez.png';
import iconoTortuga from '../assets/Iconos_Usuario/tortuga.png';
import iconoRata from '../assets/Iconos_Usuario/rata.png';
import iconoGorrion from '../assets/Iconos_Usuario/gorrion.png';
import iconoConejo from '../assets/Iconos_Usuario/conejo.png';

// Lista de tipos de mascota disponibles para filtrar el catálogo.
// Cada objeto tiene la clave (para la URL), el nombre visible y su imagen de icono.
export const MASCOTAS_DISPONIBLES = [
  { clave: 'perro', nombre: 'Perro', imagen: iconoPerro },
  { clave: 'gato', nombre: 'Gato', imagen: iconoGato },
  { clave: 'peces', nombre: 'Peces', imagen: iconoPez },
  { clave: 'tortugas', nombre: 'Tortugas', imagen: iconoTortuga },
  { clave: 'roedores', nombre: 'Roedores', imagen: iconoRata },
  { clave: 'aves', nombre: 'Aves', imagen: iconoGorrion },
  { clave: 'conejos', nombre: 'Conejos', imagen: iconoConejo },
];

// Catálogo base (uso interno del módulo; se siembra en localStorage la 1ª vez)
const PRODUCTOS_KEYLUPETS = [
  // ==================== PRODUCTOS BASE DEL EQUIPO (PROD-01 a PROD-06) ====================
  {
    id: 'PROD-01',
    nombre: 'Alimento para gato',
    categoria: 'Comida',
    descripcion: 'Nutrición completa para mantenerlo activo.',
    precio: 18500,
    stock: 24,
    imagen: '/img/productos/alimento-gato.jpg',
    estado: 'aprobado',
    descripcionDetalle:
      'Alimento seco balanceado para gatos, formulado para brindar una nutrición completa que apoya la energía y la vitalidad diaria de tu felino.',
    especificaciones: [
      { etiqueta: 'Ingredientes', valor: 'Proteína animal, cereales y vitaminas' },
      { etiqueta: 'Beneficio', valor: 'Nutrición completa y pelaje saludable' },
      { etiqueta: 'Etapa recomendada', valor: 'Gatos adultos' },
    ],
    mascotas: ['gato'],
  },
  {
    id: 'PROD-02',
    nombre: 'Alimento para perro',
    categoria: 'Comida',
    descripcion: 'Comida balanceada para perros adultos.',
    precio: 24900,
    stock: 15,
    imagen: '/img/productos/alimento-perro.jpg',
    estado: 'aprobado',
    descripcionDetalle:
      'Comida balanceada para perros adultos, con nutrientes esenciales que apoyan la digestión, la energía y el bienestar general de tu mascota.',
    especificaciones: [
      { etiqueta: 'Ingredientes', valor: 'Proteína de pollo, cereales y minerales' },
      { etiqueta: 'Beneficio', valor: 'Digestión y energía diaria' },
      { etiqueta: 'Etapa recomendada', valor: 'Perros adultos' },
    ],
    mascotas: ['perro'],
  },
  {
    id: 'PROD-03',
    nombre: 'Collar para gato',
    categoria: 'Accesorios',
    descripcion: 'Diseño cómodo y resistente para diario.',
    precio: 12300,
    stock: 8,
    imagen: '/img/productos/Collar para gato.jpg',
    estado: 'aprobado',
    descripcionDetalle:
      'Collar cómodo y resistente pensado para el uso diario, con un diseño ligero que se adapta al cuello de tu gato sin incomodarlo.',
    especificaciones: [
      { etiqueta: 'Material', valor: 'Nylon suave de alta resistencia' },
      { etiqueta: 'Cierre', valor: 'Hebilla de seguridad ajustable' },
      { etiqueta: 'Ideal para', valor: 'Gatos de todas las edades' },
    ],
    mascotas: ['gato'],
  },
  {
    id: 'PROD-04',
    nombre: 'Pelota interactiva',
    categoria: 'Juguetes',
    descripcion: 'Ideal para actividad y entretenimiento.',
    precio: 9800,
    stock: 30,
    imagen: '/img/productos/Pelota interactiva.jpg',
    estado: 'aprobado',
    descripcionDetalle:
      'Pelota pensada para el juego activo y el entretenimiento, ideal para estimular el movimiento y fortalecer el vínculo con tu mascota.',
    especificaciones: [
      { etiqueta: 'Material', valor: 'Caucho resistente no tóxico' },
      { etiqueta: 'Resistencia', valor: 'Apta para mordidas moderadas' },
      { etiqueta: 'Beneficio', valor: 'Ejercicio y estimulación mental' },
    ],
    mascotas: ['perro', 'gato'],
  },
  {
    id: 'PROD-05',
    nombre: 'Vitamina para mascota',
    categoria: 'Salud',
    descripcion: 'Complemento para bienestar y energía.',
    precio: 15700,
    stock: 5,
    imagen: '/img/productos/Vitamina para mascota.jpg',
    estado: 'aprobado',
    descripcionDetalle:
      'Suplemento vitamínico que complementa la alimentación diaria para apoyar el bienestar, la energía y las defensas de tu mascota.',
    especificaciones: [
      { etiqueta: 'Componentes', valor: 'Vitaminas y minerales esenciales' },
      { etiqueta: 'Modo de uso', valor: 'Mezclar con el alimento habitual' },
      { etiqueta: 'Frecuencia', valor: 'Uso diario según indicación' },
    ],
    mascotas: ['perro', 'gato', 'roedores', 'aves', 'conejos'],
  },
  {
    id: 'PROD-06',
    nombre: 'Cama para perro',
    categoria: 'Accesorios',
    descripcion: 'Confort para descanso y relajación.',
    precio: 32400,
    stock: 11,
    imagen: '/img/productos/Cama para perro.jpg',
    estado: 'aprobado',
    descripcionDetalle:
      'Cama acolchada que ofrece un espacio cómodo y cálido para el descanso, ayudando a que tu mascota relaje su cuerpo y duerma mejor.',
    especificaciones: [
      { etiqueta: 'Material', valor: 'Tela suave con relleno acolchado' },
      { etiqueta: 'Limpieza', valor: 'Superficie fácil de limpiar' },
      { etiqueta: 'Ideal para', valor: 'Perros y gatos medianos' },
    ],
    mascotas: ['perro', 'gato'],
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
    estado: 'aprobado',
    descripcionDetalle:
      'Comida húmeda en salsa para gatos, una opción sabrosa que aporta hidratación extra y complementa la dieta diaria de tu felino.',
    especificaciones: [
      { etiqueta: 'Ingredientes', valor: 'Trozos de carne en salsa' },
      { etiqueta: 'Beneficio', valor: 'Apoya la hidratación diaria' },
      { etiqueta: 'Etapa recomendada', valor: 'Gatos de todas las edades' },
    ],
    mascotas: ['gato'],
  },
  {
    id: 'PROD-08',
    nombre: 'Snacks naturales para perro',
    categoria: 'Comida',
    descripcion: 'Premios horneados ideales para entrenamiento.',
    precio: 11500,
    stock: 18,
    imagen: '/img/productos/snacks-perro.jpeg',
    estado: 'aprobado',
    descripcionDetalle:
      'Snacks horneados naturales, ideales como premio durante el entrenamiento o como recompensa para consentir a tu perro.',
    especificaciones: [
      { etiqueta: 'Ingredientes', valor: 'Horneados con ingredientes naturales' },
      { etiqueta: 'Beneficio', valor: 'Premio para entrenamiento' },
      { etiqueta: 'Etapa recomendada', valor: 'Perros de todas las edades' },
    ],
    mascotas: ['perro'],
  },
  {
    id: 'PROD-09',
    nombre: 'Alimento para cachorro',
    categoria: 'Comida',
    descripcion: 'Fórmula rica en proteínas y calcio para crecimiento sano.',
    precio: 26800,
    stock: 12,
    imagen: '/img/productos/Alimento para cachorro.jpg',
    estado: 'aprobado',
    descripcionDetalle:
      'Alimento especial para cachorros, con una fórmula rica en proteínas y calcio que acompaña su crecimiento y desarrollo saludable.',
    especificaciones: [
      { etiqueta: 'Ingredientes', valor: 'Alto en proteínas y calcio' },
      { etiqueta: 'Beneficio', valor: 'Apoya el crecimiento sano' },
      { etiqueta: 'Etapa recomendada', valor: 'Cachorros' },
    ],
    mascotas: ['perro'],
  },
  {
    id: 'PROD-10',
    nombre: 'Galletas dentales para perro',
    categoria: 'Comida',
    descripcion: 'Bocaditos crujientes que ayudan a reducir el sarro.',
    precio: 13900,
    stock: 21,
    imagen: '/img/productos/Galletas dentales para perro.jpg',
    estado: 'aprobado',
    descripcionDetalle:
      'Galletas crujientes con forma dental que ayudan a reducir la acumulación de sarro mientras tu perro disfruta de un rico premio.',
    especificaciones: [
      { etiqueta: 'Ingredientes', valor: 'Cereales con textura crujiente' },
      { etiqueta: 'Beneficio', valor: 'Ayuda a reducir el sarro' },
      { etiqueta: 'Etapa recomendada', valor: 'Perros adultos' },
    ],
    mascotas: ['perro'],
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
    estado: 'aprobado',
    descripcionDetalle:
      'Correa retráctil de hasta 5 metros con agarre ergonómico y freno de seguridad, pensada para paseos cómodos y con control.',
    especificaciones: [
      { etiqueta: 'Material', valor: 'Cinta resistente con mango ergonómico' },
      { etiqueta: 'Mecanismo', valor: 'Freno de seguridad y bloqueo' },
      { etiqueta: 'Longitud', valor: 'Hasta 5 metros' },
    ],
    mascotas: ['perro'],
  },
  {
    id: 'PROD-12',
    nombre: 'Comedero doble antideslizante',
    categoria: 'Accesorios',
    descripcion: 'Acero inoxidable removible para agua y alimento.',
    precio: 16800,
    stock: 19,
    imagen: '/img/productos/Comedero doble antideslizante.jpg',
    estado: 'aprobado',
    descripcionDetalle:
      'Comedero doble en acero inoxidable con base antideslizante, ideal para servir agua y alimento en un mismo lugar de forma ordenada.',
    especificaciones: [
      { etiqueta: 'Material', valor: 'Acero inoxidable removible' },
      { etiqueta: 'Base', valor: 'Antideslizante para mayor estabilidad' },
      { etiqueta: 'Ideal para', valor: 'Agua y alimento' },
    ],
    mascotas: ['perro', 'gato', 'conejos'],
  },
  {
    id: 'PROD-13',
    nombre: 'Arnés acolchado reflectivo',
    categoria: 'Accesorios',
    descripcion: 'Ajustable y transpirable para paseos seguros de noche.',
    precio: 24500,
    stock: 10,
    imagen: '/img/productos/Arnés acolchado reflectivo.jpg',
    estado: 'aprobado',
    descripcionDetalle:
      'Arnés acolchado con bandas reflectivas que mejoran la visibilidad en paseos nocturnos, ajustable y transpirable para mayor comodidad.',
    especificaciones: [
      { etiqueta: 'Material', valor: 'Tejido acolchado y transpirable' },
      { etiqueta: 'Seguridad', valor: 'Bandas reflectivas para la noche' },
      { etiqueta: 'Ajuste', valor: 'Correas regulables' },
    ],
    mascotas: ['perro'],
  },
  {
    id: 'PROD-14',
    nombre: 'Guacal transportador mediano',
    categoria: 'Accesorios',
    descripcion: 'Estructura ventilada con puerta metálica para viajes.',
    precio: 45900,
    stock: 6,
    imagen: '/img/productos/Guacal transportador mediano.jpg',
    estado: 'aprobado',
    descripcionDetalle:
      'Guacal transportador de tamaño mediano con estructura ventilada y puerta metálica segura, pensado para viajes y visitas al veterinario.',
    especificaciones: [
      { etiqueta: 'Material', valor: 'Plástico resistente con puerta metálica' },
      { etiqueta: 'Ventilación', valor: 'Aberturas laterales para el aire' },
      { etiqueta: 'Ideal para', valor: 'Mascotas medianas' },
    ],
    mascotas: ['perro', 'gato', 'conejos'],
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
    estado: 'aprobado',
    descripcionDetalle:
      'Juguete con forma de ratón relleno de catnip, que despierta el instinto de caza de tu gato y lo ayuda a mantenerse activo y relajado.',
    especificaciones: [
      { etiqueta: 'Material', valor: 'Tela suave con relleno de catnip' },
      { etiqueta: 'Beneficio', valor: 'Estimula el instinto de caza' },
      { etiqueta: 'Ideal para', valor: 'Gatos de todas las edades' },
    ],
    mascotas: ['gato'],
  },
  {
    id: 'PROD-16',
    nombre: 'Cuerda mordedora resistente',
    categoria: 'Juguetes',
    descripcion: 'Algodón trenzado que ayuda a limpiar los dientes.',
    precio: 13400,
    stock: 16,
    imagen: '/img/productos/Cuerda mordedora resistente.jpg',
    estado: 'aprobado',
    descripcionDetalle:
      'Cuerda de algodón trenzado resistente, ideal para juegos de tira y afloja que además ayudan a limpiar los dientes de tu perro.',
    especificaciones: [
      { etiqueta: 'Material', valor: 'Cuerda de algodón trenzado' },
      { etiqueta: 'Resistencia', valor: 'Apta para mordidas fuertes' },
      { etiqueta: 'Beneficio', valor: 'Ayuda a la limpieza dental' },
    ],
    mascotas: ['perro'],
  },
  {
    id: 'PROD-17',
    nombre: 'Rascador compacto para gato',
    categoria: 'Juguetes',
    descripcion: 'Base firme de sisal para proteger tus muebles.',
    precio: 29500,
    stock: 9,
    imagen: '/img/productos/Rascador compacto para gato.jpg',
    estado: 'aprobado',
    descripcionDetalle:
      'Rascador compacto con superficie de sisal que invita a tu gato a afilar sus uñas en el lugar correcto, protegiendo tus muebles.',
    especificaciones: [
      { etiqueta: 'Material', valor: 'Sisal natural sobre base firme' },
      { etiqueta: 'Beneficio', valor: 'Protege los muebles del hogar' },
      { etiqueta: 'Ideal para', valor: 'Gatos de todas las edades' },
    ],
    mascotas: ['gato'],
  },
  {
    id: 'PROD-18',
    nombre: 'Hueso de caucho dispensador',
    categoria: 'Juguetes',
    descripcion: 'Permite esconder premios para mantener a tu perro entretenido.',
    precio: 17200,
    stock: 15,
    imagen: '/img/productos/Hueso de caucho dispensador.jpg',
    estado: 'aprobado',
    descripcionDetalle:
      'Hueso de caucho con espacio interno para esconder premios, un juguete que mantiene a tu perro entretenido y mentalmente activo.',
    especificaciones: [
      { etiqueta: 'Material', valor: 'Caucho resistente no tóxico' },
      { etiqueta: 'Resistencia', valor: 'Apta para mordidas moderadas' },
      { etiqueta: 'Beneficio', valor: 'Dispensa premios y entretiene' },
    ],
    mascotas: ['perro'],
  },
  {
    id: 'PROD-19',
    nombre: 'Varita con plumas para gato',
    categoria: 'Juguetes',
    descripcion: 'Juego interactivo con cascabel para ejercicio diario.',
    precio: 10400,
    stock: 25,
    imagen: '/img/productos/Varita con plumas para gato.jpg',
    estado: 'aprobado',
    descripcionDetalle:
      'Varita interactiva con plumas y cascabel que invita a tu gato a saltar y jugar, ideal para su ejercicio diario y diversión.',
    especificaciones: [
      { etiqueta: 'Material', valor: 'Varilla con plumas y cascabel' },
      { etiqueta: 'Beneficio', valor: 'Ejercicio y juego interactivo' },
      { etiqueta: 'Ideal para', valor: 'Gatos de todas las edades' },
    ],
    mascotas: ['gato'],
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
    estado: 'aprobado',
    descripcionDetalle:
      'Shampoo hipoalergénico con avena, formulado para limpiar suavemente pieles sensibles sin causar irritación durante el baño.',
    especificaciones: [
      { etiqueta: 'Componentes', valor: 'Avena y agentes suaves' },
      { etiqueta: 'Modo de uso', valor: 'Aplicar, masajear y enjuagar' },
      { etiqueta: 'Ideal para', valor: 'Pieles sensibles' },
    ],
    mascotas: ['perro', 'gato', 'conejos'],
  },
  {
    id: 'PROD-21',
    nombre: 'Antipulgas en pipeta',
    categoria: 'Salud',
    descripcion: 'Protección mensual contra pulgas y garrapatas.',
    precio: 26500,
    stock: 10,
    imagen: '/img/productos/Antipulgas en pipeta.jpg',
    estado: 'aprobado',
    descripcionDetalle:
      'Pipeta antipulgas de aplicación sencilla que brinda protección mensual contra pulgas y garrapatas para el cuidado de tu mascota.',
    especificaciones: [
      { etiqueta: 'Componentes', valor: 'Agentes antiparasitarios' },
      { etiqueta: 'Modo de uso', valor: 'Aplicar sobre la piel del cuello' },
      { etiqueta: 'Frecuencia', valor: 'Protección mensual' },
    ],
    mascotas: ['perro', 'gato'],
  },
  {
    id: 'PROD-22',
    nombre: 'Kit dental enzimático',
    categoria: 'Salud',
    descripcion: 'Cepillo suave y crema para prevenir sarro y mal aliento.',
    precio: 14600,
    stock: 17,
    imagen: '/img/productos/Kit dental enzimático.jpg',
    estado: 'aprobado',
    descripcionDetalle:
      'Kit dental con cepillo suave y crema enzimática que ayuda a prevenir el sarro y el mal aliento, cuidando la higiene bucal de tu mascota.',
    especificaciones: [
      { etiqueta: 'Componentes', valor: 'Crema enzimática y cepillo suave' },
      { etiqueta: 'Modo de uso', valor: 'Cepillar los dientes suavemente' },
      { etiqueta: 'Frecuencia', valor: 'Uso regular recomendado' },
    ],
    mascotas: ['perro', 'gato'],
  },
  {
    id: 'PROD-23',
    nombre: 'Aceite de salmón Omega 3',
    categoria: 'Salud',
    descripcion: 'Suplemento líquido que fortalece el pelaje y las articulaciones.',
    precio: 28900,
    stock: 8,
    imagen: '/img/productos/Aceite de salmón Omega 3.jpg',
    estado: 'aprobado',
    descripcionDetalle:
      'Suplemento líquido de aceite de salmón rico en Omega 3, que fortalece el pelaje y apoya la salud de las articulaciones de tu mascota.',
    especificaciones: [
      { etiqueta: 'Componentes', valor: 'Ácidos grasos Omega 3' },
      { etiqueta: 'Modo de uso', valor: 'Agregar sobre el alimento' },
      { etiqueta: 'Frecuencia', valor: 'Uso diario según indicación' },
    ],
    mascotas: ['perro', 'gato'],
  },
  {
    id: 'PROD-24',
    nombre: 'Limpiador ótico suave',
    categoria: 'Salud',
    descripcion: 'Solución limpiadora para mantener las orejas sanas y sin olor.',
    precio: 16400,
    stock: 14,
    imagen: '/img/productos/Limpiador ótico suave.jpg',
    estado: 'aprobado',
    descripcionDetalle:
      'Solución limpiadora suave para los oídos que ayuda a mantener las orejas de tu mascota sanas, limpias y libres de malos olores.',
    especificaciones: [
      { etiqueta: 'Componentes', valor: 'Solución limpiadora suave' },
      { etiqueta: 'Modo de uso', valor: 'Aplicar y limpiar el oído externo' },
      { etiqueta: 'Frecuencia', valor: 'Uso regular según necesidad' },
    ],
    mascotas: ['perro', 'gato', 'conejos'],
  },
];

// Alias de categorías que usan Empleado y Admin (sí se importa en varias pantallas)
export const CATEGORIAS = CATEGORIAS_PRODUCTOS;
// Alias interno del catálogo base (no se exporta: solo lo usa obtenerProductos)
const PRODUCTOS_BASE = PRODUCTOS_KEYLUPETS;

// Imagen de respaldo cuando la foto de un producto no carga (URL inválida,
// archivo borrado o foto subida corrupta). Evita el ícono de imagen rota.
// Uso interno (lo aplica onErrorImagen); no se exporta.
const IMAGEN_FALLBACK = '/img/productos/alimento-perro.jpg';

// Manejador onError para las <img> de productos: si la imagen falla, cambia
// a la de respaldo una sola vez (onerror=null evita bucles si el respaldo
// tampoco existiera).
export function onErrorImagen(evento) {
  const img = evento.currentTarget;
  if (img.src.includes(IMAGEN_FALLBACK)) return;
  img.onerror = null;
  img.src = IMAGEN_FALLBACK;
}

const STORAGE_KEY = 'keylupets_productos_v1';

// Formatea un número como "$18.500" para mostrar en tarjetas, carrito, pago y paneles
export function formatearPrecio(precio) {
  if (typeof precio === 'string') return precio;
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(Number(precio || 0));
}

export function obtenerProductos() {
  try {
    const guardados = localStorage.getItem(STORAGE_KEY);
    if (guardados) {
      const dato = JSON.parse(guardados);
      // Solo aceptamos un array válido; si está corrupto, resembramos la base
      if (Array.isArray(dato)) return dato;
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

// Devuelve el siguiente código de producto consecutivo (PROD-XX) según el catálogo actual.
export function siguienteCodigoProducto() {
  const lista = obtenerProductos();
  const numeros = lista.map((p) => {
    const m = String(p.id).match(/\d+/);
    return m ? Number(m[0]) : 0;
  });
  const maximo = numeros.length > 0 ? Math.max(...numeros) : 0;
  return `PROD-${String(maximo + 1).padStart(2, '0')}`;
}

// Suma (delta positivo) o resta (delta negativo) unidades al stock de un producto por su id.
// El stock nunca baja de 0. Devuelve true si encontró el producto.
export function ajustarStockPorId(id, delta) {
  const lista = obtenerProductos();
  let encontrado = false;
  const actualizada = lista.map((p) => {
    if (p.id !== id) return p;
    encontrado = true;
    return { ...p, stock: Math.max(0, Number(p.stock) + delta) };
  });
  if (encontrado) guardarProductos(actualizada);
  return encontrado;
}

// Igual que ajustarStockPorId pero busca el producto por nombre (sin distinguir mayúsculas).
// Útil cuando solo se tiene el nombre (ej. ingresos de proveedor escritos a mano).
export function ajustarStockPorNombre(nombre, delta) {
  const lista = obtenerProductos();
  const objetivo = (nombre || '').trim().toLowerCase();
  let encontrado = false;
  const actualizada = lista.map((p) => {
    if (p.nombre.toLowerCase() !== objetivo) return p;
    encontrado = true;
    return { ...p, stock: Math.max(0, Number(p.stock) + delta) };
  });
  if (encontrado) guardarProductos(actualizada);
  return encontrado;
}