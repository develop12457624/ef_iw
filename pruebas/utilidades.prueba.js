import { camposEvento, camposParticipante, validarCampos } from '../src/utilidades/formularios';
import { filtrarEventos, formatearFecha } from '../src/utilidades/eventos';

test('rechaza espacios, un tipo inválido y capacidades no enteras o menores a uno', () => {
  for (const capacidad of ['2.5', '0', '-1', '999999999999999999']) {
    const { errores } = validarCampos(camposEvento, { nombre: '  ', capacidad, tipo: 'Otro' });
    expect(errores).toMatchObject({
      nombre: 'Completa este campo.',
      tipo: 'Selecciona una opción válida.',
      capacidad: expect.stringContaining('número entero'),
    });
  }
});

test('normaliza espacios y conserva los ceros iniciales del código', () => {
  const { datos, errores } = validarCampos(camposParticipante, {
    nombres: ' Ana ', apellidos: ' Salas ', correo: 'ana@example.edu.pe', codigo: ' 0123 ', tipo: 'Docente',
  });
  expect(datos).toMatchObject({ nombres: 'Ana', apellidos: 'Salas', codigo: '0123' });
  expect(errores).toEqual({});
});

test('busca por tipo o nombre con tildes y presenta la fecha sin conversión horaria', () => {
  const evento = { nombre: 'Introducción a la investigación', tipo: 'Seminario' };
  expect(filtrarEventos([evento], ' INTRODUCCION ')).toEqual([evento]);
  expect(filtrarEventos([evento], 'SEMINARIO')).toEqual([evento]);
  expect(formatearFecha('2027-04-14')).toBe('14/04/2027');
});
