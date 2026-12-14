import { render as renderizar, screen as pantalla, fireEvent as emitirEvento, within as dentroDe } from '@testing-library/react';
import usuario from '@testing-library/user-event';
import { MemoryRouter as EnrutadorMemoria } from 'react-router-dom';
import axios from 'axios';
import Aplicacion from '../src/Aplicacion';
import datosIniciales from '../datos-iniciales.json';

jest.mock('axios', () => {
  const biblioteca = jest.requireActual('axios');
  return {
    ...biblioteca,
    create: (opciones) => biblioteca.create({
      ...opciones,
      adapter: (configuracion) => biblioteca.defaults.adapter(configuracion),
    }),
  };
});

let registros;
let adaptador;

beforeEach(() => {
  registros = JSON.parse(JSON.stringify(datosIniciales));
  adaptador = jest.fn(async ({ url, method: metodo, data: cuerpo, params: parametros }) => {
    const [, recurso, id] = url.split('/');
    const datos = cuerpo ? JSON.parse(cuerpo) : undefined;
    const registro = registros[recurso].find((elemento) => String(elemento.id) === id);

    if (metodo === 'get') {
      if (parametros) return { data: registros[recurso].filter(({ eventoId }) => String(eventoId) === String(parametros.eventoId)) };
      return { data: id ? registro : registros[recurso].slice() };
    }

    if (metodo === 'post') {
      const nuevo = { ...datos, id: 99 };
      registros[recurso].push(nuevo);
      return { data: nuevo };
    }

    if (metodo === 'patch') {
      return { data: Object.assign(registro, datos) };
    }

    registros[recurso] = registros[recurso].filter((elemento) => elemento !== registro);
    return { status: 204 };
  });
  axios.defaults.adapter = adaptador;
});

afterEach(() => jest.restoreAllMocks());

function abrir(ruta = '/') {
  return renderizar(
    <EnrutadorMemoria initialEntries={[ruta]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Aplicacion />
    </EnrutadorMemoria>,
  );
}

test('muestra los eventos y busca por nombre y tipo sin distinguir tildes', async () => {
  abrir();
  expect(await pantalla.findByText('Accesibilidad en aplicaciones web')).toBeVisible();

  const persona = usuario.setup();
  const busqueda = pantalla.getByRole('searchbox', { name: 'Buscar por nombre o tipo' });
  await persona.type(busqueda, 'prototipado');
  expect(pantalla.getByText('Prototipado de interfaces')).toBeVisible();
  expect(pantalla.queryByText('Accesibilidad en aplicaciones web')).toBeNull();

  await persona.clear(busqueda);
  await persona.type(busqueda, 'conferencia');
  expect(pantalla.getByText('Accesibilidad en aplicaciones web')).toBeVisible();
  expect(pantalla.queryByText('Prototipado de interfaces')).toBeNull();

  await persona.type(busqueda, ' inexistente');
  expect(pantalla.getByText('No se encontraron eventos.')).toBeVisible();
});

test('marca los campos obligatorios y enfoca el primero', async () => {
  abrir('/eventos/nuevo');
  await usuario.click(pantalla.getByRole('button', { name: 'Registrar evento' }));
  expect(pantalla.getAllByText('Completa este campo.')).toHaveLength(7);
  expect(pantalla.getByLabelText('Nombre del evento')).toHaveFocus();
  expect(adaptador).not.toHaveBeenCalled();
});

test('registra un evento y vuelve a la lista', async () => {
  abrir('/eventos/nuevo');
  const persona = usuario.setup();

  await persona.type(pantalla.getByLabelText('Nombre del evento'), 'Taller de prototipos');
  await persona.selectOptions(pantalla.getByLabelText('Tipo de evento'), 'Taller');
  await persona.type(pantalla.getByLabelText('Capacidad'), '15');
  emitirEvento.change(pantalla.getByLabelText('Fecha'), { target: { value: '2027-05-17' } });
  emitirEvento.change(pantalla.getByLabelText('Hora'), { target: { value: '09:20' } });
  await persona.type(pantalla.getByLabelText('Lugar'), 'Laboratorio 203');
  await persona.type(pantalla.getByLabelText('Descripción'), 'Práctica de prototipado.');
  await persona.click(pantalla.getByRole('button', { name: 'Registrar evento' }));

  expect(await pantalla.findByText('Evento registrado.')).toBeVisible();
  expect(await pantalla.findByText('Taller de prototipos')).toBeVisible();
  expect(registros.eventos.at(-1)).toMatchObject({ capacidad: 15, hora: '09:20' });
});

test('actualiza un evento existente desde la tabla', async () => {
  abrir('/eventos');
  const persona = usuario.setup();
  const evento = await pantalla.findByRole('row', { name: /Accesibilidad en aplicaciones web/ });
  await persona.click(dentroDe(evento).getByRole('link', { name: 'Editar' }));
  const nombre = await pantalla.findByLabelText('Nombre del evento');
  expect(nombre).toHaveValue(datosIniciales.eventos[0].nombre);
  await persona.clear(nombre);
  await persona.type(nombre, 'Accesibilidad para todos');
  await persona.click(pantalla.getByRole('button', { name: 'Guardar cambios' }));

  expect(await pantalla.findByText('Evento actualizado.')).toBeVisible();
  expect(await pantalla.findByText('Accesibilidad para todos')).toBeVisible();
});

test('cancela y luego confirma la eliminación', async () => {
  const confirmar = jest.spyOn(window, 'confirm').mockReturnValueOnce(false).mockReturnValueOnce(true);
  abrir('/eventos');
  const fila = await pantalla.findByRole('row', { name: /Prototipado de interfaces/ });
  const boton = dentroDe(fila).getByRole('button', { name: 'Eliminar' });

  await usuario.click(boton);
  expect(fila).toBeVisible();
  await usuario.click(boton);
  expect(confirmar).toHaveBeenCalledWith(expect.stringContaining('Prototipado de interfaces'));
  expect(await pantalla.findByText('Evento eliminado.')).toBeVisible();
  expect(pantalla.queryByText('Prototipado de interfaces')).toBeNull();
});

test('valida el correo y registra al participante desde el formulario', async () => {
  abrir('/participantes/nuevo');
  const persona = usuario.setup();
  await persona.type(pantalla.getByLabelText('Nombres'), 'Ana María');
  await persona.type(pantalla.getByLabelText('Apellidos'), 'Salas Cueva');
  const correo = pantalla.getByLabelText('Correo electrónico');
  await persona.type(correo, 'ana');
  await persona.type(pantalla.getByLabelText('Código universitario'), '20262019');
  await persona.selectOptions(pantalla.getByLabelText('Tipo de participante'), 'Estudiante');
  await persona.click(pantalla.getByRole('button', { name: 'Registrar participante' }));

  expect(pantalla.getByText('Ingresa un correo electrónico válido.')).toBeVisible();
  await persona.type(correo, '@example.edu.pe');
  await persona.click(pantalla.getByRole('button', { name: 'Registrar participante' }));

  expect(await pantalla.findByText('Participante registrado.')).toBeVisible();
  expect(await pantalla.findByText('Ana María Salas Cueva')).toBeVisible();
});

test('consulta inscritos e inscribe a un participante, actualizando los cupos', async () => {
  abrir('/eventos/1/inscritos');
  expect(await pantalla.findByText('Lucía Fernanda Quispe Rojas')).toBeVisible();
  expect(pantalla.queryByText('Valeria Noemí Huamán Soto')).toBeNull();

  await usuario.selectOptions(pantalla.getByLabelText('Participante'), '3');
  await usuario.click(pantalla.getByRole('button', { name: 'Inscribir participante' }));
  expect(await pantalla.findByText('Participante inscrito.')).toBeVisible();
  expect(pantalla.getByText('Valeria Noemí Huamán Soto')).toBeVisible();
  expect(pantalla.getByText('77 de 80')).toBeVisible();
});

test('muestra el error al fallar la carga de eventos', async () => {
  adaptador.mockRejectedValueOnce(new Error('Sin conexión'));
  abrir('/eventos');
  expect(await pantalla.findByRole('alert')).toHaveTextContent('No se pudieron cargar los eventos.');
});

test('muestra el rechazo por duplicado sin cambiar los inscritos', async () => {
  abrir('/eventos/1/inscritos');
  await pantalla.findByText('Lucía Fernanda Quispe Rojas');
  adaptador.mockRejectedValueOnce({ response: { data: { mensaje: 'El participante ya está inscrito en este evento.' } } });
  await usuario.selectOptions(pantalla.getByLabelText('Participante'), '1');
  await usuario.click(pantalla.getByRole('button', { name: 'Inscribir participante' }));

  expect(await pantalla.findByRole('alert')).toHaveTextContent('El participante ya está inscrito en este evento.');
  expect(pantalla.getByText('78 de 80')).toBeVisible();
});
