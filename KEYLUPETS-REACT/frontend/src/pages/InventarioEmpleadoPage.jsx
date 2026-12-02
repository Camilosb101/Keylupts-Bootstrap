import SidebarEmpleado from '../components/common/SidebarEmpleado';
// Importaciion para reutilizar el codigo y el inventario para admin y emplead.
import SidebarAdmin from '../components/common/SidebarAdmin';

import './empleado.css';



function InventarioEmpleadoPage({ rol = 'empleado' }) {
  return (
    <>
      {rol === 'admin' ? <SidebarAdmin activa="inventario" /> : <SidebarEmpleado activa="inventario" />}

      <div className="panel-layout">
        <main className="contenido-panel">
          <div className="encabezado-contenido">
            <div>
              <p className="eyebrow">Área operativa</p>
              <h1>Inventario</h1>
              <p className="descripcion">Consulta y control de existencias de KeyluPets.</p>
            </div>
          </div>
        </main>
      </div>
    </>
  );
}

export default InventarioEmpleadoPage;