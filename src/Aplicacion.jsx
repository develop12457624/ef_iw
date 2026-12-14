import { NavLink as EnlaceNavegacion, Navigate as Redireccion, Route as Ruta, Routes as Rutas } from 'react-router-dom';
import PaginaEventos from './paginas/PaginaEventos';
import PaginaFormularioEvento from './paginas/PaginaFormularioEvento';
import PaginaFormularioParticipante from './paginas/PaginaFormularioParticipante';
import PaginaInscritos from './paginas/PaginaInscritos';
import PaginaParticipantes from './paginas/PaginaParticipantes';

export default function Aplicacion() {
  return (
    <>
      <div className="barra">
        <div className="container contenedor-barra">
          <div className="identidad">
            <span>Universidad Continental</span>
            <strong>Gestión de Eventos Universitarios</strong>
          </div>
          <nav className="navegacion" aria-label="Navegación principal">
            <EnlaceNavegacion to="/eventos">Eventos</EnlaceNavegacion>
            <EnlaceNavegacion to="/participantes">Participantes</EnlaceNavegacion>
          </nav>
        </div>
      </div>
      <main className="container contenido">
        <Rutas>
          <Ruta path="/eventos" element={<PaginaEventos />} />
          <Ruta path="/eventos/nuevo" element={<PaginaFormularioEvento />} />
          <Ruta path="/eventos/:id/editar" element={<PaginaFormularioEvento />} />
          <Ruta path="/eventos/:id/inscritos" element={<PaginaInscritos />} />
          <Ruta path="/participantes" element={<PaginaParticipantes />} />
          <Ruta path="/participantes/nuevo" element={<PaginaFormularioParticipante />} />
          <Ruta path="*" element={<Redireccion to="/eventos" replace />} />
        </Rutas>
      </main>
    </>
  );
}
