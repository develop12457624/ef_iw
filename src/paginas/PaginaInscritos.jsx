import { useState as usarEstado } from 'react';
import { Link as Enlace, useParams as usarParametros } from 'react-router-dom';
import Aviso from '../componentes/Aviso';
import ListaParticipantes from '../componentes/ListaParticipantes';
import { ServicioEventos, ServicioParticipantes, ServicioInscripciones, mensajeError } from '../servicios/api';
import usarConsulta from '../utilidades/usarConsulta';

async function consultarInscritos(id) {
  const [evento, participantes, inscripciones] = await Promise.all([
    ServicioEventos.consultar(id),
    ServicioParticipantes.listar(),
    ServicioInscripciones.listar(id),
  ]);

  return { evento, participantes, inscripciones };
}

export default function PaginaInscritos() {
  const { id } = usarParametros();
  const { datos, cambiarDatos, error, cargando } = usarConsulta(consultarInscritos, 'No se pudieron cargar las inscripciones.', id);
  const [seleccion, cambiarSeleccion] = usarEstado('');
  const [guardando, cambiarGuardando] = usarEstado(false);
  const [confirmacion, cambiarConfirmacion] = usarEstado('');
  const [errorAccion, cambiarErrorAccion] = usarEstado('');

  async function inscribir(solicitud) {
    solicitud.preventDefault();
    if (guardando || !seleccion) return;

    const participante = datos.participantes.find(({ id: identificador }) => String(identificador) === seleccion);
    cambiarConfirmacion('');
    cambiarErrorAccion('');
    cambiarGuardando(true);

    try {
      const inscripcion = await ServicioInscripciones.registrarInscripcion({
        eventoId: datos.evento.id,
        participanteId: participante.id,
      });
      cambiarDatos((actuales) => ({ ...actuales, inscripciones: [...actuales.inscripciones, inscripcion] }));
      cambiarSeleccion('');
      cambiarConfirmacion('Participante inscrito.');
    } catch (fallo) {
      cambiarErrorAccion(mensajeError(fallo, 'No se pudo realizar la inscripción.'));
    } finally {
      cambiarGuardando(false);
    }
  }

  const inscritos = datos?.participantes.filter((participante) =>
    datos.inscripciones.some(({ participanteId }) => participanteId === participante.id),
  );

  return (
    <>
      <header className="encabezado-pagina">
        <h1>Inscritos en el evento</h1>
        <Enlace to="/eventos" className="btn btn-outline-secondary">Volver a eventos</Enlace>
      </header>
      <Aviso>{error}</Aviso>
      {cargando && <p role="status">Cargando inscripciones…</p>}
      {!cargando && !error && datos && (
        <>
          <div className="resumen-evento">
            <h2>{datos.evento.nombre}</h2>
            <p className="mb-0">Cupos disponibles <strong>{datos.evento.capacidad - datos.inscripciones.length} de {datos.evento.capacidad}</strong></p>
          </div>
          <Aviso tipo="success">{confirmacion}</Aviso>
          <Aviso>{errorAccion}</Aviso>
          <form className="panel inscripcion mb-4" onSubmit={inscribir}>
            <div>
              <label htmlFor="seleccion" className="form-label">Participante</label>
              <select id="seleccion" className="form-select" required value={seleccion} disabled={guardando} onChange={(evento) => cambiarSeleccion(evento.target.value)}>
                <option value="">Selecciona un participante</option>
                {datos.participantes.map(({ id, nombres, apellidos, codigo }) => (
                  <option key={id} value={id}>{nombres} {apellidos} ({codigo})</option>
                ))}
              </select>
            </div>
            <button className="btn btn-primary" type="submit" disabled={guardando || !datos.participantes.length}>
              {guardando ? 'Inscribiendo…' : 'Inscribir participante'}
            </button>
          </form>
          <ListaParticipantes participantes={inscritos} vacio="Este evento todavía no tiene participantes inscritos." />
        </>
      )}
    </>
  );
}
