function normalizar(valor) {
  return valor.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
}

export function filtrarEventos(eventos, consulta) {
  const termino = normalizar(consulta.trim());
  return eventos.filter(({ nombre, tipo }) =>
    normalizar(nombre).includes(termino) || normalizar(tipo).includes(termino),
  );
}

export function formatearFecha(fecha) {
  return fecha.split('-').reverse().join('/');
}
