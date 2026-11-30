import Encabezado from "./components/Encabezado";
import Pie from "./components/Pie";
// import Saludo from "./components/Saludo"; 
import TarjetaAprendiz from "./components/TarjetaAprendiz";
import Boton from "./components/Boton";
import Contador from "./components/Contador";
import InputEnVivo from "./components/InputEnVivo";
import FormularioRegistro from "./components/FormularioRegistro";


function App() {
  return (
  <div>
    <Encabezado />
    <TarjetaAprendiz nombre="Ana Torres" ficha="2650001" programa="Desarrollo de Software" />
    <TarjetaAprendiz nombre="Juan Perez" ficha="2650002" programa="Redes y Telecomunicaciones" />
    <TarjetaAprendiz nombre="Maria Gomez" ficha="2650003" programa="Analisis de Datos" />
   
   <Boton texto="Click aquí" />
   <Boton texto="Cancelar" />
   <Boton texto="Eliminar" />

   <Contador />
   <InputEnVivo />
   <FormularioRegistro />

    <Pie />
  </div>
  );
}
export default App;
