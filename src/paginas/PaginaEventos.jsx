import { useState as usarEstado } from 'react';
import { Link as Enlace, useLocation as usarUbicacion } from 'react-router-dom';
import Aviso from '../componentes/Aviso';
import TablaEventos from '../componentes/TablaEventos';
import { ServicioEventos, mensajeError } from '../servicios/api';
import { filtrarEventos } from '../utilidades/eventos';
import usarConsulta from '../utilidades/usarConsulta';

export default function PaginaEventos() {
  const { state: estado } = usarUbicacion();
  const { datos, cambiarDatos, error, cargando } = usarConsulta(ServicioEventos.listar, 'No se pudieron cargar los eventos.');
  const [consulta, cambiarConsulta] = usarEstado('');
  const [confirmacion, cambiarConfirmacion] = usarEstado(estado?.mensaje || '');
  const [errorAccion, cambiarErrorAccion] = usarEstado('');
  const [eliminando, cambiarEliminando] = usarEstado(false);
  const eventos = filtrarEventos(datos ?? [], consulta);

  async function confirmarEliminacion(evento) {
    if (eliminando || !window.confirm(`¿Eliminar «${evento.nombre}» y sus inscripciones?`)) return;

    cambiarEliminando(true);
    cambiarErrorAccion('');
    cambiarConfirmacion('');
    try {
      await ServicioEventos.eliminar(evento.id);
      cambiarDatos((registros) => registros.filter(({ id }) => id !== evento.id));
      cambiarConfirmacion('Evento eliminado.');
    } catch (fallo) {
      cambiarErrorAccion(mensajeError(fallo, 'No se pudo eliminar el evento.'));
    } finally {
      cambiarEliminando(false);
    }
  }

  return (
    <>
      <header className="encabezado-pagina">
        <h1>Eventos académicos</h1>
        <Enlace to="/eventos/nuevo" className="btn btn-primary">Nuevo evento</Enlace>
      </header>
      <Aviso tipo="success">{confirmacion}</Aviso>
      <Aviso>{error || errorAccion}</Aviso>
      <div className="busqueda">
        <label className="form-label" htmlFor="buscar">Buscar por nombre o tipo</label>
        <input id="buscar" type="search" className="form-control" value={consulta} onChange={(evento) => cambiarConsulta(evento.target.value)} />
      </div>
      {cargando && <p role="status">Cargando eventos…</p>}
      {!cargando && !error && (eventos.length ? (
        <TablaEventos eventos={eventos} confirmarEliminacion={confirmarEliminacion} eliminando={eliminando} />
      ) : (
        <p className="estado-vacio">{consulta.trim() ? 'No se encontraron eventos.' : 'Todavía no hay eventos registrados.'}</p>
      ))}
    </>
  );
}
