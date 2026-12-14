import { useState as usarEstado, useId as usarId } from 'react';
import { validarCampos } from '../utilidades/formularios';
import Aviso from './Aviso';

export default function FormularioRegistro({ campos, valoresIniciales = {}, guardar, textoBoton, cancelar }) {
  const prefijo = usarId();
  const [valores, cambiarValores] = usarEstado(valoresIniciales);
  const [errores, cambiarErrores] = usarEstado({});
  const [mensaje, cambiarMensaje] = usarEstado('');
  const [guardando, cambiarGuardando] = usarEstado(false);

  async function enviar(evento) {
    evento.preventDefault();
    if (guardando) return;

    const { datos, errores: erroresEncontrados } = validarCampos(campos, valores);
    cambiarErrores(erroresEncontrados);
    cambiarMensaje('');

    const primerError = Object.keys(erroresEncontrados)[0];
    if (primerError) {
      document.getElementById(`${prefijo}-${primerError}`)?.focus();
      return;
    }

    cambiarGuardando(true);
    try {
      await guardar(datos);
    } catch (error) {
      cambiarMensaje(error.message);
    } finally {
      cambiarGuardando(false);
    }
  }

  return (
    <form className="panel formulario" onSubmit={enviar} noValidate>
      <Aviso>{mensaje}</Aviso>
      <fieldset disabled={guardando}>
        <div className="row g-3">
          {campos.map(({ nombre, etiqueta, tipo = 'text', minimo, opciones, ancho = 'col-12 col-sm-6' }) => {
            const id = `${prefijo}-${nombre}`;
            const error = errores[nombre];
            const atributos = {
              id,
              name: nombre,
              value: valores[nombre] ?? '',
              required: true,
              'aria-invalid': !!error,
              'aria-describedby': error ? `${id}-error` : undefined,
              onChange: (evento) => {
                cambiarValores({ ...valores, [nombre]: evento.target.value });
                cambiarErrores({ ...errores, [nombre]: undefined });
              },
            };

            return (
              <div key={nombre} className={ancho}>
                <label htmlFor={id} className="form-label">{etiqueta}</label>
                {opciones ? (
                  <select {...atributos} className={`form-select${error ? ' is-invalid' : ''}`}>
                    <option value="">Selecciona una opción</option>
                    {opciones.map((opcion) => <option key={opcion}>{opcion}</option>)}
                  </select>
                ) : tipo === 'textarea' ? (
                  <textarea {...atributos} rows="3" className={`form-control${error ? ' is-invalid' : ''}`} />
                ) : (
                  <input {...atributos} type={tipo} min={minimo} className={`form-control${error ? ' is-invalid' : ''}`} />
                )}
                {error && <div className="invalid-feedback" id={`${id}-error`}>{error}</div>}
              </div>
            );
          })}
        </div>
        <div className="d-flex flex-wrap gap-2 mt-4">
          <button className="btn btn-primary" type="submit">{guardando ? 'Guardando…' : textoBoton}</button>
          <button className="btn btn-outline-secondary" type="button" onClick={cancelar}>Cancelar</button>
        </div>
      </fieldset>
    </form>
  );
}
