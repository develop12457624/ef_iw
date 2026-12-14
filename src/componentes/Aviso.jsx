export default function Aviso({ tipo = 'danger', children: mensaje }) {
  if (!mensaje) return null;

  return (
    <div className={`alert alert-${tipo}`} role={tipo === 'danger' ? 'alert' : 'status'}>
      {mensaje}
    </div>
  );
}
