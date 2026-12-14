import { Link as Enlace, useLocation as usarUbicacion } from 'react-router-dom';
import Aviso from '../componentes/Aviso';
import ListaParticipantes from '../componentes/ListaParticipantes';
import { ServicioParticipantes } from '../servicios/api';
import usarConsulta from '../utilidades/usarConsulta';

export default function PaginaParticipantes() {
  const { state: estado } = usarUbicacion();
  const { datos, error, cargando } = usarConsulta(ServicioParticipantes.listar, 'No se pudieron cargar los participantes.');

  return (
    <>
      <header className="encabezado-pagina">
        <h1>Participantes</h1>
        <Enlace to="/participantes/nuevo" className="btn btn-primary">Nuevo participante</Enlace>
      </header>
      <Aviso tipo="success">{estado?.mensaje}</Aviso>
      <Aviso>{error}</Aviso>
      {cargando && <p role="status">Cargando participantes…</p>}
      {!cargando && !error && <ListaParticipantes participantes={datos ?? []} vacio="Todavía no hay participantes registrados." />}
    </>
  );
}
