import SidebarEmpleado from '../components/common/SidebarEmpleado';
import './empleado.css';
import SidebarAdmin from '../components/common/SidebarAdmin';

function PedidosEmpleadoPage({ rol = 'empleado' }) {
  return (
    <>
      {rol === 'admin' ? <SidebarAdmin activa="pedidos" /> : <SidebarEmpleado activa="pedidos" />}

      <div className="panel-layout">
        <main className="contenido-panel">
          <div className="encabezado-contenido">
            <div>
              <p className="eyebrow">Área operativa</p>
              <h1>Pedidos</h1>
              <p className="descripcion">Seguimiento y estado de pedidos de KeyluPets.</p>
            </div>
          </div>
        </main>
      </div>
    </>
  );
}

export default PedidosEmpleadoPage;