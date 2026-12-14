const { copyFileSync, existsSync } = require('node:fs');
const { join } = require('node:path');
const { randomUUID } = require('node:crypto');
const jsonServer = require('json-server');

function crearServidor(archivo) {
  if (!existsSync(archivo)) {
    copyFileSync(join(__dirname, 'datos-iniciales.json'), archivo);
  }

  const servidor = jsonServer.create();
  const rutas = jsonServer.router(archivo);
  const base = rutas.db;

  servidor.use(jsonServer.defaults({ logger: false }));
  servidor.use(jsonServer.bodyParser);

  servidor.post('/inscripciones', (solicitud, respuesta) => {
    const { eventoId, participanteId } = solicitud.body;
    const evento = base.get('eventos').find({ id: eventoId }).value();
    const participante = base.get('participantes').find({ id: participanteId }).value();

    if (!evento || !participante) {
      return respuesta.status(404).json({ mensaje: 'El evento o el participante ya no está disponible.' });
    }

    const inscritos = base.get('inscripciones').filter({ eventoId }).value();
    if (inscritos.some((inscripcion) => inscripcion.participanteId === participanteId)) {
      return respuesta.status(409).json({ mensaje: 'El participante ya está inscrito en este evento.' });
    }

    if (inscritos.length >= evento.capacidad) {
      return respuesta.status(409).json({ mensaje: 'El evento alcanzó su capacidad máxima.' });
    }

    const inscripcion = { id: randomUUID(), eventoId, participanteId };
    base.get('inscripciones').push(inscripcion).write();
    return respuesta.status(201).json(inscripcion);
  });

  servidor.patch('/eventos/:id', (solicitud, respuesta, continuar) => {
    const evento = base.get('eventos').find((registro) => String(registro.id) === solicitud.params.id).value();
    const { capacidad } = solicitud.body;
    if (evento && capacidad !== undefined) {
      const cantidad = base.get('inscripciones').filter({ eventoId: evento.id }).size().value();
      if (capacidad < cantidad) {
        return respuesta.status(409).json({ mensaje: 'La capacidad no puede ser menor que el número de inscritos.' });
      }
    }
    return continuar();
  });

  servidor.delete('/eventos/:id', (solicitud, respuesta) => {
    const { id } = solicitud.params;
    const estado = base.getState();
    const evento = estado.eventos.find((registro) => String(registro.id) === id);
    if (!evento) {
      return respuesta.status(404).json({ mensaje: 'El evento ya no está disponible.' });
    }

    base.setState({
      ...estado,
      eventos: estado.eventos.filter((registro) => registro.id !== evento.id),
      inscripciones: estado.inscripciones.filter((registro) => registro.eventoId !== evento.id),
    }).write();

    return respuesta.sendStatus(204);
  });

  servidor.use(rutas);
  return servidor;
}

if (require.main === module) {
  crearServidor(join(__dirname, 'datos.json')).listen(3001, '127.0.0.1', () => {
    console.log('API disponible en http://127.0.0.1:3001');
  });
}

module.exports = { crearServidor };
