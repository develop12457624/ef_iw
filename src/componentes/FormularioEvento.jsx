import FormularioRegistro from './FormularioRegistro';
import { camposEvento } from '../utilidades/formularios';

export default function FormularioEvento({ evento, guardar, cancelar }) {
  return (
    <FormularioRegistro
      campos={camposEvento}
      valoresIniciales={evento}
      guardar={guardar}
      cancelar={cancelar}
      textoBoton={evento ? 'Guardar cambios' : 'Registrar evento'}
    />
  );
}
