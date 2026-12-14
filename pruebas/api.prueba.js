import axios from 'axios';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { crearServidor } from '../servidor.cjs';

let carpeta;
let archivo;
let escucha;
let cliente;

beforeEach(async () => {
  carpeta = mkdtempSync(join(tmpdir(), 'eventos-prueba-'));
  archivo = join(carpeta, 'datos.json');
  await new Promise((resolver, rechazar) => {
    escucha = crearServidor(archivo).listen(0, '127.0.0.1', resolver);
    escucha.once('error', rechazar);
  });
  cliente = axios.create({ baseURL: `http://127.0.0.1:${escucha.address().port}`, proxy: false });
});

afterEach(async () => {
  await new Promise((resolver) => {
    escucha.close(resolver);
    escucha.closeAllConnections();
  });
  rmSync(carpeta, { recursive: true, force: true });
});

test('persiste las operaciones de eventos, participantes e inscripciones y elimina las relaciones', async () => {
  const { data: evento } = await cliente.post('/eventos', {
    nombre: 'Seminario de redes', descripcion: 'Fundamentos de redes', fecha: '2027-05-15',
    hora: '09:00', lugar: 'Laboratorio 204', tipo: 'Seminario', capacidad: 10,
  });
  const { data: participante } = await cliente.post('/participantes', {
    nombres: 'Ana', apellidos: 'Salas', correo: 'ana@example.edu.pe', codigo: '20261999', tipo: 'Estudiante',
  });
  const { data: inscripcion } = await cliente.post('/inscripciones', { eventoId: evento.id, participanteId: participante.id });
  const inscritos = await cliente.get('/inscripciones', { params: { eventoId: evento.id } });
  expect(inscritos.data).toEqual([inscripcion]);
  expect((await cliente.patch(`/eventos/${evento.id}`, { nombre: 'Seminario de redes locales' })).data.nombre).toBe('Seminario de redes locales');

  const guardado = JSON.parse(readFileSync(archivo, 'utf8'));
  expect(guardado.eventos.at(-1).nombre).toBe('Seminario de redes locales');
  expect(guardado.participantes).toContainEqual(participante);
  expect(guardado.inscripciones).toContainEqual(inscripcion);

  await expect(cliente.delete(`/eventos/${evento.id}`)).resolves.toMatchObject({ status: 204 });
  expect((await cliente.get('/inscripciones', { params: { eventoId: evento.id } })).data).toEqual([]);
  await expect(cliente.get(`/eventos/${evento.id}`)).rejects.toMatchObject({ response: { status: 404 } });
  await expect(cliente.delete(`/eventos/${evento.id}`)).rejects.toMatchObject({ response: { status: 404 } });
});

test('rechaza duplicados e inscripciones con referencias inexistentes', async () => {
  await expect(cliente.post('/inscripciones', { eventoId: 1, participanteId: 1 })).rejects.toMatchObject({
    response: { status: 409, data: { mensaje: expect.stringContaining('ya está inscrito') } },
  });

  await expect(cliente.post('/inscripciones', { eventoId: 1, participanteId: 999 })).rejects.toMatchObject({
    response: { status: 404 },
  });
});

test('acepta solo una solicitud concurrente por el último cupo e impide reducir la capacidad ocupada', async () => {
  await cliente.patch('/eventos/2', { capacidad: 2 });
  const respuestas = await Promise.all([1, 2].map((participanteId) => cliente.post('/inscripciones', {
    eventoId: 2, participanteId,
  }, { validateStatus: () => true })));

  expect(respuestas.map(({ status: estado }) => estado).sort()).toEqual([201, 409]);
  expect(respuestas.find(({ status: estado }) => estado === 409).data.mensaje).toMatch(/capacidad máxima/);
  await expect(cliente.patch('/eventos/2', { capacidad: 1 })).rejects.toMatchObject({
    response: { status: 409, data: { mensaje: expect.stringContaining('número de inscritos') } },
  });
});
