import { createRoot as crearRaiz } from 'react-dom/client';
import { BrowserRouter as Enrutador } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import './estilos/aplicacion.css';
import Aplicacion from './Aplicacion';

crearRaiz(document.getElementById('raiz')).render(
  <Enrutador future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
    <Aplicacion />
  </Enrutador>,
);
