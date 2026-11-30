import { useState } from 'react';
import ProductoCard from '../components/common/ProductoCard';

const PRODUCTOS_INICIALES = [
  {
    id: 'comida',
    nombre: 'Alimento para gato',
    categoria: 'Comida',
    descripcion: 'Nutrición completa para mantenerlo activo.',
    precio: '$18.500',
    imagen: '/alimento-gato.jpg',
    alt: 'Alimento para gato',
  },
  {
    id: 'comida-perro',
    nombre: 'Alimento para perro',
    categoria: 'Comida',
    descripcion: 'Comida balanceada para perros adultos.',
    precio: '$24.900',
    imagen: '/alimento-perro.jpg',
    alt: 'Alimento para perro',
  },
  {
    id: 'accesorios',
    nombre: 'Collar para gato',
    categoria: 'Accesorios',
    descripcion: 'Diseño cómodo y resistente para diario.',
    precio: '$12.300',
    imagen: '/comida-gato.jpg',
    alt: 'Collar para gato',
  },
  {
    id: 'juguetes',
    nombre: 'Pelota interactiva',
    categoria: 'Juguetes',
    descripcion: 'Ideal para actividad y entretenimiento.',
    precio: '$9.800',
    imagen: '/snacks-perro.jpeg',
    alt: 'Juguete para perro',
  },
  {
    id: 'salud',
    nombre: 'Vitamina para mascota',
    categoria: 'Salud',
    descripcion: 'Complemento para bienestar y energía.',
    precio: '$15.700',
    imagen: '/alimento-gato.jpg',
    alt: 'Suplemento para salud de mascota',
  },
  {
    id: 'accesorios-2',
    nombre: 'Cama para perro',
    categoria: 'Accesorios',
    descripcion: 'Confort para descanso y relajación.',
    precio: '$32.400',
    imagen: '/alimento-perro.jpg',
    alt: 'Cama para perro',
  },
];

const CATEGORIAS = ['Todo', 'Comida', 'Accesorios', 'Juguetes', 'Salud'];

function CatalogoEmpleadoPage() {
  const [busqueda, setBusqueda] = useState('');
  const [categoriaActiva, setCategoriaActiva] = useState('Todo');
  const [menuAbierto, setMenuAbierto] = useState(false);

  const productosFiltrados = PRODUCTOS_INICIALES.filter((item) => {
    const coincideCategoria =
      categoriaActiva === 'Todo' || item.categoria === categoriaActiva;
    const coincideTexto = item.nombre
      .toLowerCase()
      .includes(busqueda.toLowerCase());
    return coincideCategoria && coincideTexto;
  });

  return (
    <>
      <header className="barra-superior">
        <a href="#catalogo" className="marca" aria-label="Inicio del catálogo">
          <img
            src="/Icon_Huella.png"
            alt="Logo de KeyluPets"
            width="40"
            height="40"
          />
          <span>KeyluPets</span>
        </a>

        <form
          className="buscador-productos"
          id="buscador-productos"
          role="search"
          onSubmit={(e) => e.preventDefault()}
        >
          <label className="visualmente-oculto" htmlFor="buscar-productos">
            Buscar productos
          </label>
          <input
            type="search"
            id="buscar-productos"
            placeholder="Buscar productos..."
            autoComplete="off"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
          <button type="submit" aria-label="Buscar productos">
            <i className="bi bi-search" aria-hidden={true}></i>
          </button>
        </form>

        <button
          type="button"
          className="boton-perfil"
          id="abrir-menu"
          aria-label="Abrir menú de perfil"
          aria-expanded={menuAbierto}
          aria-controls="menu-perfil"
          onClick={() => setMenuAbierto(true)}
        >
          <i className="bi bi-person-circle" aria-hidden={true}></i>
          <span>Empleado</span>
        </button>
      </header>

      <aside
        className={`menu-perfil ${menuAbierto ? 'abierto' : ''}`}
        id="menu-perfil"
        aria-label="Menú de perfil"
      >
        <div className="menu-perfil-header">
          <div>
            <p className="eyebrow">Sesión de empleado</p>
            <h2>Empleado</h2>
          </div>
          <button
            type="button"
            className="cerrar-menu"
            id="cerrar-menu"
            aria-label="Cerrar menú de perfil"
            onClick={() => setMenuAbierto(false)}
          >
            <i className="bi bi-x-lg" aria-hidden={true}></i>
          </button>
        </div>
        <nav className="navegacion-usuario" aria-label="Navegación del empleado">
          <a href="#panel">
            <i className="bi bi-grid-1x2" aria-hidden={true}></i>Panel de trabajo
          </a>
          <a href="#inventario">
            <i className="bi bi-box-seam" aria-hidden={true}></i>Inventario
          </a>
          <a href="#pedidos">
            <i className="bi bi-bag-check" aria-hidden={true}></i>Pedidos
          </a>
          <a href="#login" className="boton-salir">
            <i className="bi bi-box-arrow-right" aria-hidden={true}></i>Cerrar sesión
          </a>
        </nav>
      </aside>

      {menuAbierto && (
        <button
          type="button"
          className="capa-menu"
          id="capa-menu"
          aria-label="Cerrar menú de perfil"
          onClick={() => setMenuAbierto(false)}
        ></button>
      )}

      <nav className="categorias-usuario" aria-label="Categorías del catálogo">
        {CATEGORIAS.map((cat) => (
          <button
            key={cat}
            type="button"
            className={categoriaActiva === cat ? 'activo' : ''}
            onClick={() => setCategoriaActiva(cat)}
          >
            {cat}
          </button>
        ))}
      </nav>

      <main>
        <section className="hero-usuario" id="catalogo">
          <div>
            <p className="eyebrow">Catálogo del empleado</p>
            <h1>Consulta y registra pedidos</h1>
            <p>Revisa los productos disponibles y da seguimiento a la operación diaria.</p>
          </div>
          <a href="#panel" className="boton-hero">
            Ir al panel <i className="bi bi-arrow-right" aria-hidden={true}></i>
          </a>
        </section>

        <section
          className="catalogo-seccion"
          id="productos"
          aria-labelledby="titulo-productos"
        >
          <div className="seccion-encabezado">
            <div>
              <p className="eyebrow">Disponible en tienda</p>
              <h2 id="titulo-productos">Productos del catálogo</h2>
            </div>
          </div>

          <div className="productos-grid row row-cols-1 row-cols-sm-2 row-cols-lg-3 g-4">
            {productosFiltrados.map((producto) => (
              <ProductoCard key={producto.id} producto={producto} />
            ))}
          </div>
        </section>
      </main>
    </>
  );
}

export default CatalogoEmpleadoPage;