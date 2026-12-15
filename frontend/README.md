# FerreSys · Frontend (React)

> Este archivo documenta cómo está armada la aplicación de React: componentes, estado, props y conexión con la API.
> **Para instalar y ejecutar el proyecto completo (frontend + backend), seguí el [README principal](../README.md).**

Aplicación web para administrar una ferretería, hecha con **React + Vite**. Es la evolución del sitio en HTML, CSS y JavaScript puros: mantiene la misma experiencia y estética, pero organizada en componentes, con estado y datos externos.

## Datos del proyecto

| | |
|---|---|
| **Integrantes** | Agustin Purino|
| **Repositorio** | https://github.com/AgusPurino230306/prog4-proyecto-ferresys-final |
| **Prototipo de Figma** | https://www.figma.com/make/pZT1V9jL7ZSubWLf1kw29h/Prototipo-de-sitio-web |

## Descripción

FerreSys ayuda a la encargada o al cajero de una ferretería de barrio a vender rápido, controlar el stock y no quedarse sin artículos. Tiene una pantalla de inicio de mostrador y 12 pantallas más:

| Grupo | Pantallas |
|---|---|
| Inicio | Panel de control |
| Ventas | Punto de venta (con carrito y ticket imprimible), Devoluciones y anulaciones, Facturación, Presupuestos, Libreta de fiados |
| Stock | Inventario (con búsqueda y filtro), Alertas de stock, Aumento masivo de precios, Nuevo producto (formulario con validación) |
| Administración | Cierre de caja, Empleados |

## Cómo ejecutarlo

Ver el [README principal](../README.md): primero se enciende el backend y después, en otra terminal, el frontend.

```bash
cd frontend
npm install
npm run dev        # modo desarrollo: abrí la URL que muestra la terminal
npm run build      # versión de producción en la carpeta dist/
```

## Árbol de componentes

```mermaid
graph TD
  App --> Barra --> BotonTema
  App --> MenuCompleto
  App --> Inicio
  Inicio --> EtiquetaPrecio --> ImagenProducto
  Inicio --> Cajonera
  App --> Cargable
  App --> Panel --> TarjetaKpi
  App --> Inventario
  Inventario --> Buscador
  Inventario --> Filtros
  Inventario --> TablaDatos
  Inventario --> Etiqueta
  Inventario --> ImagenProducto
  App --> NuevoProducto --> CampoFormulario
  App --> PuntoDeVenta
  PuntoDeVenta --> Buscador
  PuntoDeVenta --> Filtros
  PuntoDeVenta --> ImagenProducto
  PuntoDeVenta --> Ticket
  App --> Devoluciones
  Devoluciones --> TarjetaVenta --> Etiqueta
  TarjetaVenta --> Confirmar
  Devoluciones --> Ticket
  App --> AumentoPrecios
  AumentoPrecios --> CampoFormulario
  AumentoPrecios --> TablaDatos
  AumentoPrecios --> Confirmar
  App --> Alertas
  Alertas --> BarraProgreso
  App --> Facturacion
  Facturacion --> TarjetaKpi
  Facturacion --> TablaDatos
  App --> Presupuestos
  Presupuestos --> TablaDatos
  App --> Fiados
  Fiados --> BarraProgreso
  App --> Cierre
  Cierre --> TablaDatos
  App --> Empleados
  Empleados --> TablaDatos
```

**Componentes reutilizables (se escriben una sola vez):**

| Componente | Props principales | Dónde se usa |
|---|---|---|
| `TarjetaKpi` | `titulo`, `valor`, `color`, `detalle` | Panel, Facturación, Presupuestos |
| `CampoFormulario` | `id`, `etiqueta`, `tipo`, `valor`, `error`, `alCambiar` | Nuevo producto, Aumento de precios |
| `TablaDatos` | `columnas`, `filas`, `clave` | Inventario, Facturación, Presupuestos, Cierre, Empleados, Aumento |
| `Etiqueta` | `tipo`, `children` | Estados en casi todas las tablas |
| `BarraProgreso` | `pct`, `color` | Alertas de stock, Fiados |
| `Filtros` / `Buscador` | `opciones`, `actual`, `alElegir` / `valor`, `alCambiar` | Inventario, Punto de venta, Facturación, Devoluciones |
| `ImagenProducto` | `producto`, `clase` | Inventario, Punto de venta, Alertas |
| `Ticket` | `venta`, `alCerrar` | Punto de venta, Devoluciones |
| `Confirmar` | `titulo`, `textoAceptar`, `alAceptar`, `alCancelar` | Anular ventas, Aumento de precios |
| `CampoFoto` / `CambiarFoto` | `imagen`, `alCambiar` / `producto`, `alGuardar` | Nuevo producto e Inventario |
| `Icono` | `nombre`, `tam` | Menú, botones, tarjetas e insignias |
| `EncabezadoPagina` | `titulo`, `subtitulo`, `boton`, `alClick` | Pantallas nuevas |
| `Barra` | `titulo`, `enInicio`, `alertas`, `alMenu`, `alInicio` | Barra superior de todas las pantallas |
| `MenuCompleto` | `pantallas`, `actual`, `alIr`, `alCerrar` | Menú a pantalla completa (marca la pantalla actual) |
| `Fiados` | `fiados`, `alMovimiento`, `avisar` | Libreta: formulario de nueva deuda y de pago; cada operación es un movimiento (+ deuda, − pago) |
| `Cierre` | `cierres`, `ventas`, `empleados`, `alCerrar`, `avisar` | Cierre en vivo y formulario "Cerrar la caja" con la diferencia calculada mientras se escribe |
| `Recepcion` | `productos`, `alIngresar`, `avisar` | Recepción de mercadería: buscar, cantidades validadas por fila e ingreso al stock |
| `ListasProveedores` | `avisar`, `alCambiarProductos` | Pantalla de carga de listas CSV: pasos proveedor → columnas → vista previa → cargar, e historial con deshacer. Usa `api/importaciones.js` y, al cargar o deshacer, pide recargar los productos |
| `EtiquetaPrecio` | `producto`, `alElegir` | Resultados del buscador del Inicio (etiqueta de góndola) |
| `Cajonera` | `categorias`, `alElegir` | Cajones de stock por categoría en el Inicio |
| `Dona` / `GraficoArea` | `datos` | Gráficos del Resumen |

## Estado y props

| Estado (`useState`) | Vive en | Para qué sirve |
|---|---|---|
| `pantalla`, `menuAbierto`, `aviso` | `App` | Pantalla actual, menú mobile y mensajes breves |
| `tema` | `App` | Modo claro u oscuro |
| `productos` (hook `useProductos`) | `App` | Lista de productos traída de la API; se actualiza con lo que responde el servidor después de cada cambio |
| `ventas`, `preciosPrevios` | `App` | Ventas registradas y precios anteriores al último aumento (para poder deshacerlo) |
| `editando` | `App` | Código del producto que se está editando |
| `carrito`, `descuento`, `pago`, `cliente` | `PuntoDeVenta` | La venta en curso |
| `busqueda`, `categoria`, `estado` | Cada pantalla con lista | Búsqueda y filtros |
| `valores`, `errores` | `NuevoProducto` | Formulario controlado y validación |
| `cantidades`, `motivo` | `TarjetaVenta` | Formulario de devolución |

`App` guarda el estado del negocio y pasa a cada pantalla los datos y las funciones por props (`alVender`, `alDevolver`, `alAnular`, `alAplicar`). Al ser estado compartido, una venta baja el stock y las alertas se actualizan solas en todas las pantallas.

**Navegación sin librerías:** la pantalla actual sale de la dirección (`#/inventario`, `#/editar/HEM-001`). `ir()` cambia `window.location.hash` y un `useEffect` escucha el evento `hashchange` para actualizar el estado; así funcionan el botón atrás, recargar la página y los enlaces directos sin instalar React Router.

Desde la etapa 6, **los productos se guardan en el servidor** (ver "Conexión con la API"). Las ventas se guardan en el servidor (hook `useVentas`, `api/ventas.js`). La libreta de fiados todavía se guarda en el navegador con el hook propio `useAlmacenado`, que funciona como `useState` pero persiste en `localStorage`.

## Datos externos

Los **productos** vienen de la API propia (`GET /api/productos`). Los datos de ejemplo de solo lectura están en `public/data/facturas.json`, `presupuestos.json`, `fiados.json`, `empleados.json` y `cierres.json`. El hook propio `useDatos` los carga con `useEffect` y `fetch`, y devuelve `datos`, `cargando` y `error`. La interfaz muestra **"Cargando…"** mientras llegan y un mensaje claro si la petición falla.

Para ver el estado de error, apagá el backend y recargá la página: aparece el mensaje y un botón **Reintentar**.

## Conexión con la API

- La dirección de la API se lee de `import.meta.env.VITE_API_URL` (archivo `frontend/.env`). No está escrita en ningún componente.
- Todos los pedidos están en un solo archivo, `src/api/productos.js`. Si la API responde con un error, se lanza un `Error` con el mensaje que mandó el servidor (`{ "error": "..." }`) y la pantalla lo muestra tal cual.
- El hook `useProductos` carga la lista con `GET` y la mantiene al día con lo que devuelve el servidor, sin recargar la página.

| Acción en la interfaz | Pedido a la API |
|---|---|
| Abrir Inventario, Punto de venta, Alertas, Aumento o Panel | `GET /api/productos` |
| Guardar en "Nuevo producto" | `POST /api/productos` |
| Botón **Editar** del Inventario → "Guardar cambios" / cambiar la foto | `PUT /api/productos/:codigo` |
| Botón **Eliminar** del Inventario (pide confirmación) | `DELETE /api/productos/:codigo` |
| Cobrar | `POST /api/ventas` |
| Devolver artículos / anular una venta | `POST /api/ventas/:id/devolucion` / `POST /api/ventas/:id/anular` |
| Recepción de mercadería | `PATCH /api/productos/stock` |
| Aplicar un aumento o "Volver al precio anterior" | `PATCH /api/productos/precios` |

## Estructura de carpetas

```
frontend/
├── .env               (VITE_API_URL: dirección de la API)
├── public/
│   ├── data/            (facturas, presupuestos, fiados, empleados y cierres de ejemplo)
│   └── img/             (logo e ilustraciones por categoría)
├── src/
│   ├── components/      (22 componentes)
│   ├── pages/           (12 pantallas, una por archivo)
│   ├── api/             (productos.js: todos los pedidos a la API)
│   ├── hooks/           (useDatos.js, useProductos.js y useAlmacenado.js)
│   ├── utils/           (formato.js)
│   ├── styles/          (styles.css con variables, app.css)
│   ├── App.jsx
│   └── main.jsx
├── index.html
├── package.json
└── README.md
```

## Accesibilidad y responsive

- HTML semántico conservado en el JSX, un solo `h1` por pantalla y `alt` en todas las imágenes.
- Navegación con teclado, foco visible y mensajes de error con `role="alert"`.
- Barra superior con botón **Menú** que abre todas las pantallas a pantalla completa (cómodo en el celular), y modo claro u oscuro con variables CSS.

| Categoría de Lighthouse | Puntaje 92 |
|---|---|
| Accesibilidad | 100 |
| Buenas prácticas | 100 |

## Publicación

1. Subí el repositorio a GitHub (la carpeta `node_modules` no se sube: ya está en `.gitignore`).
2. En **Netlify** (`Add new site` → `Import from Git`) o en **Vercel** elegí el repositorio.
3. Comando de build: `npm run build`. Carpeta de publicación: `dist`.

## Cambios respecto al sitio anterior

| Antes (3.1) | Ahora (4.1) |
|---|---|
| Un archivo HTML por pantalla | Un solo proyecto con navegación por estado y dirección `#/pantalla` |
| Manipulación del DOM con `document.querySelector` | Estado con `useState` y JSX |
| Datos escritos en el código | Datos cargados con `fetch` desde JSON |
| Menú agrupado en Ventas, Stock y Administración | Con 12 pantallas, agrupar reduce el tiempo para encontrar cada una |
| Datos que se conservan al recargar | La encargada no pierde las ventas ni los precios del día |
| Tablas como tarjetas en celulares | Las tablas anchas obligaban a deslizar de costado |
| Columnas ordenables | Permite ver primero lo urgente, por ejemplo el menor stock o la mayor deuda |
| Confirmación propia con el impacto de la acción | Evita anular ventas o subir precios sin ver el resultado |
| Atajo `/` y botón de cobrar más grande en el punto de venta | Cobrar más rápido con el mostrador lleno |
| Íconos SVG propios en lugar de emojis | Se ven igual en cualquier dispositivo y dan un aspecto más profesional |
| Tarjetas de resumen con ícono en Inventario y Panel | Los números clave se leen de un vistazo |
| Insignias de color para el stock, con ícono de alerta | Se detecta lo urgente sin depender solo del color |
| Columnas de marca, proveedor y última actualización, y exportación a CSV | Es información que se consulta todos los días en una ferretería |
| Tema claro por defecto, con el oscuro disponible | El mostrador suele tener mucha luz |
| Foto propia por producto (al cargarlo o desde el Inventario) | Reconocer cada artículo por su foto real acelera la venta |


## Fotos de productos

- **Desde la aplicación:** al crear un producto o tocando su miniatura en el Inventario. La foto se reduce a 360 px y se guarda en el servidor, dentro del producto.
- **Fotos fijas:** copiá el archivo en `public/img/productos/` y agregá `"imagen": "img/productos/martillo.jpg"` al producto en `backend/src/data/productos.json`.
- Sin foto, se muestra la ilustración de su categoría.

## Limitaciones conocidas

- Los productos (stock, precios, fotos, altas, cambios y bajas) se guardan en el servidor. Las ventas y los fiados todavía se guardan en el navegador (`localStorage`), así que el historial de ventas no se comparte entre dispositivos.
- Los botones "+ Nuevo..." de Cierre de caja, Facturación, Presupuestos, Fiados y Empleados muestran un aviso y todavía no abren un formulario.
- Los datos de ejemplo de los JSON (facturas, presupuestos, fiados, empleados y cierres anteriores) no cambian con las ventas nuevas. El Panel y el cierre en vivo sí se calculan con las ventas registradas.
