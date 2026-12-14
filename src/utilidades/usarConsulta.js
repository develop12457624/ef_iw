import { useEffect as usarEfecto, useState as usarEstado } from 'react';

export default function usarConsulta(consultar, mensaje, parametro) {
  const [datos, cambiarDatos] = usarEstado(null);
  const [error, cambiarError] = usarEstado('');
  const [cargando, cambiarCarga] = usarEstado(true);

  usarEfecto(() => {
    let vigente = true;
    cambiarCarga(true);
    cambiarError('');

    consultar(parametro)
      .then((resultado) => {
        if (vigente) cambiarDatos(resultado);
      })
      .catch(() => {
        if (vigente) cambiarError(mensaje);
      })
      .finally(() => {
        if (vigente) cambiarCarga(false);
      });

    return () => { vigente = false; };
  }, [consultar, mensaje, parametro]);

  return { datos, cambiarDatos, error, cargando };
}
