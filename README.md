# Gestión de Eventos Universitarios

Aplicación del curso de Ingeniería Web de la Universidad Continental. Permite administrar eventos académicos, registrar participantes y consultar las inscripciones de cada evento.

## Instalación y ejecución

Requisitos: Node.js 20.19 o superior, npm y Git.

```bash
npm ci
npm run dev
```

Abrir http://127.0.0.1:5173. El comando inicia también la API en el puerto 3001. En el primer inicio, el servidor crea `datos.json` a partir de `datos-iniciales.json`. Los cambios se guardan en ese archivo.

```bash
npm run build
npm test
npm run test:cobertura
```

La cobertura se puede consultar en `coverage/index.html`. Las pruebas HTTP trabajan con una copia temporal de los datos.

