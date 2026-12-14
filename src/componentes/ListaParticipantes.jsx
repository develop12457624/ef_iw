export default function ListaParticipantes({ participantes, vacio }) {
  if (!participantes.length) return <p className="estado-vacio">{vacio}</p>;

  return (
    <div className="table-responsive tabla-contenedor" tabIndex={0} role="region" aria-label="Tabla de participantes">
      <table className="table align-middle">
        <thead>
          <tr>
            <th scope="col">Nombre completo</th>
            <th scope="col">Correo electrónico</th>
            <th scope="col">Código universitario</th>
            <th scope="col">Tipo</th>
          </tr>
        </thead>
        <tbody>
          {participantes.map(({ id, nombres, apellidos, correo, codigo, tipo }) => (
            <tr key={id}>
              <th scope="row">{nombres} {apellidos}</th>
              <td>{correo}</td>
              <td>{codigo}</td>
              <td>{tipo}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
