import { useNavigate as usarNavegacion, useParams as usarParametros } from 'react-router-dom';
import Aviso from '../componentes/Aviso';
import FormularioEvento from '../componentes/FormularioEvento';
import { ServicioEventos, mensajeError } from '../servicios/api';
import usarConsulta from '../utilidades/usarConsulta';

const consultarEvento = (id) => id ? ServicioEventos.consultar(id) : Promise.resolve(null);

export default function PaginaFormularioEvento() {
  const { id } = usarParametros();
  const navegar = usarNavegacion();
  const { datos, error, cargando } = usarConsulta(consultarEvento, 'No se pudo cargar el evento.', id);

  async function guardar(evento) {
    try {
      if (id) await ServicioEventos.actualizar(id, evento);
      else await ServicioEventos.registrar(evento);

      navegar('/eventos', { state: { mensaje: id ? 'Evento actualizado.' : 'Evento registrado.' } });
    } catch (fallo) {
      throw new Error(mensajeError(fallo, 'No se pudo guardar el evento.'));
    }
  }

  return (
    <>
      <header className="encabezado-pagina"><h1>{id ? 'Editar evento' : 'Nuevo evento'}</h1></header>
      <Aviso>{error}</Aviso>
      {id && cargando && <p role="status">Cargando evento…</p>}
      {!error && (!id || (!cargando && datos)) && (
        <FormularioEvento key={id || 'nuevo'} evento={id ? datos : undefined} guardar={guardar} cancelar={() => navegar('/eventos')} />
      )}
    </>
  );
}
