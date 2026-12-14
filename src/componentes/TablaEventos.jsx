import { Link as Enlace } from 'react-router-dom';
import { formatearFecha } from '../utilidades/eventos';

export default function TablaEventos({ eventos, confirmarEliminacion, eliminando }) {
  return (
    <div className="table-responsive tabla-contenedor" tabIndex={0} role="region" aria-label="Tabla de eventos">
      <table className="table align-middle">
        <thead>
          <tr>
            <th scope="col">Evento</th>
            <th scope="col">Tipo</th>
            <th scope="col">Fecha y hora</th>
            <th scope="col">Lugar</th>
            <th scope="col">Capacidad</th>
            <th scope="col">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {eventos.map((evento) => (
            <tr key={evento.id}>
              <th scope="row" className="columna-evento">
                {evento.nombre}
                <div className="detalle-evento">{evento.descripcion}</div>
              </th>
              <td>{evento.tipo}</td>
              <td className="text-nowrap">{formatearFecha(evento.fecha)}<br />{evento.hora}</td>
              <td>{evento.lugar}</td>
              <td>{evento.capacidad}</td>
              <td>
                <div className="d-flex flex-wrap gap-2 acciones">
                  <Enlace className="btn btn-sm btn-outline-primary" to={`/eventos/${evento.id}/inscritos`}>Inscritos</Enlace>
                  <Enlace className="btn btn-sm btn-outline-secondary" to={`/eventos/${evento.id}/editar`}>Editar</Enlace>
                  <button className="btn btn-sm btn-outline-danger" disabled={eliminando} onClick={() => confirmarEliminacion(evento)}>Eliminar</button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
