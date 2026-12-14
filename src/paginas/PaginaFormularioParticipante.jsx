import { useNavigate as usarNavegacion } from 'react-router-dom';
import FormularioRegistro from '../componentes/FormularioRegistro';
import { ServicioParticipantes, mensajeError } from '../servicios/api';
import { camposParticipante } from '../utilidades/formularios';

export default function PaginaFormularioParticipante() {
  const navegar = usarNavegacion();

  async function guardar(participante) {
    try {
      await ServicioParticipantes.registrar(participante);
      navegar('/participantes', { state: { mensaje: 'Participante registrado.' } });
    } catch (fallo) {
      throw new Error(mensajeError(fallo, 'No se pudo registrar el participante.'));
    }
  }

  return (
    <>
      <header className="encabezado-pagina"><h1>Nuevo participante</h1></header>
      <FormularioRegistro
        campos={camposParticipante}
        guardar={guardar}
        cancelar={() => navegar('/participantes')}
        textoBoton="Registrar participante"
      />
    </>
  );
}
