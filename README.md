# FerreSys · Proyecto Final

**El mostrador de la ferretería de barrio.** Aplicación web para que quien atiende una ferretería venda rápido, controle el stock y sepa qué reponer antes de quedarse sin artículos.

Proyecto Final de Programación IV, desarrollado por etapas: diseño UX/UI → HTML → CSS → JavaScript → React → Node.js → **entrega final**.

| | |
|---|---|
| **Modalidad** | Individual (4 pantallas principales y 1 entidad con alta, listado, edición y baja) |
| **Repositorio** | https://github.com/AgusPurino230306/prog4-proyecto-ferresys-final |
| **Prototipo de Figma** | https://www.figma.com/make/pZT1V9jL7ZSubWLf1kw29h/Prototipo-de-sitio-web |
| **Presentación de la etapa 1** | [docs/presentacion-etapa1.pdf](docs/presentacion-etapa1.pdf) (Diseño Centrado en el Usuario) |

## Descripción

### El problema
Muchas ferreterías de barrio todavía se administran con papel o con planillas de Excel. Hay miles de artículos chicos, los proveedores cambian los precios seguido y el stock se controla "a ojo". Se pierden horas remarcando precios a mano, se venden artículos que ya no hay, se nota tarde que algo se terminó y, al final del día, a veces falta plata en la caja sin saber por qué.

### Para quién es
Para el **dueño de una ferretería chica**. En la investigación de la etapa 1 lo representamos con un user persona: **Adrián, 59 años, dueño de la ferretería "Don Blas"**. Conoce la mayoría de los productos de memoria, pero la tecnología no es su fuerte.
- **Quiere:** tener los precios al día, saber qué artículos clave le faltan y controlar lo que pasa en el mostrador cuando atienden sus empleados.
- **Le frustra:** pasar horas remarcando precios a mano y que le falte plata en la caja sin saber por qué.

Por eso la aplicación tiene que ser simple y directa: botones grandes, pocas pantallas para lo diario y mensajes claros. También sirve para los empleados que atienden el mostrador, muchas veces desde el celular.

| Lo que le frustra a Adrián | Cómo lo resuelve FerreSys |
|---|---|
| Remarcar precios a mano cada vez que cambia el mercado | **Listas de proveedores en CSV** (actualiza cientos de precios de una vez, con vista previa y deshacer) y **Aumento de precios** por categoría |
| No saber qué productos le faltan | **Alertas de stock** con cuánto reponer y **Recepción de mercadería** con los faltantes sugeridos |
| Que falte plata en la caja y no saber por qué | **Cierre de caja** por turno: calcula cuánto debería haber (ventas en efectivo, devoluciones, anulaciones y pagos de fiado) y muestra la diferencia |
| Controlar lo que pasa cuando atienden los empleados | Cada venta queda registrada en el servidor con su número, y cada cierre dice quién lo hizo |

### Qué hace
- **Inicio de mostrador:** un buscador grande (código o nombre + Enter lleva el artículo al carrito), botones grandes con las acciones del día, "cómo viene el día" y los **cajones de stock** por categoría.
- **Gestión de productos (la entidad principal):** alta, listado, edición y baja, con búsqueda, filtro por categoría, validación de cada campo y confirmación antes de eliminar.
- **Punto de venta:** carrito, descuentos, medios de pago, fiado y ticket imprimible. Al cobrar, el servidor guarda la venta y descuenta el stock en el mismo paso; las devoluciones y anulaciones también pasan por la API.
- **Recepción de mercadería:** cuando llega un pedido se buscan los artículos, se indica cuántos llegaron y se suman al stock (con un botón que agrega los faltantes con la cantidad sugerida).
- **Listas de proveedores (CSV):** cada proveedor manda su lista de precios con un formato distinto. Se le "enseña" al sistema una sola vez qué columna es el código, el nombre y el precio; después, cada lista nueva muestra **antes de cargar** qué artículos son nuevos, qué precios cambian (y avisa si alguno cambia 40 % o más, por si falta un cero) y qué filas tienen problemas. Cada carga se puede **deshacer**.
- **Alertas de stock, aumento masivo de precios, devoluciones, cierre de caja** y un **resumen con gráficos**.

### Diseño: "Mostrador primero"
Para que no se vea como cualquier sistema de inventario, la interfaz toma la identidad de una ferretería:
- Amarillo de **cinta de seguridad**, negro y gris cemento; tipografías **Barlow Condensed** (letrero), **Barlow** (texto) e **IBM Plex Mono** (precios), incluidas en el proyecto.
- Los productos se muestran como **etiquetas de góndola** y el stock como **cajones con medidor de nivel**.
- Sin barra lateral: una barra superior con la pantalla actual y un **menú a pantalla completa**, cómodo en el celular.
- Modo claro (por defecto, porque el mostrador tiene mucha luz) y modo oscuro.

### Cambios respecto del prototipo de Figma
El prototipo de la etapa 1 y las etapas 2 a 6 usaban una estética de panel de gestión genérico: fondo oscuro por defecto, acento verde azulado, tipografía DM Sans y una barra lateral fija de 260 px. Al terminar la etapa 6 la aplicación funcionaba, pero se veía igual que cualquier sistema de inventario. Para la entrega final se rediseñó **la apariencia**, sin cambiar lo que el prototipo había validado.

**Lo que se mantiene del prototipo**
- Las mismas pantallas principales y el mismo recorrido: Inicio → Punto de venta → Inventario → Alertas, más las pantallas de apoyo.
- La entidad (el producto), sus atributos y las cuatro operaciones: alta, listado, edición y baja.
- Las acciones clave a la vista: buscar un artículo, cobrar, editar y eliminar con confirmación.

**Lo que cambió y por qué**

| En el prototipo | En la entrega final | Por qué |
|---|---|---|
| Modo oscuro por defecto | Modo claro por defecto (el oscuro sigue disponible) | El mostrador de una ferretería tiene mucha luz; el fondo claro se lee mejor ahí |
| Acento verde azulado, tipografía DM Sans | Amarillo de cinta de seguridad, negro y gris cemento; Barlow Condensed, Barlow e IBM Plex Mono | Darle identidad propia de ferretería y diferenciarla de un sistema genérico. Los precios en letra monoespaciada se comparan mejor de un vistazo |
| Barra lateral fija | Barra superior con la pantalla actual y menú a pantalla completa | En el celular la barra lateral ocupaba lugar o quedaba escondida. Así el usuario siempre ve dónde está (heurística: visibilidad del estado del sistema) |
| Tablas y tarjetas genéricas | Productos como **etiquetas de góndola** y stock como **cajones con medidor de nivel** | Usar objetos que la encargada ya conoce del local (heurística: relación entre el sistema y el mundo real) |
| Inicio con indicadores | Inicio de mostrador: buscador grande y botones grandes con las acciones del día | Llevar directo a la acción principal, que es vender rápido |

**Lo que se agregó después del prototipo**
- Carga de listas de proveedores en CSV, Recepción de mercadería, libreta de fiados y cierre de caja funcionales. Surgieron al usar la aplicación con el circuito real de la ferretería: llega la lista del proveedor, llega la mercadería y se vende.

El prototipo de Figma quedó como registro de la etapa 1. Las capturas de esta entrega muestran el diseño final.

## Integrantes
- **Agustin Purino** — todo el proyecto: investigación y prototipo (etapa 1), maquetado HTML (2), estilos y diseño responsive (3), interactividad con JavaScript (4), aplicación en React (5), API con Node.js y Express (6) y el rediseño "Mostrador primero" de la entrega final.

## Historia del proyecto
El proyecto creció por etapas, cada una en su propio repositorio. Cada etapa partió de la anterior:

| Etapa | Qué se agregó | Repositorio | Publicado |
|---|---|---|---|
| 1 · UX/UI | Investigación, diseño centrado en el usuario y prototipo | [Presentación (PDF)](docs/presentacion-etapa1.pdf) | [Prototipo de Figma](https://www.figma.com/make/pZT1V9jL7ZSubWLf1kw29h/Prototipo-de-sitio-web) |
| 2 a 4 · HTML, CSS y JavaScript | Pantallas maquetadas con HTML semántico, estilos responsive e interactividad con JavaScript puro, sin frameworks | [ferresys](https://github.com/AgusPurino230306/ferresys) | [ferresysf.netlify.app](https://ferresysf.netlify.app/) |
| 5 · React | Migración a componentes funcionales con props, estado y hooks propios (Vite); datos en archivos JSON | [ferresys-react](https://github.com/AgusPurino230306/ferresys-react) | [ferresysreact.netlify.app](https://ferresysreact.netlify.app/) |
| 6 · Node.js | API REST propia con Express (rutas, controladores, middlewares, persistencia en JSON) consumida desde React | [ferresys-fullstack](https://github.com/AgusPurino230306/ferresys-fullstack) | — (se ejecuta en la computadora) |
| Final | Rediseño "Mostrador primero", listas de proveedores en CSV, ventas en la API, Recepción de mercadería, fiados y cierre de caja funcionales, pruebas automáticas y las correcciones de todas las etapas | Este repositorio | — (se ejecuta en la computadora) |

Los repositorios anteriores quedaron como se entregaron, sin cambios: cada uno muestra cómo estaba el proyecto en esa etapa.

## Cómo ejecutarlo

```bash
git clone https://github.com/AgusPurino230306/prog4-proyecto-ferresys-final.git
cd prog4-proyecto-ferresys-final
```

Requiere [Node.js](https://nodejs.org) **20 o superior**. Durante el desarrollo tienen que estar corriendo **los dos servidores a la vez**, cada uno en su propia terminal.

**Terminal 1 — backend (API)**

```bash
cd backend
npm install
npm run dev          # http://localhost:3000  (se reinicia solo al guardar cambios)
```

Para comprobar que funciona, abrí http://localhost:3000/api/salud: tiene que mostrar `{"estado":"ok"}`.

**Terminal 2 — frontend**

```bash
cd frontend
npm install
npm run dev          # abrí la dirección que muestra la terminal (http://localhost:5173)
```

El archivo `frontend/.env` ya trae la dirección de la API:

```
VITE_API_URL=http://localhost:3000/api
```

Si la cambiás, detené y volvé a ejecutar `npm run dev` en el frontend para que Vite la lea. Para usar otra dirección solo en tu computadora, creá `frontend/.env.local` (no se sube a GitHub).

**Otros comandos**

| Dónde | Comando | Para qué |
|---|---|---|
| backend | `npm start` | Inicia la API sin reinicio automático (producción) |
| backend | `npm run reiniciar-datos` | Vuelve productos, ventas, proveedores e historial de listas a los datos de ejemplo (antes de una demo) |
| backend | `npm test` | 19 pruebas automáticas: endpoints de productos y ventas (con un servidor de prueba y datos en una carpeta temporal) y lectura de listas CSV. Usa `node --test`, sin instalar nada más |

> **Los datos no se suben a GitHub.** Al iniciar, el servidor crea `productos.json`, `ventas.json`, etc. copiando los archivos de ejemplo (`*.inicial.json`). Esos archivos "vivos" están en el `.gitignore`: lo que cargues probando (por ejemplo, una lista real de un proveedor) queda solo en tu computadora.
| backend | `PORT=4000 npm run dev` | Usa otro puerto (en PowerShell: `$env:PORT=4000; npm run dev`) |
| frontend | `npm run build` | Genera la versión de producción en `frontend/dist/` |

---

## Pantallas

| Pantalla | Qué permite | Endpoints que usa |
|---|---|---|
| **Inicio** | Buscar un artículo y llevarlo al carrito, acceder a cada acción, ver el resumen del día y los cajones de stock | `GET /api/productos` |
| **Inventario** | Listado con búsqueda y filtro por categoría; **Editar** y **Eliminar** (con confirmación); cambiar la foto; exportar CSV | `GET`, `PUT`, `DELETE` |
| **Nuevo / Editar producto** | Formulario controlado con validación junto a cada campo | `POST`, `PUT` |
| **Punto de venta** | Carrito, cobro, ticket | `POST /api/ventas` |
| **Alertas de stock** | Artículos bajo el mínimo y cuánto reponer | `GET /api/productos` |
| **Aumento de precios** | Aumento por categoría con vista previa y "volver al precio anterior" | `PATCH /api/productos/precios` |
| **Listas de proveedores** | Subir el CSV de un proveedor, elegir las columnas, revisar qué cambia, cargar y deshacer | `/api/importaciones/...` |
| **Libreta de fiados** | Anotar una deuda y registrar pagos (con validación; un pago no puede superar la deuda) | — (navegador) |
| **Cierre de caja** | Cierre en vivo por medio de pago; **Cerrar la caja** por turno: se cuenta el efectivo y se calcula la diferencia | `GET /api/ventas` (los cierres se guardan en el navegador) |
| Devoluciones | Devolver artículos o anular una venta (con confirmación) | `GET /api/ventas`, `POST /api/ventas/:id/devolucion`, `POST /api/ventas/:id/anular` |
| **Recepción de mercadería** | Sumar al stock lo que llegó; avisa qué artículos están bajo el mínimo | `PATCH /api/productos/stock` |
| Resumen y gráficos | Ventas de hoy, **ventas de los últimos 7 días** (neto de devoluciones), inventario por categoría y nivel de stock | `GET /api/ventas`, `GET /api/productos` |
| Facturación, Presupuestos, Empleados | Consulta (datos de ejemplo) | — |

## Capturas

Escritorio y móvil de cada pantalla (carpeta [`capturas/`](capturas/)):

| Pantalla | Escritorio | Móvil |
|---|---|---|
| Inicio | ![Inicio en escritorio](capturas/inicio-escritorio.png) | ![Inicio en móvil](capturas/inicio-movil.png) |
| Inventario | ![Inventario en escritorio](capturas/inventario-escritorio.png) | ![Inventario en móvil](capturas/inventario-movil.png) |
| Nuevo producto | ![Formulario en escritorio](capturas/nuevo-escritorio.png) | ![Formulario en móvil](capturas/nuevo-movil.png) |
| Punto de venta | ![Punto de venta en escritorio](capturas/venta-escritorio.png) | ![Punto de venta en móvil](capturas/venta-movil.png) |
| Alertas de stock | ![Alertas en escritorio](capturas/alertas-escritorio.png) | ![Alertas en móvil](capturas/alertas-movil.png) |
| Listas de proveedores | ![Listas en escritorio](capturas/listas-escritorio.png) | ![Listas en móvil](capturas/listas-movil.png) |
| Menú | ![Menú en escritorio](capturas/menu-escritorio.png) | ![Menú en móvil](capturas/menu-movil.png) |
| Recepción de mercadería | ![Recepción en escritorio](capturas/recepcion-escritorio.png) | ![Recepción en móvil](capturas/recepcion-movil.png) |
| Libreta de fiados | ![Fiados en escritorio](capturas/fiados-escritorio.png) | ![Fiados en móvil](capturas/fiados-movil.png) |
| Cierre de caja | ![Cierre de caja en escritorio](capturas/cierre-escritorio.png) | ![Cierre de caja en móvil](capturas/cierre-movil.png) |
| Devoluciones | ![Devoluciones en escritorio](capturas/devoluciones-escritorio.png) | ![Devoluciones en móvil](capturas/devoluciones-movil.png) |
| Aumento de precios | ![Aumento de precios en escritorio](capturas/aumento-escritorio.png) | ![Aumento de precios en móvil](capturas/aumento-movil.png) |
| Resumen (panel) | ![Resumen en escritorio](capturas/resumen-escritorio.png) | ![Resumen en móvil](capturas/resumen-movil.png) |
| Facturación | ![Facturación en escritorio](capturas/facturacion-escritorio.png) | ![Facturación en móvil](capturas/facturacion-movil.png) |
| Presupuestos | ![Presupuestos en escritorio](capturas/presupuestos-escritorio.png) | ![Presupuestos en móvil](capturas/presupuestos-movil.png) |
| Empleados | ![Empleados en escritorio](capturas/empleados-escritorio.png) | ![Empleados en móvil](capturas/empleados-movil.png) |

Pruebas de la API (Thunder Client), incluidos los errores:

| Prueba | Captura |
|---|---|
| `GET /api/productos` (200) | ![GET productos](capturas/api-get.png) |
| `POST` válido (201) | ![POST 201](capturas/api-post-201.png) |
| `POST` con datos inválidos (400) | ![POST 400](capturas/api-post-400.png) |
| `PUT` (200) | ![PUT 200](capturas/api-put-200.png) |
| `DELETE` (204) | ![DELETE 204](capturas/api-delete-204.png) |
| Producto inexistente (404) | ![GET 404](capturas/api-404.png) |
| `POST /api/ventas` (201) | ![Venta 201](capturas/api-venta-201.png) |
| `POST /api/ventas` sin stock suficiente (400) | ![Venta 400](capturas/api-venta-400.png) |

---

## API REST (backend)

**Recurso principal: `productos`.** Es la entidad central del sistema: la usan el Inventario, el Punto de venta, las Alertas de stock, el Aumento de precios y el Panel. Cada producto se identifica por su **código** (por ejemplo `HEM-001`), que ya era la clave en el JSON de la 4.1.

| Campo | Tipo | Obligatorio | Regla |
|---|---|---|---|
| `codigo` | texto | sí (solo al crear) | 3 letras mayúsculas, guion y 3 números (`TOR-001`). No se repite. |
| `nombre` | texto | sí | 3 letras o más |
| `categoria` | texto | sí | Una de las 10 categorías de la ferretería |
| `marca`, `proveedor` | texto | sí | 2 letras o más |
| `stock`, `minimo` | número entero | sí | 0 o más |
| `costo`, `precio` | número | sí | Mayor a 0; el precio no puede ser menor al costo |
| `ingreso` | texto | no | Fecha `AAAA-MM-DD` |
| `emailProveedor` | texto | no | Email válido |
| `imagen` | texto | no | Foto reducida (`data:image/...`) o ruta `img/...` |
| `actualizado` | texto | — | Lo completa el servidor con la fecha del último cambio |

### Tabla de endpoints

| Método | Ruta | Qué hace | Respuesta exitosa | Errores | Pantalla / acción del usuario |
|---|---|---|---|---|---|
| `GET` | `/api/productos` | Devuelve todos los productos. Acepta filtros (ver abajo). | `200` con un array | — | Abrir Inventario, Punto de venta, Alertas, Aumento de precios y Panel |
| `GET` | `/api/productos/:codigo` | Devuelve un producto. | `200` con un objeto | `404` | Consulta puntual (pruebas, integraciones) |
| `POST` | `/api/productos` | Crea un producto. | `201` con el producto creado | `400` datos inválidos o código repetido | Nuevo producto → "Guardar producto" |
| `PUT` | `/api/productos/:codigo` | Modifica un producto (reemplaza sus datos). | `200` con el producto modificado | `400`, `404` | Inventario → **Editar** → "Guardar cambios"; tocar la miniatura para cambiar la foto |
| `DELETE` | `/api/productos/:codigo` | Elimina un producto. | `204` sin contenido | `404` | Inventario → **Eliminar** (con confirmación) |
| `PATCH` | `/api/productos/stock` | Suma o resta stock a varios productos a la vez (todo o nada). | `200` con los productos modificados | `400` sin stock suficiente, `404` | Recepción de mercadería → **Ingresar al stock** |
| `PATCH` | `/api/productos/precios` | Cambia el precio de varios productos a la vez. | `200` con los productos modificados | `400`, `404` | Aumento de precios → **Aplicar** / "Volver al precio anterior" |
| `GET` | `/api/salud` | Indica si el servidor está encendido. | `200` `{"estado":"ok"}` | — | Comprobar la instalación |

### Ventas: `/api/ventas`

Cada operación cambia **dos archivos** (`ventas.json` y el stock en `productos.json`) dentro de la misma tarea de la fila: la venta y el stock nunca quedan desparejos. El **precio lo pone el servidor** (el de `productos.json`), no el que mande el navegador.

| Método | Ruta | Qué hace | Respuesta exitosa | Errores | Pantalla / acción del usuario |
|---|---|---|---|---|---|
| `GET` | `/api/ventas` | Todas las ventas | `200` con un array | — | Devoluciones, Cierre de caja, Resumen, Inicio |
| `GET` | `/api/ventas/:id` | Una venta (`T-00001`) | `200` | `404` | — |
| `POST` | `/api/ventas` | Registra la venta y descuenta el stock | `201` con `{ venta, productos }` | `400` datos inválidos, sin stock o fiado sin cliente; `404` producto inexistente | Punto de venta → **Cobrar** |
| `POST` | `/api/ventas/:id/devolucion` | Devuelve algunas unidades al stock | `200` con `{ venta, productos, monto }` | `400` más de lo vendido o venta anulada, `404` | Devoluciones → **Confirmar devolución** |
| `POST` | `/api/ventas/:id/anular` | Anula la venta: todo lo pendiente vuelve al stock y se anota el reintegro con su día (`anulacion: { dia, monto }`) | `200` con `{ venta, productos, restante }` | `400` ya anulada, `404` | Devoluciones → **Anular venta** (con confirmación) |

Ejemplo de `POST /api/ventas`:

```json
{ "items": [{ "codigo": "HEM-001", "cant": 2 }], "pago": "Efectivo", "descuento": 10, "cliente": "" }
```

**Filtros y búsqueda (query string)** — se pueden combinar:

| Ejemplo | Resultado |
|---|---|
| `GET /api/productos?categoria=Pinturas` | Solo esa categoría (no distingue mayúsculas ni acentos: `plomeria` encuentra "Plomería") |
| `GET /api/productos?q=martillo` | Búsqueda por texto en código, nombre y marca |
| `GET /api/productos?bajoStock=true` | Solo los productos por debajo de su stock mínimo |
| `GET /api/productos?categoria=plomeria&bajoStock=true` | Combinados |

### Listas de proveedores: `/api/importaciones`

Segundo recurso de la API. Los proveedores y su forma de leer la lista se guardan en `proveedores.json`; cada lista cargada queda en `importaciones.json` (con el precio anterior de cada artículo, para poder deshacerla). En los pedidos que llevan **el archivo**, el cuerpo es el CSV tal cual (`Content-Type: application/octet-stream`), no JSON.

| Método | Ruta | Qué hace | Respuesta exitosa | Errores | Pantalla / acción del usuario |
|---|---|---|---|---|---|
| `GET` | `/api/importaciones/proveedores` | Proveedores con su perfil y la fecha de su última lista | `200` con un array | — | Abrir Listas de proveedores |
| `POST` | `/api/importaciones/proveedores` | Crea un proveedor con su perfil (qué columna es cada dato, margen, categoría) | `201` | `400` datos inválidos o nombre/prefijo repetido | "Guardar y ver qué cambia" con proveedor nuevo |
| `PUT` | `/api/importaciones/proveedores/:id` | Cambia el perfil de un proveedor | `200` | `400`, `404` | "Cambiar cómo se lee" |
| `DELETE` | `/api/importaciones/proveedores/:id` | Elimina un proveedor (sus artículos quedan) | `204` | `404` | — |
| `POST` | `/api/importaciones/leer` | **Archivo** → primeras 15 filas, separador detectado y cantidad de columnas | `200` | `400` sin archivo | Elegir el archivo |
| `POST` | `/api/importaciones/vista-previa?proveedor=1` | **Archivo** → nuevos, cambios de precio, sin cambio y filas con error. **No guarda nada** | `200` | `400`, `404` | Paso "Revisá antes de cargar" |
| `POST` | `/api/importaciones?proveedor=1&archivo=lista.csv` | **Archivo** → carga la lista (todo o nada) | `201` con el resumen | `400` nada para cargar, `404` | "Cargar N cambios" |
| `GET` | `/api/importaciones` | Historial de las últimas 50 listas cargadas | `200` con un array | — | Tabla "Listas cargadas" |
| `POST` | `/api/importaciones/:id/deshacer` | Revierte una carga: solo los artículos que nadie modificó después | `200` `{ revertidos, omitidos }` | `400` ya deshecha, `404` | **Deshacer** (con confirmación) |

**Cómo se lee cada lista** (`backend/src/importacion/`):
- `csv.js`: lector de CSV propio. Respeta comillas (`"Pinza 8"" aislada"`, `"a;b"`), saltos de línea de Windows y detecta solo el separador (`;`, `,` o tabulación) y la codificación (UTF-8 o la de Excel en Windows, para que las ñ y los acentos se vean bien).
- `numero.js`: entiende `$ 1.234,56`, `1234.5`, `1,234.56` y `u$s 12,50`.
- `perfil.js`: aplica el perfil del proveedor fila por fila: saltea títulos y subtotales, aplica el margen y explica el motivo de cada fila que no se puede cargar.
- `analisis.js`: compara con `productos.json` y marca como sospechoso todo cambio de 40 % o más.

Para probarlo hay una lista de ejemplo en [`ejemplos/lista-distribuidora-norte.csv`](ejemplos/lista-distribuidora-norte.csv), exportada como lo hace Excel: títulos arriba, rubros intercalados, un precio "consultar" y un error de tipeo en el taladro (falta un cero). Perfil para esa lista: primera fila **4**, código **A**, nombre **B**, precio **D**, margen **55 %** y prefijo vacío (los códigos ya son los del inventario).

**Formato de los errores.** Todas las respuestas de error son JSON y tienen la misma forma:

```json
{ "error": "Producto no encontrado" }
```

Cuando falla una validación, además se indica el problema de cada campo (el formulario lo muestra debajo de cada campo):

```json
{
  "error": "Datos inválidos: El precio no puede ser menor al costo.",
  "campos": { "precio": "El precio no puede ser menor al costo." }
}
```

| Código | Cuándo |
|---|---|
| `200` / `201` / `204` | Lectura o modificación correcta / producto creado / producto eliminado |
| `400` | Datos inválidos, código repetido, stock insuficiente o cuerpo que no es JSON |
| `404` | El producto no existe o la ruta no existe |
| `413` | Datos demasiado grandes (más de 1 MB, por ejemplo una foto enorme; o una lista de más de 10 MB) |
| `500` | Error inesperado del servidor (el detalle queda solo en la consola del servidor) |

### Ejemplos para probar (Thunder Client / Postman)

`POST http://localhost:3000/api/productos` con el cuerpo:

```json
{
  "codigo": "LLA-010",
  "nombre": "Llave francesa 10 pulgadas",
  "categoria": "Herramientas manuales",
  "marca": "Bahco",
  "proveedor": "Distribuidora Norte",
  "stock": 6, "minimo": 3, "costo": 9000, "precio": 13500
}
```

`PATCH http://localhost:3000/api/productos/stock` (llegaron 2 martillos; con números negativos, salen del stock):

```json
{ "movimientos": [ { "codigo": "HEM-001", "cantidad": 2 } ] }
```

`PATCH http://localhost:3000/api/productos/precios`:

```json
{ "precios": { "HEM-001": 7150, "PIN-001": 67100 } }
```

---

## Cómo está organizado el backend

```
backend/
├── src/
│   ├── index.js                       Prepara los archivos de datos y pone la app a escuchar en PORT
│   ├── app.js                         crearApp(): registra middlewares y rutas (la usan index.js y las pruebas)
│   ├── routes/
│   │   ├── productos.routes.js        express.Router() con las rutas de /api/productos
│   │   ├── ventas.routes.js           Rutas de /api/ventas
│   │   └── importaciones.routes.js    Rutas de /api/importaciones (listas de proveedores)
│   ├── controllers/
│   │   ├── productos.controller.js    Lógica de cada operación (listar, crear, modificar...)
│   │   ├── productos.validacion.js    Reglas de un producto válido (para POST y PUT)
│   │   ├── ventas.controller.js       Cobrar, devolver y anular (venta + stock en un solo paso)
│   │   └── importaciones.controller.js Proveedores, vista previa, carga y deshacer de listas
│   ├── importacion/                   Lectura de CSV: csv.js, numero.js, perfil.js, analisis.js
│   ├── middlewares/
│   │   ├── registro.js                Middleware propio: hora, método, ruta, código y duración
│   │   ├── noEncontrada.js            404 en JSON para rutas inexistentes
│   │   └── errores.js                 Manejo de errores centralizado (err, req, res, next) + clase ErrorApi
│   └── data/
│       ├── *.inicial.json             Datos de ejemplo (se suben a GitHub)
│       ├── productos.json, ventas.json, proveedores.json, importaciones.json
│       │                              Datos "vivos": se crean solos desde los de ejemplo y no se suben (.gitignore)
│       ├── archivoJson.js             Crea, lee y escribe los archivos de datos con fs/promises, de a un cambio por vez
│       ├── productosArchivo.js        Funciones para productos.json
│       └── reiniciar.js               Script de "npm run reiniciar-datos"
├── test/                              Pruebas con node:test (npm test): api.test.js, importacion y CSV
├── .gitignore
└── package.json                       "type": "module", scripts dev, start y test
```

- **Módulos ES:** `"type": "module"` en el `package.json` e `import` / `export` en todo el código.
- **Puerto configurable:** `const PORT = process.env.PORT ?? 3000`. La carpeta de datos también: `DATOS_DIR` (las pruebas la usan para trabajar sobre una copia).
- **Rutas y controladores separados:** las rutas solo dicen *qué función atiende cada pedido*; la lógica está en el controlador.
- **Persistencia en archivos JSON:** `archivoJson.js` usa `readFile` y `writeFile` de `node:fs/promises`. Los cambios quedan en `productos.json` y siguen ahí al reiniciar el servidor.
  - Las modificaciones se hacen **de a una, en fila** (una sola fila para todos los archivos): si llegan dos ventas al mismo tiempo, o una venta mientras se carga una lista de precios, la segunda espera a que termine la primera, así no se pisan.
  - Se escribe primero un archivo temporal y después se renombra, para que `productos.json` nunca quede escrito por la mitad.
- Solo usa **Express** y **cors** (más los módulos propios de Node). El archivo CSV se recibe con `express.raw` (incluido en Express). No hay generadores ni librerías que armen la API.

## Validación y códigos de estado

- Los cinco endpoints CRUD de la tabla, con `200`, `201`, `204`, `400` y `404`.
- **Validación** en `POST` y `PUT`: campos obligatorios, tipos correctos (por ejemplo, `"stock": "5"` como texto es un `400`) y reglas del negocio (precio ≥ costo, código sin repetir).
- **Extra:** filtros por categoría y por stock bajo, y búsqueda por texto, con query string. Además, dos operaciones de varios productos a la vez (`/stock` y `/precios`) para que la venta y el aumento de precios también queden guardados en el servidor.
- `POST /api/ventas` y `PATCH /stock` son **todo o nada**: si en una venta un artículo no tiene stock suficiente, no se descuenta ninguno y la venta no se registra.

## Middlewares

En `index.js`, en este orden:

1. `cors()` — permite que el frontend (otro puerto u otro dominio) use la API.
2. `express.json({ limit: '1mb' })` — lee el cuerpo JSON (1 MB alcanza para una foto reducida).
3. `registrarPedido` (propio) — muestra en la consola: `[16:32:00] PUT /api/productos/LLA-010 → 200 (6 ms)`.
4. Las rutas.
5. `rutaNoEncontrada` — `404` en JSON: `{ "error": "No existe la ruta GET /api/nada" }`.
6. `manejarErrores` — recibe `(err, req, res, next)`. Los errores previstos (`ErrorApi`) responden con su código y mensaje; un JSON mal escrito responde `400`; cualquier otro error responde `500` con un mensaje genérico, sin mostrar detalles internos.

## Conexión entre el frontend y la API

- La dirección de la API se lee de `import.meta.env.VITE_API_URL`, en un único archivo: `frontend/src/api/productos.js`.
- **Lectura:** el hook `useProductos` carga la lista con `GET /api/productos` (con "Cargando…" y mensaje de error con botón **Reintentar**).
- **Creación:** el formulario controlado "Nuevo producto" envía los datos con `POST`; la lista se actualiza sin recargar la página.
- **Edición y eliminación:** botones **Editar** y **Eliminar** en cada fila del Inventario. Eliminar pide confirmación antes de borrar.
- **Errores de la API:** se muestran tal cual llegan del servidor (por ejemplo "No hay stock suficiente de Cinta teflón 12mm (quedan 3)." al cobrar, o el error de cada campo en el formulario).
- Más detalles del frontend (componentes, estado y props): [`frontend/README.md`](frontend/README.md).

### Flujo completo de punta a punta: vender un artículo

1. La cajera abre el **Punto de venta**: React pide `GET /api/productos` y muestra los artículos con su stock real.
2. Agrega 2 martillos al carrito y toca **Cobrar (F1)**.
3. El frontend envía `POST /api/ventas` con `{ "items": [{ "codigo": "HEM-001", "cant": 2 }], "pago": "Efectivo", "descuento": 0 }`.
4. El backend valida, toma el precio de `productos.json`, descuenta el stock, numera la venta (`T-00001`) y guarda `productos.json` y `ventas.json` en el mismo paso (en la consola: `POST /api/ventas → 201`).
5. La API devuelve la venta y el producto con su stock nuevo (18 → 16); React muestra el ticket con el número que puso el servidor y actualiza el stock; si quedó debajo del mínimo, aparece en Alertas.
6. Si no hubiera stock suficiente, la API responde `400` con el motivo, la venta no se registra y el mensaje se ve en pantalla.

---

## Requisitos mínimos (sección 3 de la consigna)

| Requisito | Cómo se cumple |
|---|---|
| Pantalla de inicio | Explica qué es FerreSys y para quién es, y lleva a la acción principal (**Vender**, buscador grande) |
| Navegación consistente | La misma barra superior en todas las pantallas indica dónde está el usuario (`FerreSys / Inventario`); el menú marca la pantalla actual. Cada pantalla tiene su dirección (`#/inventario`, `#/editar/HEM-001`): funcionan el botón **atrás** del navegador y del celular, recargar la página y compartir el enlace, y el título de la pestaña cambia con la pantalla |
| Gestión completa de la entidad | Productos: alta (Nuevo producto), listado (Inventario), edición (Editar) y baja (Eliminar). Además, las ventas se registran, devuelven y anulan en la API |
| Búsqueda o filtro | Búsqueda por nombre o código y filtro por categoría (en la interfaz y en la API con `?q=` y `?categoria=`) |
| Formularios validados | Campos obligatorios y formatos, con el error junto a cada campo (producto y proveedor); el servidor vuelve a validar |
| Respuesta a cada acción | Mensaje al guardar (recién cuando la API respondió bien), confirmación antes de eliminar o de deshacer una lista, vista previa antes de cargar una lista y mensaje de listado vacío |
| Estados de carga y error | "Cargando…" mientras llegan los datos; si la API no responde, mensaje claro con botón **Reintentar** |
| Diseño responsive | Probado en 375 px (móvil) y escritorio; las tablas se convierten en tarjetas en el celular |
| Accesibilidad básica | Etiquetas semánticas, `alt` en las imágenes, `label` en los campos, foco visible amarillo, uso con teclado (atajos `/` y F1 en el punto de venta) |
| Consistencia visual | Paleta y tipografías en variables CSS (`industrial.css`); botones, formularios y mensajes con el mismo estilo |
| Código sin errores | La consola del navegador y la terminal del servidor no muestran errores |
| Documentación | Este README |

## Lo que no se incluye (y por qué)
Como indica la consigna, no hay **inicio de sesión** ni **base de datos**: los productos, los proveedores y el historial de listas se guardan en archivos JSON dentro de `backend/src/data/` y la aplicación se ejecuta en la computadora. Las ventas también se guardan en el servidor (`ventas.json`). Los movimientos de fiados y los cierres de caja se guardan en el navegador (`localStorage`). Facturación, Presupuestos y Empleados son pantallas de consulta con datos de ejemplo.

## Correcciones aplicadas
_Completar con las devoluciones recibidas en cada etapa y qué se cambió._

**Del test de usabilidad de la etapa 1.** A un usuario de prueba se le pidió *"buscar la categoría Herramientas y aplicarles un 15 % de aumento"* en el prototipo. Encontró dos problemas, y los dos están resueltos:

| Problema que encontró | Corrección que se planteó | Cómo quedó en la aplicación |
|---|---|---|
| No encontraba cómo seleccionar varios productos a la vez | Un "Seleccionar todo" y filtros por categoría más visibles | En **Aumento de precios**, el selector "Aplicar a" elige una categoría entera (o todas) de una vez, sin tildar producto por producto |
| Dudaba si el aumento se guardaba solo o había que confirmarlo | Una ventana de confirmación con "precio anterior vs. precio nuevo" | Vista previa con *precio actual, precio nuevo y diferencia*, una **ventana de confirmación** ("pasa de $X a $Y") y el botón **"Volver al precio anterior"** por si hubo un error |

**Cambios de la entrega final:**
- Rediseño completo de la identidad visual ("Mostrador primero") para diferenciar la aplicación de un sistema de inventario genérico.
- Nueva pantalla de inicio que explica qué es la aplicación y lleva a la acción principal.
- El menú lateral se reemplazó por una barra superior y un menú a pantalla completa, más cómodos en el celular.
- En el Inventario, **Editar** y **Eliminar** quedaron siempre a la vista (antes había que desplazar la tabla hacia el costado).
- Los cuadros de confirmación ahora aparecen centrados en la pantalla.
- Los botones que decían "se habilitará en la próxima versión" se resolvieron: **Nueva deuda** y **Registrar pago** en la libreta de fiados y **Cerrar la caja** ahora funcionan; Facturación, Presupuestos y Empleados quedaron como pantallas de consulta.
- Cada pantalla tiene su propia dirección, así que el botón **atrás** del celular vuelve a la pantalla anterior en lugar de salir de la aplicación.
- **Cierre de caja: diferencias bien calculadas.** Lo que "debería haber" en el cajón es apertura + ventas en efectivo − devoluciones y anulaciones en efectivo + pagos de fiado en efectivo − gastos. Se corrigieron cuatro errores que hacían aparecer diferencias falsas:
  - El turno tarde volvía a contar el efectivo del turno mañana. Ahora cada turno cuenta solo lo que entró después del cierre anterior del mismo día.
  - Si se anulaba hoy una venta en efectivo de otro día, la plata salía del cajón pero el cierre no la descontaba. Ahora la anulación resta el día en que se hace, igual que una devolución.
  - Los pagos de fiado en efectivo entraban al cajón y no se contaban. Ahora al registrar un pago se elige cómo paga, y el efectivo se suma.
  - Los montos con centavos podían dar diferencias de fracciones de centavo: ahora se redondea.
- El gráfico **"Ventas por día"** del Resumen ahora usa las ventas reales de la API (últimos 7 días). Antes tomaba los cierres de caja de ejemplo y no cambiaba aunque se vendiera.
- Las **ventas pasaron al servidor**: antes quedaban en el navegador y en otra computadora el Resumen y el Cierre aparecían vacíos.
- Nueva pantalla de **Recepción de mercadería**, que completa el circuito lista de proveedor → recepción → venta.
- **Pruebas automáticas de la API** (`npm test`) y los datos de prueba ya no se suben a GitHub.
- Se sumó la **carga de listas de proveedores en CSV**, que antes solo existía en la versión con base de datos, adaptada para guardar en archivos JSON.
