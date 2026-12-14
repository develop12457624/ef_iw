export const tiposEvento = ['Conferencia', 'Taller', 'Seminario'];
export const tiposParticipante = ['Estudiante', 'Docente'];

export const camposEvento = [
  { nombre: 'nombre', etiqueta: 'Nombre del evento', ancho: 'col-12' },
  { nombre: 'tipo', etiqueta: 'Tipo de evento', opciones: tiposEvento },
  { nombre: 'capacidad', etiqueta: 'Capacidad', tipo: 'number', minimo: 1 },
  { nombre: 'fecha', etiqueta: 'Fecha', tipo: 'date' },
  { nombre: 'hora', etiqueta: 'Hora', tipo: 'time' },
  { nombre: 'lugar', etiqueta: 'Lugar', ancho: 'col-12' },
  { nombre: 'descripcion', etiqueta: 'Descripción', tipo: 'textarea', ancho: 'col-12' },
];

export const camposParticipante = [
  { nombre: 'nombres', etiqueta: 'Nombres' },
  { nombre: 'apellidos', etiqueta: 'Apellidos' },
  { nombre: 'correo', etiqueta: 'Correo electrónico', tipo: 'email' },
  { nombre: 'codigo', etiqueta: 'Código universitario' },
  { nombre: 'tipo', etiqueta: 'Tipo de participante', opciones: tiposParticipante },
];

export function validarCampos(campos, valores) {
  const datos = {};
  const errores = {};

  for (const { nombre, etiqueta, tipo, minimo, opciones } of campos) {
    const valor = String(valores[nombre] ?? '').trim();
    datos[nombre] = valor;

    if (!valor) {
      errores[nombre] = 'Completa este campo.';
    } else if (opciones && !opciones.includes(valor)) {
      errores[nombre] = 'Selecciona una opción válida.';
    } else if (tipo === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor)) {
      errores[nombre] = 'Ingresa un correo electrónico válido.';
    } else if (tipo === 'number') {
      datos[nombre] = Number(valor);
      if (!Number.isSafeInteger(datos[nombre]) || datos[nombre] < minimo) {
        errores[nombre] = `${etiqueta} debe ser un número entero mayor o igual a ${minimo}.`;
      }
    }
  }

  return { datos, errores };
}
