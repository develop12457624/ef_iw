import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

export const ServicioEventos = {
  listar: async () => (await api.get('/eventos')).data,
  consultar: async (id) => (await api.get(`/eventos/${id}`)).data,
  registrar: async (evento) => (await api.post('/eventos', evento)).data,
  actualizar: async (id, evento) => (await api.patch(`/eventos/${id}`, evento)).data,
  eliminar: async (id) => api.delete(`/eventos/${id}`),
};

export const ServicioParticipantes = {
  listar: async () => (await api.get('/participantes')).data,
  registrar: async (participante) => (await api.post('/participantes', participante)).data,
};

export const ServicioInscripciones = {
  listar: async (eventoId) => (await api.get('/inscripciones', { params: { eventoId } })).data,
  registrarInscripcion: async (inscripcion) => (await api.post('/inscripciones', inscripcion)).data,
};

export function mensajeError(error, alternativa) {
  return error.response?.data?.mensaje || alternativa;
}
